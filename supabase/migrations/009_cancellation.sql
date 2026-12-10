-- Casa Crumb · cancellation. Free, with a full refund, until 11:59 PM
-- (Manila time) two days before delivery. The customer's order link carries
-- the order's random id; knowing it is what lets them see or cancel it.

insert into public.settings (key, value) values
  ('cancel_days_before', '2')
on conflict (key) do nothing;

alter table public.orders add column if not exists cancelled_at timestamptz;

-- The last moment an order for delivery day d can be cancelled.
create or replace function public.cancel_deadline(d date)
returns timestamptz
language sql
stable
set search_path = public
as $$
  select ((d - coalesce((public.setting('cancel_days_before') #>> '{}')::int, 2))::timestamp
          + interval '1 day' - interval '1 second') at time zone 'Asia/Manila'
$$;

-- What a customer may see about their own order.
create or replace function public.get_order_public(p_order_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v jsonb;
begin
  perform public.cancel_expired_gcash();
  select jsonb_build_object(
    'id', o.id, 'order_number', o.order_number, 'customer_name', o.customer_name,
    'address', o.address, 'town', o.town, 'delivery_date', o.delivery_date,
    'items', o.items, 'subtotal', o.subtotal, 'delivery_fee', o.delivery_fee,
    'total', o.total, 'payment_method', o.payment_method,
    'payment_status', o.payment_status, 'payment_ref', o.payment_ref,
    'pay_by', o.pay_by, 'status', o.status, 'cancel_reason', o.cancel_reason,
    'created_at', o.created_at
  ) into v
  from public.orders o where o.id = p_order_id;
  return v;
end;
$$;
grant execute on function public.get_order_public(uuid) to anon, authenticated;

create or replace function public.cancel_order(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  o public.orders%rowtype;
begin
  select * into o from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'We couldn''t find that order.';
  end if;
  if o.status = 'cancelled' then
    return;
  end if;
  if o.status not in ('pending', 'confirmed')
     or o.delivery_date is null
     or now() > public.cancel_deadline(o.delivery_date) then
    raise exception 'This order can no longer be cancelled online. Message us and we''ll help.';
  end if;
  update public.orders
     set status = 'cancelled',
         cancel_reason = 'Cancelled by the customer',
         cancelled_at = now()
   where id = p_order_id;
end;
$$;
grant execute on function public.cancel_order(uuid) to anon, authenticated;
