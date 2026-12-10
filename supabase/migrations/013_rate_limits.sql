-- Casa Crumb · rate limits. The site's forms already stop most bots; these
-- triggers stop scripts that post to the database directly. Admins are never
-- limited.

-- Reviews: at most 20 waiting reviews from the public in any hour.
create or replace function public.limit_reviews()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_admin() then return new; end if;
  if (select count(*) from public.reviews
        where not is_approved and created_at > now() - interval '1 hour') >= 20 then
    raise exception 'Too many reviews right now. Please try again later.';
  end if;
  return new;
end;
$$;
drop trigger if exists reviews_limit on public.reviews;
create trigger reviews_limit before insert on public.reviews
  for each row execute function public.limit_reviews();

-- Newsletter: at most 50 sign-ups in any hour.
create or replace function public.limit_subscribers()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_admin() then return new; end if;
  if (select count(*) from public.subscribers where created_at > now() - interval '1 hour') >= 50 then
    raise exception 'Too many sign-ups right now. Please try again later.';
  end if;
  return new;
end;
$$;
drop trigger if exists subscribers_limit on public.subscribers;
create trigger subscribers_limit before insert on public.subscribers
  for each row execute function public.limit_subscribers();

-- Orders: unpaid orders hold oven space, so one phone number may hold at
-- most 3 unpaid orders a day, and the shop takes at most 40 orders an hour.
create or replace function public.limit_orders()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_admin() then return new; end if;
  if (select count(*) from public.orders
        where customer_phone = new.customer_phone
          and payment_status = 'unpaid'
          and status <> 'cancelled'
          and created_at > now() - interval '1 day') >= 3 then
    raise exception 'You already have 3 unpaid orders. Pay or cancel one first, or message us.';
  end if;
  if (select count(*) from public.orders where created_at > now() - interval '1 hour') >= 40 then
    raise exception 'We''re getting a lot of orders right now. Please try again in a few minutes.';
  end if;
  return new;
end;
$$;
drop trigger if exists orders_limit on public.orders;
create trigger orders_limit before insert on public.orders
  for each row execute function public.limit_orders();
