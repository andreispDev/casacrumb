-- Casa Crumb · newsletter subscribers.

create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 254),
  source text not null default 'website',
  created_at timestamptz not null default now()
);

alter table public.subscribers enable row level security;

drop policy if exists "subscribers public insert" on public.subscribers;
create policy "subscribers public insert" on public.subscribers
  for insert to anon, authenticated with check (true);

drop policy if exists "subscribers admin read" on public.subscribers;
create policy "subscribers admin read" on public.subscribers
  for select using (public.is_admin());

drop policy if exists "subscribers admin delete" on public.subscribers;
create policy "subscribers admin delete" on public.subscribers
  for delete using (public.is_admin());

create or replace function public.notify_new_subscriber()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.notifications (type, title, body, link)
  values ('subscriber', 'New subscriber', new.email, '/admin/subscribers');
  return new;
end;
$$;

drop trigger if exists subscribers_notify on public.subscribers;
create trigger subscribers_notify after insert on public.subscribers
  for each row execute function public.notify_new_subscriber();
