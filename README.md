# Casa Crumb

Online store for Casa Crumb artisan cookies — a storefront and an admin panel
built with React, Vite, the [Astryx](https://github.com/meta/astryx) design
system and Supabase.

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
| `supabase/migrations/` | Database schema and policies |
