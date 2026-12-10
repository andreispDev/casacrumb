-- Casa Crumb · business rules enforced on the server. place_order() is the
-- only way visitors create orders, so every rule the storefront shows is
-- checked again here: prices, delivery zones, and (in later sections)
-- the baking schedule, minimum order, payments and discount codes.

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
      where p.id = (line ->> 'product_id')::uuid and p.is_active
      for update;
    if not found then
      raise exception 'A cookie in your bag is no longer available';
    end if;
    if prod.stock < qty then
      raise exception '% has only % left today', prod.name, prod.stock;
    end if;
    update public.products set stock = stock - qty where id = prod.id;
    v_items := v_items || jsonb_build_object(
      'product_id', prod.id, 'name', prod.name, 'price', prod.price,
      'quantity', qty, 'image_url', prod.image_url
    );
    v_subtotal := v_subtotal + prod.price * qty;
  end loop;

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
    nullif(customer ->> 'delivery_date', '')::date,
    v_items, v_subtotal, v_fee, v_subtotal + v_fee, payment_method
  )
  returning id, order_number into v_id, v_no;

  return query select v_id, v_no, v_subtotal + v_fee;
end;
$$;

grant execute on function public.place_order(jsonb, jsonb, text) to anon, authenticated;
