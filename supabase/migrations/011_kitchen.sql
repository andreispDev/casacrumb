-- Casa Crumb · kitchen tools. Replacement orders for damaged boxes are free
-- copies of the original, created by an admin (the "orders admin all"
-- policy already allows the insert); this records which order they replace.
alter table public.orders add column if not exists replaces_order bigint;
create index if not exists orders_delivery_date_idx on public.orders (delivery_date);
  