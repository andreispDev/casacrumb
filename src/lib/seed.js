// Starter content used in demo mode (and mirrored in supabase/seed.sql).

import { DEFAULT_ZONES } from "./zones";

export const SEED_PRODUCTS = [
  {
    id: "p-walnut-royale",
    name: "Walnut Royale",
    slug: "walnut-royale",
    description:
      "A decadent chocolate chip cookie elevated with toasted walnuts for a buttery crunch and nutty depth.",
    price: 60,
    compare_at_price: null,
    category: "Classic",
    tag: "Bestseller",
    image_url: "/products/walnutroyale.png",
    stock: 48,
    is_active: true,
    is_featured: true,
    sort_order: 1,
  },
  {
    id: "p-campfire-crave",
    name: "Campfire Crave",
    slug: "campfire-crave",
    description:
      "Toasted marshmallow, graham crumble and dark chocolate folded into a brown-butter dough.",
    price: 60,
    compare_at_price: null,
    category: "Classic",
    tag: "Bestseller",
    image_url: "/products/campfirecrave.png",
    stock: 36,
    is_active: true,
    is_featured: true,
    sort_order: 2,
  },
  {
    id: "p-emerald-elation",
    name: "Emerald Elation",
    slug: "emerald-elation",
    description:
      "A luxurious matcha cookie with a smooth, earthy sweetness and soft, melt-in-your-mouth texture.",
    price: 60,
    compare_at_price: null,
    category: "Specialty",
    tag: "",
    image_url: "/products/emeraldelation.png",
    stock: 30,
    is_active: true,
    is_featured: false,
    sort_order: 3,
  },
  {
    id: "p-double-decadence",
    name: "Double Decadence",
    slug: "double-decadence",
    description:
      "A deeply rich, double-chocolate cookie crafted for intense cocoa flavor and pure chocolate indulgence.",
    price: 60,
    compare_at_price: null,
    category: "Classic",
    tag: "",
    image_url: "/products/doubledecadence.png",
    stock: 40,
    is_active: true,
    is_featured: false,
    sort_order: 4,
  },
  {
    id: "p-velvet-dream",
    name: "Velvet Dream",
    slug: "velvet-dream",
    description:
      "A plush red velvet cookie with a soft, velvety crumb and a luscious cream cheese center that melts into every bite.",
    price: 60,
    compare_at_price: null,
    category: "Specialty",
    tag: "New",
    image_url: "/products/velvetdream.png",
    stock: 24,
    is_active: true,
    is_featured: true,
    sort_order: 5,
  },
].map((p) => ({ ...p, created_at: "2026-11-01T08:00:00.000Z" }));

export const DEFAULT_SETTINGS = {
  store_name: "Casa Crumb",
  tagline: "Small-batch artisan cookies, baked fresh in Batangas.",
  currency: "₱",
  free_delivery_min: 1200,
  lead_days: 2,
  min_order_cookies: 6,
  cod_max: 2000,
  cancel_days_before: 2,
  gcash_pay_hours: 12,
  gcash_number: "",
  gcash_name: "",
  daily_capacity: 150,
  booking_window_days: 14,
  capacity_overrides: {},
  blocked_dates: [],
  delivery_zones: DEFAULT_ZONES,
  announcement: "Baked to order. Order 2 days ahead for delivery anywhere in Batangas.",
  facebook_page: "https://www.facebook.com/Casacrumb2k26",
  messenger_username: "Casacrumb2k26",
  instagram: "https://www.instagram.com/casacrumb",
  tiktok: "https://www.tiktok.com/@casacrumb",
  contact_email: "hello@casacrumb.ph",
  contact_phone: "+63 900 000 0000",
  address: "Lipa City, Batangas",
};

const daysAgo = (n) => new Date(Date.now() - n * 864e5).toISOString();

export const SEED_POSTS = [
  {
    id: "b-chewy-center",
    title: "The secret to a chewy center",
    slug: "secret-to-a-chewy-center",
    excerpt:
      "Brown butter, a long rest and an early pull from the oven. Here is how we get that soft middle every time.",
    content:
      "Every Casa Crumb cookie starts the day before you eat it.\n\n## Brown the butter\n\nWe cook our butter until it smells like toffee. It adds depth and drives off water, which keeps the crumb tender.\n\n## Let the dough rest\n\nA 24-hour rest lets the flour hydrate fully. The result: richer flavor and a chewier bite.\n\n## Pull them early\n\nWe take the trays out while the centers still look a little underdone. They finish setting on the tray.",
    cover_url: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=1200&q=80&fit=crop",
    author: "Casa Crumb",
    tags: ["baking", "tips"],
    status: "published",
    published_at: daysAgo(3),
    created_at: daysAgo(3),
  },
  {
    id: "b-velvet-dream",
    title: "Meet Velvet Dream",
    slug: "meet-velvet-dream",
    excerpt: "Our newest cookie hides a cream cheese center inside a soft red velvet dough.",
    content:
      "Velvet Dream took us eleven test batches.\n\nThe trick was freezing little discs of cream cheese filling so they stay molten in the middle without leaking.\n\n> Best enjoyed slightly warm — ten seconds in the microwave does it.",
    cover_url: "/products/velvetdream.png",
    author: "Casa Crumb",
    tags: ["new flavor"],
    status: "published",
    published_at: daysAgo(10),
    created_at: daysAgo(10),
  },
];

export const DEFAULT_DISCOUNTS = [
  {
    id: "d-casa10",
    code: "CASA10",
    kind: "percent",
    value: 10,
    min_subtotal: 0,
    expires_on: null,
    max_uses: null,
    uses: 0,
    is_active: true,
  },
];

/** The three reviews already on the site; collected before star ratings. */
export const DEFAULT_REVIEWS = [
  {
    id: "r-mahdia",
    name: "Mahdia P.",
    town: "Taguig",
    rating: null,
    body: "Grabe! I'll gain weight with these cookies and I don't even care. The Walnut Royale is life-changing.",
    is_approved: true,
    created_at: "2026-01-03T00:00:00Z",
  },
  {
    id: "r-razia",
    name: "Razia S.",
    town: "BGC",
    rating: null,
    body: "The perfect balance of chewy and crispy, with ingredients you can really taste.",
    is_approved: true,
    created_at: "2026-01-02T00:00:00Z",
  },
  {
    id: "r-rene",
    name: "Rene T.",
    town: "Quezon City",
    rating: null,
    body: "You'll always end up ordering more. This shop has never let me down, not once.",
    is_approved: true,
    created_at: "2026-01-01T00:00:00Z",
  },
];
