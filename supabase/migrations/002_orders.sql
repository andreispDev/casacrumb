-- Casa Crumb · orders. Customers place orders through place_order(), which
-- prices every line from the products table and reserves stock atomically.

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity (start with 1001) unique,
  customer_name text not null,
  customer_phone text not null,
  customer_email text not null default '',
  address text not null,
  notes text not null default '',
  delivery_date date,
  items jsonb not null,
  subtotal numeric(10, 2) not null,
  delivery_fee numeric(10, 2) not null default 0,
  total numeric(10, 2) not null,
  payment_method text not null default 'cod'
    check (payment_method in ('cod', 'gcash', 'bank_transfer')),
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'baking', 'out_for_delivery', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_created_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);

drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders
  for each row execute function public.touch_updated_at();

alter table public.orders enable row level security;

drop policy if exists "orders admin all" on public.orders;
create policy "orders admin all" on public.orders
  for all using (public.is_admin()) with check (public.is_admin());

-- Visitors never read or write the table directly; they call this function.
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
  v_fee numeric := 0;
  v_min numeric := 0;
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

  select coalesce((select (value #>> '{}')::numeric from public.settings where key = 'delivery_fee'), 0) into v_fee;
  select coalesce((select (value #>> '{}')::numeric from public.settings where key = 'free_delivery_min'), 0) into v_min;
  if v_min > 0 and v_subtotal >= v_min then
    v_fee := 0;
  end if;

  insert into public.orders (
    customer_name, customer_phone, customer_email, address, notes, delivery_date,
    items, subtotal, delivery_fee, total, payment_method
  ) values (
    trim(customer ->> 'name'), trim(customer ->> 'phone'), coalesce(trim(customer ->> 'email'), ''),
    trim(customer ->> 'address'), coalesce(customer ->> 'notes', ''),
    nullif(customer ->> 'delivery_date', '')::date,
    v_items, v_subtotal, v_fee, v_subtotal + v_fee, payment_method
  )
  returning id, order_number into v_id, v_no;

  return query select v_id, v_no, v_subtotal + v_fee;
end;
$$;

grant execute on function public.place_order(jsonb, jsonb, text) to anon, authenticated;
