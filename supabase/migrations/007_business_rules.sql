-- Casa Crumb · business rules enforced on the server. place_order() is the
-- only way visitors create orders, so every rule the storefront shows is
-- checked again here: prices, delivery zones, the baking schedule and the
-- minimum order (later sections add payments and discount codes).

-- Read one setting value (jsonb), or null.
create or replace function public.setting(k text)
returns jsonb
language sql
stable
set search_path = public
as $$ select value from public.settings where key = k $$;

-- ── Delivery zones ─────────────────────────────────────────────────────────
insert into public.settings (key, value) values
  ('delivery_zones', '[{"id":"z1","name":"Lipa City","fee":60,"free_rule":"free","discount":0,"is_active":true,"towns":["Lipa City"]},{"id":"z2","name":"Neighbouring towns","fee":100,"free_rule":"free","discount":0,"is_active":true,"towns":["Malvar","Mataasnakahoy","Balete","San Jose","Padre Garcia","Rosario","Cuenca","Ibaan"]},{"id":"z3","name":"Central and east","fee":150,"free_rule":"free","discount":0,"is_active":true,"towns":["Batangas City","Tanauan City","Santo Tomas","Talisay","Taysan","Bauan","San Pascual","Alitagtag","Laurel","Lobo","San Juan","Mabini","San Luis","Santa Teresita","San Nicolas"]},{"id":"z4","name":"West coast","fee":200,"free_rule":"discount","discount":100,"is_active":true,"towns":["Nasugbu","Lian","Tuy","Balayan","Calaca","Calatagan","Lemery","Taal","Agoncillo"]}]'::jsonb)
on conflict (key) do nothing;

alter table public.orders add column if not exists town text not null default '';
alter table public.orders add column if not exists delivery_zone text not null default '';

-- ── Baking schedule ────────────────────────────────────────────────────────
-- Bake to order: capacity per delivery day replaces per-product stock.
insert into public.settings (key, value) values
  ('lead_days', '2'),
  ('min_order_cookies', '6'),
  ('daily_capacity', '150'),
  ('booking_window_days', '14'),
  ('capacity_overrides', '{}'::jsonb),
  ('blocked_dates', '[]'::jsonb)
on conflict (key) do nothing;

-- Cookies booked per upcoming delivery day. Visitors may read the totals,
-- never the orders themselves.
create or replace function public.booked_cookies()
returns table (delivery_date date, cookies bigint)
language sql
stable
security definer
set search_path = public
as $$
  select o.delivery_date, sum((i ->> 'quantity')::int)::bigint
  from public.orders o, jsonb_array_elements(o.items) i
  where o.status <> 'cancelled' and o.delivery_date >= current_date
  group by o.delivery_date
$$;
grant execute on function public.booked_cookies() to anon, authenticated;

create or replace function public.capacity_for(d date)
returns integer
language sql
stable
set search_path = public
as $$
  select coalesce(
    nullif(public.setting('capacity_overrides') ->> d::text, '')::int,
    (public.setting('daily_capacity') #>> '{}')::int,
    150
  )
$$;

-- ── place_order ────────────────────────────────────────────────────────────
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
begin
  if coalesce(trim(customer ->> 'name'), '') = ''
     or coalesce(trim(customer ->> 'phone'), '') = ''
     or coalesce(trim(customer ->> 'address'), '') = '' then
    raise exception 'Name, phone and address are required';
  end if;
  if items is null or jsonb_typeof(items) <> 'array' or jsonb_array_length(items) = 0 then
    raise exception 'Your bag is empty';
  end if;
  if payment_method not in ('cod', 'gcash', 'bank_transfer') then
    raise exception 'Unknown payment method';
  end if;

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

  insert into public.orders (
    customer_name, customer_phone, customer_email, address, town, delivery_zone, notes,
    delivery_date, items, subtotal, delivery_fee, total, payment_method
  ) values (
    trim(customer ->> 'name'), trim(customer ->> 'phone'), coalesce(trim(customer ->> 'email'), ''),
    trim(customer ->> 'address'), customer ->> 'town', v_zone ->> 'name',
    coalesce(customer ->> 'notes', ''),
    v_date,
    v_items, v_subtotal, v_fee, v_subtotal + v_fee, payment_method
  )
  returning id, order_number into v_id, v_no;

  return query select v_id, v_no, v_subtotal + v_fee;
end;
$$;

grant execute on function public.place_order(jsonb, jsonb, text) to anon, authenticated;
