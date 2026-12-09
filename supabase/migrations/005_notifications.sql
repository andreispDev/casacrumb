-- Casa Crumb · admin notifications, created by triggers and pushed live
-- to the admin panel through Supabase Realtime.

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('order', 'low_stock', 'subscriber', 'system')),
  title text not null,
  body text not null default '',
  link text not null default '',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_created_idx on public.notifications (created_at desc);

alter table public.notifications enable row level security;

drop policy if exists "notifications admin all" on public.notifications;
create policy "notifications admin all" on public.notifications
  for all using (public.is_admin()) with check (public.is_admin());

-- New order → notification
create or replace function public.notify_new_order()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.notifications (type, title, body, link)
  values (
    'order',
    'New order #' || new.order_number,
    new.customer_name || ' · ₱' || to_char(new.total, 'FM999,999,990.00'),
    '/admin/orders'
  );
  return new;
end;
$$;

drop trigger if exists orders_notify on public.orders;
create trigger orders_notify after insert on public.orders
  for each row execute function public.notify_new_order();

-- Stock crosses the low-stock line (5) → notification
create or replace function public.notify_low_stock()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.stock <= 5 and old.stock > 5 then
    insert into public.notifications (type, title, body, link)
    values (
      'low_stock',
      new.name || ' is running low',
      'Only ' || new.stock || ' left in stock.',
      '/admin/products/' || new.id
    );
  end if;
  return new;
end;
$$;

drop trigger if exists products_low_stock on public.products;
create trigger products_low_stock after update of stock on public.products
  for each row execute function public.notify_low_stock();

-- Stream inserts to the admin panel.
do $$
begin
  alter publication supabase_realtime add table public.notifications;
exception when duplicate_object or undefined_object then null;
end;
$$;
