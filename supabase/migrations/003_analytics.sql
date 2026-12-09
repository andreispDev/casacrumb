-- Casa Crumb · first-party analytics. Visitors may only insert known events;
-- only admins can read them. No personal data is stored: session_id is a
-- random id kept in the visitor's sessionStorage.

create table if not exists public.analytics_events (
  id bigint generated always as identity primary key,
  event text not null check (event in
    ('page_view', 'product_view', 'add_to_cart', 'checkout_start', 'purchase', 'messenger_click', 'subscribe')),
  path text not null default '/',
  product_id text,
  value numeric(10, 2),
  session_id text not null,
  device text not null default 'desktop' check (device in ('mobile', 'tablet', 'desktop')),
  referrer text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists analytics_events_created_idx on public.analytics_events (created_at desc);
create index if not exists analytics_events_event_idx on public.analytics_events (event, created_at desc);

alter table public.analytics_events enable row level security;

drop policy if exists "analytics public insert" on public.analytics_events;
create policy "analytics public insert" on public.analytics_events
  for insert to anon, authenticated
  with check (length(path) <= 300 and length(session_id) <= 64 and length(referrer) <= 300);

drop policy if exists "analytics admin read" on public.analytics_events;
create policy "analytics admin read" on public.analytics_events
  for select using (public.is_admin());

drop policy if exists "analytics admin delete" on public.analytics_events;
create policy "analytics admin delete" on public.analytics_events
  for delete using (public.is_admin());
