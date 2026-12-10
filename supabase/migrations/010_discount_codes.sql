-- Casa Crumb · discount codes. Percent or pesos off the cookie subtotal,
-- with an optional minimum order, expiry date and use limit. Only admins
-- read or edit the table; customers check a code through check_discount()
-- and place_order() prices it again.

create table if not exists public.discount_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9-]{3,20}$'),
  kind text not null default 'percent' check (kind in ('percent', 'fixed')),
  value numeric(10, 2) not null check (value > 0),
  min_subtotal numeric(10, 2) not null default 0 check (min_subtotal >= 0),
  expires_on date,
  max_uses integer check (max_uses is null or max_uses > 0),
  uses integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint discount_percent_max check (kind <> 'percent' or value <= 100)
);
alter table public.discount_codes enable row level security;

drop policy if exists "discount codes admin all" on public.discount_codes;
create policy "discount codes admin all" on public.discount_codes
  for all using (public.is_admin()) with check (public.is_admin());

insert into public.discount_codes (code, kind, value)
values ('CASA10', 'percent', 10)
on conflict (code) do nothing;

alter table public.orders add column if not exists discount_code text not null default '';
alter table public.orders add column if not exists discount_amount numeric(10, 2) not null default 0;

-- A customer checks a code before ordering. Returns only what the checkout
-- needs to show the saving.
create or replace function public.check_discount(p_code text, p_subtotal numeric)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_code text := upper(regexp_replace(coalesce(p_code, ''), '\s', '', 'g'));
  d public.discount_codes%rowtype;
begin
  select * into d from public.discount_codes where code = v_code;
  if not found or not d.is_active then
    raise exception 'That code isn''t valid.';
  end if;
  if d.expires_on is not null and (now() at time zone 'Asia/Manila')::date > d.expires_on then
    raise exception 'That code has expired.';
  end if;
  if d.max_uses is not null and d.uses >= d.max_uses then
    raise exception 'That code has been used up.';
  end if;
  if coalesce(p_subtotal, 0) < d.min_subtotal then
    raise exception 'That code works on orders of % or more.', d.min_subtotal;
  end if;
  return jsonb_build_object(
    'code', d.code, 'kind', d.kind, 'value', d.value,
    'min_subtotal', d.min_subtotal, 'expires_on', d.expires_on
  );
end;
$$;
grant execute on function public.check_discount(text, numeric) to anon, authenticated;

-- place_order gains a discount_code argument.
drop function if exists public.place_order(jsonb, jsonb, text);
create or replace function public.place_order(
  customer jsonb,
  items jsonb,
  payment_method text default 'cod',
  discount_code text default ''
)
returns table (order_id uuid, order_no bigint, order_total numeric)
language plpgsql
security definer
set search_path = public
as $$
declare
  line jsonb;
  prod public.products%rowtype;
  qty integer;
  v_items jsonb := '[]'::jsonb;
  v_subtotal numeric := 0;
  v_zone jsonb;
  v_fee numeric := 0;
  v_min numeric := coalesce((public.setting('free_delivery_min') #>> '{}')::numeric, 0);
  v_id uuid;
  v_no bigint;
  v_date date := nullif(customer ->> 'delivery_date', '')::date;
  v_count integer := 0;
  v_booked integer;
  v_today date := (now() at time zone 'Asia/Manila')::date;
  v_code text := upper(regexp_replace(coalesce(discount_code, ''), '\s', '', 'g'));
  v_disc public.discount_codes%rowtype;
  v_discount numeric := 0;
  v_total numeric;
  v_cod_max numeric := coalesce((public.setting('cod_max') #>> '{}')::numeric, 2000);
begin
  if coalesce(trim(customer ->> 'name'), '') = ''
     or coalesce(trim(customer ->> 'phone'), '') = ''
     or coalesce(trim(customer ->> 'address'), '') = '' then
    raise exception 'Name, phone and address are required';
  end if;
  if items is null or jsonb_typeof(items) <> 'array' or jsonb_array_length(items) = 0 then
    raise exception 'Your bag is empty';
  end if;
  if payment_method not in ('cod', 'gcash') then
    raise exception 'Choose GCash or cash on delivery';
  end if;

  -- Free up days held by GCash orders that were never paid.
  perform public.cancel_expired_gcash();

  select z into v_zone
    from jsonb_array_elements(coalesce(public.setting('delivery_zones'), '[]'::jsonb)) z
    where coalesce((z ->> 'is_active')::boolean, true)
      and (z -> 'towns') ? (customer ->> 'town')
    limit 1;
  if v_zone is null then
    raise exception 'Choose a town in Batangas for delivery';
  end if;

  for line in select * from jsonb_array_elements(items) loop
    qty := greatest(1, least(99, coalesce((line ->> 'quantity')::integer, 1)));
    select * into prod from public.products p
      where p.id = (line ->> 'product_id')::uuid and p.is_active;
    if not found then
      raise exception 'A cookie in your bag is no longer available';
    end if;
    v_count := v_count + qty;
    v_items := v_items || jsonb_build_object(
      'product_id', prod.id, 'name', prod.name, 'price', prod.price,
      'quantity', qty, 'image_url', prod.image_url
    );
    v_subtotal := v_subtotal + prod.price * qty;
  end loop;

  if v_count < coalesce((public.setting('min_order_cookies') #>> '{}')::int, 6) then
    raise exception 'Orders start at % cookies',
      coalesce((public.setting('min_order_cookies') #>> '{}')::int, 6);
  end if;

  -- Baking schedule: lead time, blocked days and daily capacity.
  if v_date is null then
    raise exception 'Choose a delivery day';
  end if;
  if v_date < v_today + coalesce((public.setting('lead_days') #>> '{}')::int, 2) then
    raise exception 'We need % days to bake. Please choose a later day.',
      coalesce((public.setting('lead_days') #>> '{}')::int, 2);
  end if;
  if coalesce(public.setting('blocked_dates'), '[]'::jsonb) ? v_date::text then
    raise exception 'We are not baking for that day. Please choose another.';
  end if;
  -- One order at a time per day, so two customers can't both take the last slots.
  perform pg_advisory_xact_lock(hashtext('casacrumb-day-' || v_date::text));
  select coalesce(sum((i ->> 'quantity')::int), 0) into v_booked
    from public.orders o, jsonb_array_elements(o.items) i
    where o.status <> 'cancelled' and o.delivery_date = v_date;
  if v_booked + v_count > public.capacity_for(v_date) then
    raise exception 'That day is fully booked. Please choose another day.';
  end if;

  v_fee := (v_zone ->> 'fee')::numeric;
  if v_min > 0 and v_subtotal >= v_min then
    if v_zone ->> 'free_rule' = 'discount' then
      v_fee := greatest(0, v_fee - coalesce((v_zone ->> 'discount')::numeric, 0));
    else
      v_fee := 0;
    end if;
  end if;

  -- Discount code: priced on the cookie subtotal, never on delivery.
  if v_code <> '' then
    select * into v_disc from public.discount_codes where code = v_code for update;
    if not found or not v_disc.is_active then
      raise exception 'That code isn''t valid.';
    end if;
    if v_disc.expires_on is not null and v_today > v_disc.expires_on then
      raise exception 'That code has expired.';
    end if;
    if v_disc.max_uses is not null and v_disc.uses >= v_disc.max_uses then
      raise exception 'That code has been used up.';
    end if;
    if v_subtotal < v_disc.min_subtotal then
      raise exception 'That code works on orders of % or more.', v_disc.min_subtotal;
    end if;
    v_discount := least(v_subtotal, case
      when v_disc.kind = 'percent' then round(v_subtotal * least(v_disc.value, 100) / 100)
      else v_disc.value end);
    update public.discount_codes set uses = uses + 1 where id = v_disc.id;
  end if;
  v_total := v_subtotal - v_discount + v_fee;

  if payment_method = 'cod' and v_cod_max > 0 and v_total > v_cod_max then
    raise exception 'Cash on delivery is for orders up to %. Please pay with GCash.', v_cod_max;
  end if;

  insert into public.orders (
    customer_name, customer_phone, customer_email, address, town, delivery_zone, notes,
    delivery_date, items, subtotal, delivery_fee, total, payment_method,
    payment_status, pay_by, discount_code, discount_amount
  ) values (
    trim(customer ->> 'name'), trim(customer ->> 'phone'), coalesce(trim(customer ->> 'email'), ''),
    trim(customer ->> 'address'), customer ->> 'town', v_zone ->> 'name',
    coalesce(customer ->> 'notes', ''),
    v_date,
    v_items, v_subtotal, v_fee, v_total, payment_method,
    'unpaid',
    case when payment_method = 'gcash'
      then now() + make_interval(hours => coalesce((public.setting('gcash_pay_hours') #>> '{}')::int, 12))
    end,
    v_code, v_discount
  )
  returning id, order_number into v_id, v_no;

  return query select v_id, v_no, v_total;
end;
$$;

grant execute on function public.place_order(jsonb, jsonb, text, text) to anon, authenticated;
