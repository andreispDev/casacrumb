# Casa Crumb

Online store for Casa Crumb, a small-batch cookie bakery in Lipa City that
delivers across Batangas. Customers order boxes of six or more cookies, pay by
GCash or cash on delivery, and get them baked the day before delivery. Staff
run orders, baking and the shop from an admin panel.

Built with React 19, Vite, Tailwind v4, the [Astryx](https://github.com/meta/astryx)
design system and Supabase.

## What the store does

**Shop and ordering**
- Home page with this week's cookies, the bakery's story, gift boxes, reviews
  and the journal; a shop with categories, search and sorting; product pages.
- Bag and checkout with delivery zones and fees by town, a 6-cookie minimum,
  a baking schedule (order two days ahead), discount codes, and GCash or cash
  on delivery.
- Order confirmation and an order status page, where customers can cancel for
  free until 11:59 PM two days before delivery.
- Customer reviews with star ratings; new reviews wait for approval.
- Messenger: a floating Messenger button and "Order on Messenger" with the
  order text filled in.
- Journal (blog), newsletter sign-up, and pages for policies, privacy and terms.

**Admin panel (`/admin`)**
- Overview, orders (status workflow, payment checks, contact details) and a
  kitchen view of what to bake each day, with replacement orders for damaged
  boxes.
- Products (photos, stock, live and featured), discount codes, reviews
  (approve or hide), journal editor with Markdown preview, subscribers (CSV
  export) and store settings (delivery zones, GCash details, social links).
- Analytics (revenue, visits, funnel, devices, sources, top cookies) and live
  notifications for new orders, low stock, reviews and sign-ups.

**Launch basics**
- Spam protection on every form (a hidden trap field and a minimum fill time)
  and rate limits in the database.
- Visit statistics are counted only after a visitor accepts the cookie banner;
  they are first-party, with no third-party trackers.
- Page titles and descriptions, link-preview tags, `robots.txt` and
  `sitemap.xml` written at build time, WebP photos and a full favicon set.

## Quick start

```bash
npm install
npm run dev
```

With no Supabase keys the app runs in **demo mode**: products, orders and
everything else are stored in your browser, so you can try the whole site.
Admin login in demo mode: any email, password `casacrumb`.

## Connect Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run every file in `supabase/migrations/` in numeric order
   (001 to 013), then `supabase/seed.sql`.
3. Copy `.env.example` to `.env.local` and fill in the project URL and anon key
   (Project Settings → API).
4. Create your admin user: **Authentication → Users → Add user** (email and
   password), then in the SQL editor:

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'you@example.com';
   ```

5. Restart `npm run dev`, sign in at `/admin`, and fill in **Settings**: your
   GCash number and name, contact details, Facebook page and Messenger username.

Row-level security is on for every table: visitors can read the catalogue,
published posts and approved reviews, and can place orders through
`place_order()`, which checks prices, zones and the schedule again on the
server. Only users listed in `admins` can manage the store.

## Deploying

- Set `VITE_SITE_URL` to the live address (no trailing slash) on your host.
  Link previews and `sitemap.xml` need it; the build warns when it is missing.
- `npm run build` writes the site to `dist/`. Any static host works (Vercel,
  Netlify, Cloudflare Pages); route every path to `index.html`.
- New product photos: put the originals in `design/products/` and run
  `node scripts/optimize-images.mjs` to write the WebP copies to
  `public/products/`.

## Project layout

| Path | What it holds |
| --- | --- |
| `src/lib/db.js` | Supabase client and the demo-mode local store |
| `src/lib/api/` | One module per area (products, orders, reviews, settings, …) |
| `src/lib/seed.js` | Demo data and the cookies used for the sitemap |
| `src/themes/crumb/` | The Casa Crumb Astryx theme (`npx astryx theme build src/themes/crumb/crumbTheme.js` after edits) |
| `src/store/` | Storefront layout, pages and components |
| `src/admin/` | Admin panel (lazy-loaded) |
| `supabase/migrations/` | Database schema, policies, triggers and functions |
| `scripts/` | Image optimisation |
| `design/` | Original product photos, not deployed |

| Migration | Adds |
| --- | --- |
| `001_core` | Admins, products, settings, photo storage |
| `002_orders` | Orders and `place_order()` |
| `003_analytics` | Visit and event tracking |
| `004_blog` | Journal posts |
| `005_notifications` | Admin notifications (with Realtime) |
| `006_subscribers` | Newsletter sign-ups |
| `007_business_rules` | Delivery zones, baking schedule, 6-cookie minimum |
| `008_payments` | GCash and cash on delivery |
| `009_cancellation` | Customer cancellation |
| `010_discount_codes` | Discount codes |
| `011_kitchen` | Kitchen tools and replacement orders |
| `012_reviews` | Customer reviews |
| `013_rate_limits` | Spam rate limits |

> Messenger fills in the prefilled order text in the Messenger app and on
> messenger.com; some desktop browsers open the chat without it.
