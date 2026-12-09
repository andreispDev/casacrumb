# Casa Crumb

Online store for Casa Crumb artisan cookies — a storefront and an admin panel
built with React, Vite, the [Astryx](https://github.com/meta/astryx) design
system and Supabase.

## Features

**Storefront** — home page, shop with search/filter/sort, product pages, bag,
checkout (cash on delivery, GCash, bank transfer), order confirmation, journal
(blog) and newsletter sign-up.

**Facebook** — Facebook/Instagram/TikTok links, a floating "Message us" button,
and ordering through Messenger with the order summary prefilled (m.me links).
Set your page URL and Messenger username in **Admin → Settings**.

**Admin panel (`/admin`)** — dashboard, orders (status workflow, details,
customer contact), products (create/edit, photo upload, stock, live/featured),
analytics (revenue, traffic, funnel, devices, sources, top cookies), live
notifications (new orders, low stock, subscribers), blog editor with Markdown
preview, subscribers (CSV export) and store settings.

## Quick start

```bash
npm install
npm run dev
```

With no Supabase keys the app runs in **demo mode**: products, orders and
everything else are stored in your browser so you can try the whole site.
Admin login in demo mode: any email, password `casacrumb`.

## Connect Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run every file in `supabase/migrations/` in numeric order,
   then `supabase/seed.sql`.
3. Copy `.env.example` to `.env.local` and fill in the project URL and anon key
   (Project Settings → API).
4. Create your admin user: **Authentication → Users → Add user** (email +
   password), then in the SQL editor:

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'you@example.com';
   ```

5. Restart `npm run dev` and sign in at `/admin`.

Row-level security is enabled on every table: visitors can read the catalogue
and published posts and can place orders; only users listed in `admins` can
manage the store.

## Project layout

| Path | What it holds |
| --- | --- |
| `src/lib/db.js` | Supabase client and the demo-mode local store |
| `src/lib/api/` | One module per domain (products, settings, auth, …) |
| `src/themes/crumb/` | The Casa Crumb Astryx theme (`npx astryx theme build src/themes/crumb/crumbTheme.js` after edits) |
| `src/store/` | Storefront layout, pages and components |
| `src/admin/` | Admin panel (lazy-loaded) |
| `supabase/migrations/` | Database schema, policies, triggers and the `place_order` function |

Migrations: `001_core` (admins, products, settings, storage) · `002_orders` ·
`003_analytics` · `004_blog` · `005_notifications` (enable Realtime is included) ·
`006_subscribers`.

> Messenger fills in the prefilled order text in the Messenger app and on
> messenger.com; some desktop browsers open the chat without it.
