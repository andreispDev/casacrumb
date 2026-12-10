-- Casa Crumb · payments. GCash or cash on delivery only.
--   GCash: the customer sends the 13-digit reference from their receipt;
--          the owner checks it in the GCash app and marks the order paid.
--          Orders still unpaid after gcash_pay_hours (12) are cancelled.
--   COD:   capped at cod_max (₱2,000); the owner confirms before baking.

insert into public.settings (key, value) values
  ('cod_max', '2000'),
  ('gcash_pay_hours', '12'),
  ('gcash_number', '""'),
  ('gcash_name', '""')
on conflict (key) do nothing;

alter table public.orders add column if not exists payment_status text not null default 'unpaid';
alter table public.orders drop constraint if exists orders_payment_status_check;
alter table public.orders add constraint orders_payment_status_check
  check (payment_status in ('unpaid', 'submitted', 'paid', 'refunded'));
alter table public.orders add column if not exists payment_ref text not null default '';
alter table public.orders add column if not exists pay_by timestamptz;
alter table public.orders add column if not exists paid_at timestamptz;
alter table public.orders add column if not exists cancel_reason text not null default '';
create index if not exists orders_pay_by_idx on public.orders (pay_by)
  where payment_method = 'gcash' and payment_status = 'unpaid';

-- Cancel GCash orders that were not paid in time. Runs whenever an order is
-- placed or the admin opens the orders list; schedule it with pg_cron too if
-- the project has it (see the note at the end).
create or replace function public.cancel_expired_gcash()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  n integer;
begin
  update public.orders
     set status = 'cancelled',
         cancel_reason = 'GCash payment not received in time'
   where payment_method = 'gcash'
     and payment_status = 'unpaid'
     and status = 'pending'
     and pay_by < now();
  get diagnostics n = row_count;
  return n;
end;
$$;
grant execute on function public.cancel_expired_gcash() to anon, authenticated;

-- The customer sends their GCash reference. Knowing the order's random id is
-- the proof that it's their order; nothing else about the order changes.
create or replace function public.submit_gcash_ref(p_order_id uuid, p_ref text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ref text := regexp_replace(coalesce(p_ref, ''), '\D', '', 'g');
  v_order public.orders%rowtype;
begin
  if v_ref !~ '^\d{13}$' then
    raise exception 'Enter the 13-digit reference number from your GCash receipt.';
  end if;
  perform public.cancel_expired_gcash();
  select * into v_order from public.orders where id = p_order_id for update;
  if not found or v_order.payment_method <> 'gcash' then
    raise exception 'We couldn''t find that order.';
  end if;
  if v_order.status = 'cancelled' then
    raise exception 'This order was cancelled. Message us and we''ll help.';
  end if;
  if v_order.payment_status = 'paid' then
    return;
  end if;
  update public.orders
     set payment_ref = v_ref, payment_status = 'submitted'
   where id = p_order_id;
end;
$$;
grant execute on function public.submit_gcash_ref(uuid, text) to anon, authenticated;

-- Unpaid GCash orders past their time no longer hold a bake slot.
create or replace function public.booked_cookies()
returns table (delivery_date date, cookies bigint)
language sql
stable
security definer
set search_path = public
as $$
  select o.delivery_date, sum((i ->> 'quantity')::int)::bigint
  from public.orders o, jsonb_array_elements(o.items) i
  where o.status <> 'cancelled'
    and o.delivery_date >= current_date
    and not (o.payment_method = 'gcash' and o.payment_status = 'unpaid' and o.pay_by < now())
  group by o.delivery_date
$$;

create or replace function public.place_order(
  customer jsonb,
  items jsonb,
  payment_method text default 'cod'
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

  if payment_method = 'cod' and v_cod_max > 0 and v_subtotal + v_fee > v_cod_max then
    raise exception 'Cash on delivery is for orders up to %. Please pay with GCash.', v_cod_max;
  end if;

  insert into public.orders (
    customer_name, customer_phone, customer_email, address, town, delivery_zone, notes,
    delivery_date, items, subtotal, delivery_fee, total, payment_method,
    payment_status, pay_by
  ) values (
    trim(customer ->> 'name'), trim(customer ->> 'phone'), coalesce(trim(customer ->> 'email'), ''),
    trim(customer ->> 'address'), customer ->> 'town', v_zone ->> 'name',
    coalesce(customer ->> 'notes', ''),
    v_date,
    v_items, v_subtotal, v_fee, v_subtotal + v_fee, payment_method,
    'unpaid',
    case when payment_method = 'gcash'
      then now() + make_interval(hours => coalesce((public.setting('gcash_pay_hours') #>> '{}')::int, 12))
    end
  )
  returning id, order_number into v_id, v_no;

  return query select v_id, v_no, v_subtotal + v_fee;
end;
$$;

grant execute on function public.place_order(jsonb, jsonb, text) to anon, authenticated;

-- Optional: with the pg_cron extension enabled (Database → Extensions), run
--   select cron.schedule('cancel-expired-gcash', '*/15 * * * *',
--                        'select public.cancel_expired_gcash()');
