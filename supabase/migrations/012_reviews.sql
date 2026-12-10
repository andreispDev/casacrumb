-- Casa Crumb · customer reviews. Anyone can send one; it shows on the site
-- only after an admin approves it, so spam and abuse never go live.
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 60),
  town text not null default '' check (char_length(town) <= 60),
  -- null only for reviews collected before star ratings existed
  rating int check (rating between 1 and 5),
  body text not null check (char_length(btrim(body)) between 10 and 600),
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists reviews_approved_idx on public.reviews (is_approved, created_at desc);

alter table public.reviews enable row level security;

drop policy if exists "reviews public read approved" on public.reviews;
create policy "reviews public read approved" on public.reviews
  for select using (is_approved or public.is_admin());

-- Visitors may only add an unapproved review that carries a star rating.
drop policy if exists "reviews public insert" on public.reviews;
create policy "reviews public insert" on public.reviews
  for insert to anon, authenticated
  with check (is_approved = false and rating is not null);

drop policy if exists "reviews admin all" on public.reviews;
create policy "reviews admin all" on public.reviews
  for all using (public.is_admin()) with check (public.is_admin());

-- The three reviews already on the site, approved, without star ratings.
insert into public.reviews (name, town, rating, body, is_approved)
select * from (values
  ('Mahdia P.', 'Taguig', null::int, 'Grabe! I''ll gain weight with these cookies and I don''t even care. The Walnut Royale is life-changing.', true),
  ('Razia S.', 'BGC', null::int, 'The perfect balance of chewy and crispy, with ingredients you can really taste.', true),
  ('Rene T.', 'Quezon City', null::int, 'You''ll always end up ordering more. This shop has never let me down, not once.', true)
) as v(name, town, rating, body, is_approved)
where not exists (select 1 from public.reviews);

-- Tell the admin when a review is waiting.
alter table public.notifications drop constraint if exists notifications_type_check;
alter table public.notifications add constraint notifications_type_check
  check (type in ('order', 'low_stock', 'subscriber', 'review', 'system'));

create or replace function public.notify_new_review()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.notifications (type, title, body, link)
  values ('review', 'New review to approve',
          new.name || ' gave ' || coalesce(new.rating::text, '?') || ' stars', '/admin/reviews');
  return new;
end;
$$;

drop trigger if exists reviews_notify on public.reviews;
create trigger reviews_notify after insert on public.reviews
  for each row when (not new.is_approved) execute function public.notify_new_review();
