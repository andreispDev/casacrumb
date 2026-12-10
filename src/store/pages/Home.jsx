import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Carousel } from "@astryxdesign/core/Carousel";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import {
  ArrowLeft,
  ArrowRight,
  Cookie,
  HandHeart,
  Nut,
  Quote,
  Timer,
  Truck,
  Wheat,
} from "lucide-react";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Selector } from "@astryxdesign/core/Selector";
import { listProducts } from "../../lib/api/products";
import { listPosts } from "../../lib/api/blog";
import { track } from "../../lib/api/analytics";
import { messengerLink } from "../../lib/facebook";
import { shortDate } from "../../lib/format";
import { bakeDayFor, earliestDelivery, weekdayName } from "../../lib/schedule";
import { MessengerIcon } from "../../components/BrandIcons";
import { ProductCard } from "../components/ProductCard";
import { BakeSeal } from "../components/BakeSeal";
import { useStore } from "../StoreContext";
import { useReveal } from "../../lib/useReveal";
import { peso } from "../../lib/format";
import { lowestFee, townOptions } from "../../lib/zones";

const REVIEWS = [
  {
    text: "Grabe! I'll gain weight with these cookies and I don't even care. The Walnut Royale is life-changing.",
    author: "Mahdia P., Taguig",
  },
  {
    text: "The perfect balance of chewy and crispy, with ingredients you can really taste.",
    author: "Razia S., BGC",
  },
  {
    text: "You'll always end up ordering more. This shop has never let me down, not once.",
    author: "Rene T., Quezon City",
  },
];

const STORY_PHOTO =
  "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=1200&q=80&fit=crop";

const ORBIT = [
  "cc-orbit-1 cc-pop-1",
  "cc-orbit-2 cc-pop-2",
  "cc-orbit-3 cc-pop-3",
  "cc-orbit-4 cc-pop-4",
];

/** A dashed loop, like a trail of crumbs. */
function DashedLoop({ className = "" }) {
  return (
    <svg
      viewBox="0 0 200 120"
      aria-hidden="true"
      className={`pointer-events-none absolute ${className}`}
    >
      <path
        className="cc-dash"
        d="M4 100 C 40 10, 120 10, 110 60 S 170 120, 196 20"
      />
    </svg>
  );
}

function TownCheck() {
  const { settings, town, setTown } = useStore();
  const options = townOptions(settings).map(({ town: t, zone }) => ({
    value: t,
    label: t,
    description: `${peso(zone.fee)} delivery`,
  }));
  const zone = options.find((o) => o.value === town);
  return (
    <VStack gap={1}>
      <Selector
        label="Check delivery to your town"
        isLabelHidden
        placeholder="Check delivery to your town"
        options={options}
        value={town || null}
        onChange={(v) => setTown(v || "")}
        hasSearch
        width="100%"
      />
      {zone && (
        <Text type="supporting" color="secondary">
          We deliver to {zone.value} for{" "}
          {zone.description.replace(" delivery", "")}.
        </Text>
      )}
    </VStack>
  );
}

function Hero({ products }) {
  const { settings } = useStore();
  const rows = products || [];
  const lead = rows.find((p) => p.is_featured) || rows[0];
  const others = rows.filter((p) => p !== lead).slice(0, 4);
  const delivery = earliestDelivery(settings);
  return (
    <section className="mx-auto w-full max-w-7xl px-4 pt-4">
      <span className="relative grid overflow-hidden rounded-4xl bg-cream/60 px-5 pb-10 pt-10 sm:px-10 md:grid-cols-2 md:items-center md:gap-6 md:py-16 lg:px-14">
        {/* The cocoa disc the plate sits on. */}
        <span
          aria-hidden="true"
          className="absolute -bottom-1/4 -right-1/4 hidden aspect-square w-3/5 rounded-full bg-cocoa md:block"
        />
        <DashedLoop className="bottom-6 left-1/3 hidden w-40 text-cocoa/30 lg:block" />

        <span className="cc-enter relative block">
          <VStack gap={6}>
            <span className="cc-label text-caramel-deep">
              Artisan bakes from Lipa City
            </span>
            <h1 className="cc-hero-bold m-0 text-primary">
              Cookies baked the day before they reach you
            </h1>
            <span className="block max-w-md">
              <Text type="large" color="secondary">
                Small batches of chewy, generous cookies, delivered anywhere in
                Batangas. Boxes start at {settings.min_order_cookies ?? 6}{" "}
                cookies.
              </Text>
            </span>
            <span className="block w-full max-w-md">
              <TownCheck />
            </span>
            <HStack gap={3} wrap="wrap" align="center">
              <Button
                label="Shop cookies"
                variant="primary"
                size="lg"
                href="/shop"
              />
              <a
                className="cc-label cc-link inline-flex min-h-11 items-center gap-2 px-2 text-primary no-underline"
                href={messengerLink(
                  settings.messenger_username,
                  "Hi Casa Crumb! I'd like to order.",
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track("messenger_click")}
              >
                <Icon icon={MessengerIcon} size="xsm" color="inherit" />
                Order on Messenger
              </a>
            </HStack>
            <span className="cc-enter cc-delay-2 flex max-w-sm items-center gap-4 rounded-3xl bg-cocoa p-4 pr-6 text-cream shadow-lg">
              <BakeSeal size="sm" />
              <VStack gap={0.5}>
                <span className="cc-serif text-xl">
                  Order today for {weekdayName(delivery)}
                </span>
                <span className="text-sm opacity-80">
                  Delivery from {peso(lowestFee(settings))}
                </span>
              </VStack>
            </span>
          </VStack>
        </span>

        <span className="relative order-first mx-auto mb-10 block w-4/5 max-w-md md:order-none md:mb-0 md:w-full">
          {lead ? (
            <span className="relative block aspect-square">
              <svg
                viewBox="0 0 100 100"
                aria-hidden="true"
                className="cc-plate-in absolute -inset-1/8 text-cocoa/40 md:text-cream/50"
              >
                <circle className="cc-dash" cx="50" cy="50" r="49" />
              </svg>
              <Link
                to={`/product/${lead.slug}`}
                aria-label={lead.name}
                className="group cc-plate-in block size-full"
              >
                <span className="cc-plate block size-full shadow-2xl ring-8 ring-surface">
                  <img
                    src={lead.image_url}
                    alt={`${lead.name} cookie on a plate`}
                    fetchPriority="high"
                  />
                </span>
              </Link>
              {others.map((p, i) => (
                <Link
                  key={p.id}
                  to={`/product/${p.slug}`}
                  className={`cc-orbit cc-pop ${ORBIT[i]} group flex flex-col items-center gap-1 no-underline`}
                >
                  <span className="cc-plate block size-14 shadow-lg ring-4 ring-surface sm:size-20">
                    <img src={p.image_url} alt="" loading="lazy" />
                  </span>
                  <span className="cc-label hidden whitespace-nowrap rounded-full bg-surface px-2 py-0.5 text-primary shadow-sm sm:block">
                    {p.name}
                  </span>
                </Link>
              ))}
            </span>
          ) : (
            <Skeleton height={420} />
          )}
        </span>
      </span>
    </section>
  );
}

function Promises() {
  const { settings } = useStore();
  const delivery = earliestDelivery(settings);
  const items = [
    {
      icon: Timer,
      title: `Order ${settings.lead_days ?? 2} days ahead`,
      body: `Earliest delivery right now is ${weekdayName(delivery)}.`,
    },
    {
      icon: Cookie,
      title: "Baked the day before",
      body: `Your cookies go in the oven on ${weekdayName(bakeDayFor(delivery))}, never earlier.`,
    },
    {
      icon: Truck,
      title: "Delivered across Batangas",
      body: `From ${peso(lowestFee(settings))} in Lipa City. Free over ${peso(settings.free_delivery_min ?? 1200)} for most towns.`,
    },
  ];
  return (
    <section
      className="mx-auto w-full max-w-7xl px-4"
      aria-label="How ordering works"
    >
      <ul className="m-0 grid list-none gap-6 p-0 md:grid-cols-3 md:gap-10">
        {items.map((it, i) => (
          <li
            key={it.title}
            className={`cc-reveal cc-delay-${i + 1} flex items-start gap-4`}
          >
            <span className="flex size-14 shrink-0 items-center justify-center rounded-full border border-dashed border-cocoa/40 text-cocoa">
              <Icon icon={it.icon} size="md" color="inherit" />
            </span>
            <VStack gap={1}>
              <Text weight="semibold">{it.title}</Text>
              <Text type="supporting" color="secondary">
                {it.body}
              </Text>
            </VStack>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Menu({ products }) {
  const [filter, setFilter] = useState("All");
  const rows = [...(products || [])].sort(
    (a, b) =>
      Number(b.is_featured) - Number(a.is_featured) ||
      a.sort_order - b.sort_order,
  );
  const categories = [
    "All",
    ...new Set(rows.map((p) => p.category).filter(Boolean)),
  ];
  const shown =
    filter === "All" ? rows : rows.filter((p) => p.category === filter);
  return (
    <section className="mx-auto w-full max-w-7xl px-4">
      <VStack gap={8}>
        <span className="cc-reveal block">
          <VStack gap={3} align="center">
            <Heading level={2} type="display-1" justify="center">
              This week's batch
            </Heading>
            <span className="block max-w-lg">
              <Text color="secondary" justify="center">
                Mix any flavours in one box. Every cookie is baked to order, so
                what you pick is what goes in the oven.
              </Text>
            </span>
          </VStack>
        </span>
        <span className="cc-reveal cc-delay-1 block">
          <ul
            className="m-0 flex list-none flex-wrap justify-center gap-2 p-0"
            aria-label="Filter cookies"
          >
            {categories.map((c) => (
              <li key={c}>
                <button
                  type="button"
                  aria-pressed={filter === c}
                  onClick={() => setFilter(c)}
                  className={`min-h-11 cursor-pointer rounded-full border px-5 text-sm font-semibold transition active:scale-95 ${
                    filter === c
                      ? "border-cocoa bg-cocoa text-cream"
                      : "border-border bg-surface text-primary hover:border-cocoa"
                  }`}
                >
                  {c === "All" ? "All cookies" : c}
                </button>
              </li>
            ))}
          </ul>
        </span>
        <span className="cc-reveal cc-delay-2 block">
          {products === null ? (
            <HStack gap={4}>
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className="block w-56 shrink-0">
                  <Skeleton height={300} />
                </span>
              ))}
            </HStack>
          ) : (
            <Carousel
              key={filter}
              label="This week's cookies"
              gap={4}
              hasSnap
              hasEdgeFade={false}
            >
              {shown.map((p) => (
                <span
                  key={p.id}
                  className="block w-56 shrink-0 py-2 sm:w-64 lg:w-72"
                >
                  <ProductCard product={p} />
                </span>
              ))}
            </Carousel>
          )}
        </span>
        <HStack justify="center">
          <Link
            to="/shop"
            className="cc-label cc-link text-primary no-underline"
          >
            See all cookies
          </Link>
        </HStack>
      </VStack>
    </section>
  );
}

function Story() {
  const points = [
    {
      icon: HandHeart,
      title: "Baked by hand",
      body: "Every order is mixed, scooped and baked in our own small kitchen.",
    },
    {
      icon: Nut,
      title: "Real ingredients",
      body: "Real butter, toasted nuts and single-origin chocolate.",
    },
    {
      icon: Wheat,
      title: "Tested before it's sold",
      body: "A new recipe is baked a dozen times before it reaches you.",
    },
  ];
  return (
    <section
      id="story"
      className="relative scroll-mt-24 overflow-hidden bg-cream/60"
    >
      <DashedLoop className="-left-6 top-10 w-48 text-cocoa/25" />
      <span className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 md:grid-cols-2 md:py-24">
        <span className="cc-reveal block">
          <VStack gap={6}>
            <Heading level={2} type="display-1">
              A small kitchen in Lipa City
            </Heading>
            <Text color="secondary">
              Casa Crumb started with cookies for friends who kept asking for
              more. We still bake every order by hand.
            </Text>
            <ul className="m-0 flex list-none flex-col gap-5 p-0">
              {points.map((pt) => (
                <li key={pt.title} className="flex items-start gap-4">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-cocoa text-cream">
                    <Icon icon={pt.icon} size="sm" color="inherit" />
                  </span>
                  <VStack gap={0.5}>
                    <Text weight="semibold">{pt.title}</Text>
                    <Text type="supporting" color="secondary">
                      {pt.body}
                    </Text>
                  </VStack>
                </li>
              ))}
            </ul>
          </VStack>
        </span>
        <span className="cc-reveal cc-delay-1 relative mx-auto block w-full max-w-md">
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 block h-4/5 rounded-t-full rounded-b-4xl bg-cocoa"
          />
          <img
            src={STORY_PHOTO}
            alt="Fresh cookies cooling on a tray"
            loading="lazy"
            className="relative block aspect-[4/5] w-full rounded-t-full rounded-b-4xl object-cover p-3"
          />
        </span>
      </span>
    </section>
  );
}

function GiftBand({ products }) {
  const photo =
    (products || []).find((p) => p.tag === "New") || (products || [])[1];
  return (
    <section className="mx-auto w-full max-w-7xl px-4">
      <span className="cc-reveal relative grid items-center gap-10 overflow-hidden rounded-4xl bg-cocoa px-6 py-12 text-cream sm:px-12 md:grid-cols-2 md:py-16">
        <DashedLoop className="right-6 top-4 w-44 text-cream/30" />
        <VStack gap={5} align="start">
          <Heading level={2} type="display-1" color="inherit">
            A box that says it for you
          </Heading>
          <span className="block max-w-md">
            <Text type="large" color="inherit">
              Birthdays, thank-yous, and just-because. Mix six or more flavours,
              add a note for the baker, and we'll wrap the box by hand.
            </Text>
          </span>
          <Button
            label="Build a gift box"
            variant="inverse"
            size="lg"
            href="/shop"
          />
        </VStack>
        {photo && (
          <Link
            to={`/product/${photo.slug}`}
            aria-label={photo.name}
            className="group mx-auto block w-3/4 max-w-sm"
          >
            <span className="cc-plate block aspect-square shadow-2xl ring-8 ring-cream/20">
              <img
                src={photo.image_url}
                alt={`${photo.name} cookie`}
                loading="lazy"
              />
            </span>
          </Link>
        )}
      </span>
    </section>
  );
}

function Reviews({ products }) {
  const [i, setI] = useState(0);
  const r = REVIEWS[i];
  const plate =
    (products || []).find((p) => /walnut/i.test(p.name)) || (products || [])[0];
  const go = (d) => setI((n) => (n + d + REVIEWS.length) % REVIEWS.length);
  return (
    <section
      id="reviews"
      className="mx-auto w-full max-w-7xl scroll-mt-24 px-4"
    >
      <span className="grid items-center gap-12 md:grid-cols-2">
        <span className="cc-reveal relative mx-auto block w-full max-w-sm">
          <span
            aria-hidden="true"
            className="absolute -left-4 bottom-0 block aspect-square w-4/5 rounded-full bg-cream"
          />
          {plate && (
            <span className="cc-plate relative ml-auto block aspect-square w-4/5 shadow-2xl ring-8 ring-surface">
              <img
                src={plate.image_url}
                alt={`${plate.name} cookie`}
                loading="lazy"
              />
            </span>
          )}
        </span>
        <span className="cc-reveal cc-delay-1 block">
          <VStack gap={6}>
            <Heading level={2} type="display-1">
              What people say
            </Heading>
            <figure
              key={i}
              className="cc-slide m-0 rounded-4xl bg-surface p-6 shadow-sm sm:p-8"
            >
              <VStack gap={4}>
                <span className="text-caramel">
                  <Icon icon={Quote} size="lg" color="inherit" />
                </span>
                <blockquote className="m-0">
                  <span className="cc-serif block text-2xl leading-snug">
                    {r.text}
                  </span>
                </blockquote>
                <figcaption>
                  <Text weight="semibold">{r.author}</Text>
                </figcaption>
              </VStack>
            </figure>
            <HStack gap={2} align="center">
              <IconButton
                label="Previous review"
                variant="secondary"
                icon={<Icon icon={ArrowLeft} size="sm" />}
                onClick={() => go(-1)}
              />
              <IconButton
                label="Next review"
                variant="primary"
                icon={<Icon icon={ArrowRight} size="sm" />}
                onClick={() => go(1)}
              />
              <span
                className="ml-2 text-sm tabular-nums text-secondary"
                aria-live="polite"
              >
                {i + 1} of {REVIEWS.length}
              </span>
            </HStack>
          </VStack>
        </span>
      </span>
    </section>
  );
}

function Journal({ posts }) {
  if (!posts.length) return null;
  return (
    <section className="mx-auto w-full max-w-7xl px-4">
      <VStack gap={8}>
        <span className="cc-reveal block">
          <Heading level={2} type="display-1" justify="center">
            From the journal
          </Heading>
        </span>
        <ul className="m-0 grid list-none gap-6 p-0 md:grid-cols-3">
          {posts.map((p, i) => (
            <li key={p.id} className={`cc-reveal cc-delay-${i + 1}`}>
              <Link
                to={`/blog/${p.slug}`}
                className="cc-lift group flex h-full flex-col gap-4 rounded-3xl bg-surface p-3 text-primary no-underline shadow-sm"
              >
                <span className="relative block overflow-hidden rounded-2xl bg-cream">
                  {p.cover_url && (
                    <img
                      src={p.cover_url}
                      alt=""
                      loading="lazy"
                      className="cc-zoom aspect-[4/3] w-full object-cover group-hover:scale-103"
                    />
                  )}
                  <span className="cc-label absolute left-3 top-3 rounded-full bg-surface px-2.5 py-1 text-primary">
                    {shortDate(p.published_at || p.created_at)}
                  </span>
                </span>
                <span className="block px-2 pb-3">
                  <VStack gap={2}>
                    <Heading level={3}>{p.title}</Heading>
                    {p.excerpt && (
                      <span className="line-clamp-2">
                        <Text type="supporting" color="secondary">
                          {p.excerpt}
                        </Text>
                      </span>
                    )}
                    <span className="cc-label cc-link self-start text-caramel-deep">
                      Read post
                    </span>
                  </VStack>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <HStack justify="center">
          <Button label="Read all posts" href="/blog" />
        </HStack>
      </VStack>
    </section>
  );
}

export default function Home() {
  const [products, setProducts] = useState(null);
  const [posts, setPosts] = useState([]);
  const page = useRef(null);
  useReveal(page, [products, posts]);

  useEffect(() => {
    listProducts()
      .then(setProducts)
      .catch(() => setProducts([]));
    listPosts({ limit: 3 })
      .then(setPosts)
      .catch(() => {});
  }, []);

  return (
    <span ref={page} className="flex flex-col gap-20 md:gap-28">
      <Hero products={products} />
      <Promises />
      <Menu products={products} />
      <Story />
      <GiftBand products={products} />
      <Reviews products={products} />
      <Journal posts={posts} />
    </span>
  );
}
