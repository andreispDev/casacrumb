import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Badge } from "@astryxdesign/core/Badge";
import { Icon } from "@astryxdesign/core/Icon";
import { Grid } from "@astryxdesign/core/Grid";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { ArrowRight, Clock, Gift, Leaf, Plus, Star, Truck } from "lucide-react";
import { listProducts } from "../../lib/api/products";
import { listPosts, readingTime } from "../../lib/api/blog";
import { subscribe } from "../../lib/api/subscribers";
import { track } from "../../lib/api/analytics";
import { messengerLink } from "../../lib/facebook";
import { peso, shortDate } from "../../lib/format";
import { MessengerIcon } from "../../components/BrandIcons";
import { ProductCard } from "../components/ProductCard";
import { Newsletter } from "../components/Newsletter";
import { useStore } from "../StoreContext";

const REVIEWS = [
  {
    text: "Grabe! I'll gain weight with these cookies and I don't even care. The Walnut Royale is life-changing.",
    author: "Mahdia P.",
    place: "Taguig",
  },
  {
    text: "The perfect balance of chewy and crispy, with ingredients you can really taste. Highly recommended!",
    author: "Razia S.",
    place: "BGC",
  },
  {
    text: "You'll always end up ordering more. This shop has never let me down — not once.",
    author: "Rene T.",
    place: "Quezon City",
  },
];

function Eyebrow({ children }) {
  return (
    <Text type="label" color="accent" weight="semibold">
      {children}
    </Text>
  );
}

function SectionHead({ eyebrow, title, action }) {
  return (
    <HStack justify="between" align="end" wrap="wrap" gap={3}>
      <VStack gap={1}>
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <Heading level={2} type="display-2">
          {title}
        </Heading>
      </VStack>
      {action}
    </HStack>
  );
}

/* ── Hero ─────────────────────────────────────────────────────────────── */

function FloatingProduct({ product, side }) {
  const { addToCart } = useStore();
  if (!product) return null;
  if (side === "left") {
    return (
      <span className="absolute left-0 top-64 hidden w-52 -rotate-6 rounded-2xl border border-border bg-surface p-3 shadow-2xl xl:block">
        <VStack gap={3}>
          <HStack justify="between" align="center">
            <Badge label={product.tag || "Fresh today"} variant="red" />
            <Text type="supporting" color="secondary">
              {peso(product.price)}
            </Text>
          </HStack>
          <VStack gap={0.5}>
            <Text weight="semibold">{product.name}</Text>
            <Text type="supporting" color="secondary" maxLines={1}>
              {product.category} · baked to order
            </Text>
          </VStack>
          <Link to={`/product/${product.slug}`} className="block overflow-hidden rounded-xl">
            <img src={product.image_url} alt={product.name} className="aspect-square w-full object-cover" />
          </Link>
        </VStack>
      </span>
    );
  }
  return (
    <span className="absolute right-0 top-56 hidden w-56 rotate-3 xl:block">
      <span className="block overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl">
        <img src={product.image_url} alt={product.name} className="aspect-[4/5] w-full object-cover" />
      </span>
      <span className="absolute -left-16 -bottom-10 block w-52 -rotate-3 rounded-2xl border border-border bg-surface p-3 shadow-2xl">
        <VStack gap={2}>
          <HStack gap={2} align="center">
            <img src={product.image_url} alt="" className="size-10 rounded-lg object-cover" />
            <VStack gap={0}>
              <Text weight="semibold" maxLines={1}>
                {product.name}
              </Text>
              <Text type="supporting" color="secondary">
                {peso(product.price)}
              </Text>
            </VStack>
          </HStack>
          <Button
            label="Add to bag"
            size="sm"
            width="100%"
            icon={<Icon icon={Plus} size="xsm" />}
            onClick={() => addToCart(product)}
          />
        </VStack>
      </span>
    </span>
  );
}

function Hero({ products }) {
  const { settings } = useStore();
  const [left, right] = (products || []).filter((p) => p.is_featured);
  return (
    <section className="cc-glow relative overflow-hidden border-b border-border">
      <span className="relative mx-auto block max-w-7xl px-4 pb-24 pt-16 md:pb-32 md:pt-24">
        <FloatingProduct product={left} side="left" />
        <FloatingProduct product={right} side="right" />
        <VStack gap={6} align="center">
          <Link to="/shop" className="no-underline">
            <Badge label={`Free delivery on orders over ${peso(settings.free_delivery_min)}`} variant="red" />
          </Link>
          <span className="cc-wordmark block text-center text-accent-bg">{settings.store_name}</span>
          <span className="block max-w-2xl">
          <Heading level={1} type="display-1" justify="center" textWrap="balance">
            <span className="block font-normal">Small-batch cookies,</span>
            <span className="block">baked the day you order</span>
          </Heading>
          </span>
          <span className="block max-w-xl text-center">
            <Text type="large" color="secondary" justify="center" textWrap="pretty">
              Heirloom recipes, real butter and single-origin chocolate — from our Batangas kitchen
              to your door.
            </Text>
          </span>
          <HStack gap={3} wrap="wrap" justify="center">
            <Button
              label="Shop cookies"
              variant="primary"
              size="lg"
              href="/shop"
              endContent={<Icon icon={ArrowRight} size="sm" />}
            />
            <Button
              label="Order on Messenger"
              size="lg"
              icon={<Icon icon={MessengerIcon} size="sm" />}
              href={messengerLink(settings.messenger_username, "Hi Casa Crumb! I'd like to order.")}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("messenger_click")}
            />
          </HStack>
          <HStack gap={2} align="center" justify="center">
            <HStack gap={0.5}>
              {[0, 1, 2, 3, 4].map((i) => (
                <Icon key={i} icon={Star} size="xsm" color="yellow" className="fill-current" />
              ))}
            </HStack>
            <Text type="supporting" color="secondary">
              Loved by 500+ cookie fans across Luzon
            </Text>
          </HStack>
        </VStack>
      </span>
    </section>
  );
}

/* ── Sections ─────────────────────────────────────────────────────────── */

function TrustStrip() {
  const { settings } = useStore();
  const items = [
    { icon: Truck, title: "Free delivery", body: `On orders over ${peso(settings.free_delivery_min)}` },
    { icon: Clock, title: "Baked to order", body: "Out of the oven the day it ships" },
    { icon: MessengerIcon, title: "Order on Messenger", body: "Chat with us, we reply fast" },
    { icon: Gift, title: "Ready to gift", body: "Hand-wrapped in every box" },
  ];
  return (
    <section className="mx-auto w-full max-w-7xl px-4">
      <Grid columns={{ minWidth: 220, max: 4 }} gap={3}>
        {items.map((it) => (
          <span key={it.title} className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-muted text-accent">
              <Icon icon={it.icon} size="sm" color="inherit" />
            </span>
            <VStack gap={0}>
              <Text weight="semibold">{it.title}</Text>
              <Text type="supporting" color="secondary">
                {it.body}
              </Text>
            </VStack>
          </span>
        ))}
      </Grid>
    </section>
  );
}

function CategoryTiles({ products }) {
  const byCat = {};
  (products || []).forEach((p) => {
    byCat[p.category] = byCat[p.category] || p;
  });
  const tiles = Object.entries(byCat).map(([cat, p]) => ({
    title: cat === "Classic" ? "The Classics" : cat,
    body: cat === "Classic" ? "Chewy, buttery, never boring" : "Bold flavors, limited batches",
    href: `/shop?category=${encodeURIComponent(cat)}`,
    image: p.image_url,
  }));
  if (!tiles.length) return null;
  return (
    <section className="mx-auto w-full max-w-7xl px-4">
      <VStack gap={6}>
        <SectionHead eyebrow="Shop by craving" title="Find your new favourite" />
        <Grid columns={{ minWidth: 280, max: 3 }} gap={4}>
          {tiles.map((t) => (
            <Link
              key={t.title}
              to={t.href}
              className="group relative block overflow-hidden rounded-3xl bg-muted no-underline"
            >
              <img
                src={t.image}
                alt=""
                loading="lazy"
                className="aspect-[4/3] w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
              <span className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-3 text-white">
                <VStack gap={0.5}>
                  <Heading level={3} type="display-3" color="inherit">
                    {t.title}
                  </Heading>
                  <Text color="inherit">{t.body}</Text>
                </VStack>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-black transition group-hover:translate-x-1">
                  <Icon icon={ArrowRight} size="sm" color="inherit" />
                </span>
              </span>
            </Link>
          ))}
          <Link
            to="/shop"
            className="group relative flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-3xl bg-accent-bg p-6 text-on-accent no-underline"
          >
            <Icon icon={Gift} size="lg" color="inherit" />
            <VStack gap={1}>
              <Heading level={3} type="display-3" color="inherit">
                Build a mixed box
              </Heading>
              <Text color="inherit">Pick any flavors — we bake and wrap them together.</Text>
              <span className="mt-3 inline-flex items-center gap-2">
                <Text weight="semibold" color="inherit">
                  Start a box
                </Text>
                <span className="transition group-hover:translate-x-1">
                  <Icon icon={ArrowRight} size="sm" color="inherit" />
                </span>
              </span>
            </VStack>
          </Link>
        </Grid>
      </VStack>
    </section>
  );
}

function Bestsellers({ products }) {
  const rows = [...(products || [])]
    .sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || a.sort_order - b.sort_order)
    .slice(0, 4);
  return (
    <section className="mx-auto w-full max-w-7xl px-4">
      <VStack gap={6}>
        <SectionHead
          eyebrow="Customer favourites"
          title="Bestsellers this week"
          action={
            <Button label="Shop all" variant="ghost" href="/shop" endContent={<Icon icon={ArrowRight} size="sm" />} />
          }
        />
        <Grid columns={{ minWidth: 220, max: 4 }} gap={5}>
          {products === null
            ? [0, 1, 2, 3].map((i) => <Skeleton key={i} height={380} />)
            : rows.map((p) => <ProductCard key={p.id} product={p} variant="compact" />)}
        </Grid>
      </VStack>
    </section>
  );
}

function StoryBento({ products }) {
  const { settings } = useStore();
  const sample = (products || [])[0];
  return (
    <section id="story" className="mx-auto w-full max-w-7xl scroll-mt-24 px-4">
      <section className="grid gap-4 lg:grid-cols-3">
        <VStack gap={5} justify="center">
          <Heading level={2} type="display-2">
            <span className="block">Bake slow.</span>
            <span className="block">Ship fresh.</span>
            <span className="block text-accent">Taste the difference.</span>
          </Heading>
          <Text type="large" color="secondary">
            Casa Crumb started in a small kitchen in Lipa City, baking for friends who kept asking for
            more. Every recipe is tested dozens of times until each bite feels exactly right.
          </Text>
        </VStack>

        <span className="flex flex-col justify-between gap-6 rounded-3xl border border-border bg-surface p-6">
          <VStack gap={2}>
            <Heading level={3} type="display-3">
              Order straight from Messenger
            </Heading>
            <Text color="secondary">
              Prefer to chat? Send us your order on Facebook Messenger and we'll confirm it in
              minutes.
            </Text>
          </VStack>
          <VStack gap={2}>
            <span className="ml-auto block max-w-xs rounded-2xl rounded-br-sm bg-accent-bg px-4 py-2 text-on-accent">
              <Text color="inherit">Hi! Can I get 2 boxes of {sample?.name || "Walnut Royale"} for Saturday?</Text>
            </span>
            <span className="block max-w-xs rounded-2xl rounded-bl-sm bg-muted px-4 py-2">
              <Text>Of course! Baking them Friday night so they're perfect for you 🍪</Text>
            </span>
          </VStack>
          <Button
            label="Message us"
            variant="primary"
            icon={<Icon icon={MessengerIcon} size="sm" />}
            href={messengerLink(settings.messenger_username, "Hi Casa Crumb! I'd like to order.")}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("messenger_click")}
          />
        </span>

        <span className="flex flex-col gap-5 overflow-hidden rounded-3xl border border-border bg-surface">
          <img
            src="https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=900&q=80&fit=crop"
            alt="Fresh cookies cooling on a tray"
            loading="lazy"
            className="aspect-[16/10] w-full object-cover"
          />
          <VStack gap={3} padding={6}>
            {[
              { icon: Leaf, label: "Real butter & local produce" },
              { icon: Clock, label: "Baked after you order" },
              { icon: Gift, label: "Hand-wrapped, ready to gift" },
            ].map((v) => (
              <HStack key={v.label} gap={3} align="center">
                <Icon icon={v.icon} size="sm" color="accent" />
                <Text>{v.label}</Text>
              </HStack>
            ))}
          </VStack>
        </span>
      </section>
    </section>
  );
}

function Reviews() {
  return (
    <section id="reviews" className="mx-auto w-full max-w-7xl scroll-mt-24 px-4">
      <VStack gap={6}>
        <SectionHead eyebrow="Reviews" title="A little love from our customers" />
        <Grid columns={{ minWidth: 260, max: 3 }} gap={4}>
          {REVIEWS.map((r) => (
            <span key={r.author} className="flex flex-col justify-between gap-6 rounded-3xl border border-border bg-surface p-6">
              <VStack gap={4}>
                <HStack gap={0.5}>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Icon key={i} icon={Star} size="sm" color="yellow" className="fill-current" />
                  ))}
                </HStack>
                <Text type="large">“{r.text}”</Text>
              </VStack>
              <HStack gap={3} align="center">
                <span className="flex size-9 items-center justify-center rounded-full bg-accent-muted text-accent">
                  <Text weight="semibold" color="inherit">
                    {r.author[0]}
                  </Text>
                </span>
                <VStack gap={0}>
                  <Text weight="semibold">{r.author}</Text>
                  <Text type="supporting" color="secondary">
                    {r.place}
                  </Text>
                </VStack>
              </HStack>
            </span>
          ))}
        </Grid>
      </VStack>
    </section>
  );
}

function Journal({ posts }) {
  if (!posts.length) return null;
  const [lead, ...rest] = posts;
  const meta = (p) => `${shortDate(p.published_at || p.created_at)} · ${readingTime(p.content)} min read`;
  return (
    <section className="mx-auto w-full max-w-7xl px-4">
      <VStack gap={6}>
        <SectionHead
          eyebrow="From the journal"
          title="Stay in the know"
          action={
            <Button label="View all posts" variant="ghost" href="/blog" endContent={<Icon icon={ArrowRight} size="sm" />} />
          }
        />
        <section className="grid gap-6 lg:grid-cols-3">
          <Link to={`/blog/${lead.slug}`} className="group text-primary no-underline lg:col-span-2">
            <VStack gap={3}>
              <span className="block overflow-hidden rounded-3xl bg-muted">
                <img
                  src={lead.cover_url}
                  alt=""
                  loading="lazy"
                  className="aspect-[16/9] w-full object-cover transition duration-700 group-hover:scale-105"
                />
              </span>
              <Heading level={3} type="display-3">
                {lead.title}
              </Heading>
              <Text type="supporting" color="secondary">
                {meta(lead)}
              </Text>
            </VStack>
          </Link>
          <VStack gap={6}>
            {rest.map((p) => (
              <Link key={p.id} to={`/blog/${p.slug}`} className="group text-primary no-underline">
                <VStack gap={3}>
                  {p.cover_url && (
                    <span className="block overflow-hidden rounded-3xl bg-muted">
                      <img
                        src={p.cover_url}
                        alt=""
                        loading="lazy"
                        className="aspect-[16/10] w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                    </span>
                  )}
                  <Heading level={3}>{p.title}</Heading>
                  <Text type="supporting" color="secondary">
                    {meta(p)}
                  </Text>
                </VStack>
              </Link>
            ))}
          </VStack>
        </section>
      </VStack>
    </section>
  );
}

export default function Home() {
  const [products, setProducts] = useState(null);
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    listProducts().then(setProducts).catch(() => setProducts([]));
    listPosts({ limit: 3 }).then(setPosts).catch(() => {});
  }, []);

  return (
    <VStack gap={10}>
      <Hero products={products} />
      <TrustStrip />
      <Bestsellers products={products} />
      <CategoryTiles products={products} />
      <StoryBento products={products} />
      <Reviews />
      <Journal posts={posts} />
      <Newsletter onSubscribe={subscribe} />
    </VStack>
  );
}
