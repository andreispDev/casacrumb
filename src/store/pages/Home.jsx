import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Carousel } from "@astryxdesign/core/Carousel";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { Check, ChevronRight } from "lucide-react";
import { listProducts } from "../../lib/api/products";
import { listPosts } from "../../lib/api/blog";
import { subscribe } from "../../lib/api/subscribers";
import { track } from "../../lib/api/analytics";
import { messengerLink } from "../../lib/facebook";
import { shortDate } from "../../lib/format";
import { bakeDayFor, earliestDelivery, weekdayName } from "../../lib/schedule";
import { MessengerIcon } from "../../components/BrandIcons";
import { ProductCard } from "../components/ProductCard";
import { Newsletter } from "../components/Newsletter";
import { BakeSeal } from "../components/BakeSeal";
import { useStore } from "../StoreContext";
import { useReveal } from "../../lib/useReveal";
import { CookieDoodle } from "../components/CookieDoodle";
import { peso } from "../../lib/format";
import { lowestFee } from "../../lib/zones";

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

function Hero({ products }) {
  const { settings } = useStore();
  const lead =
    (products || []).find((p) => p.is_featured) || (products || [])[0];
  const delivery = earliestDelivery(settings);
  return (
    <section className="relative mx-auto grid w-full max-w-7xl items-center gap-10 overflow-x-clip px-4 py-10 md:grid-cols-12 md:gap-6 md:py-16">
      <span className="cc-enter block text-center md:col-span-4 md:text-left">
        <VStack gap={5} align="center">
          <span className="cc-label text-caramel-deep">
            Artisan bakes from Lipa City
          </span>
          <h1 className="cc-hero-title cc-serif m-0 text-center text-primary">
            Worth the crumbs on your keyboard.
          </h1>
          <span className="block max-w-xs text-center">
            <Text color="secondary">
              Small-batch cookies, baked the day before they reach you,
              delivered anywhere in Batangas.
            </Text>
          </span>
        </VStack>
      </span>

      <span className="cc-enter cc-delay-1 relative order-first block md:order-none md:col-span-4">
        {lead ? (
          <Link
            to={`/product/${lead.slug}`}
            aria-label={lead.name}
            className="group block overflow-hidden rounded"
          >
            <img
              src={lead.image_url}
              alt={`${lead.name} cookie on a plate`}
              className="cc-zoom cc-logo aspect-[4/5] w-full object-cover group-hover:scale-103"
            />
          </Link>
        ) : (
          <Skeleton height={480} />
        )}
        <CookieDoodle
          tilt={1}
          size={44}
          className="absolute -left-6 top-8 hidden md:block"
        />
        <CookieDoodle
          tilt={2}
          size={30}
          className="absolute -right-4 bottom-16"
        />
        <CookieDoodle
          tilt={3}
          size={24}
          className="absolute -bottom-4 left-10"
        />
      </span>

      <span className="cc-enter cc-delay-2 block md:col-span-3 md:col-start-10">
        <VStack gap={4} align="center">
          <BakeSeal />
          <span className="cc-serif text-center text-2xl">
            Order today for {weekdayName(delivery)}
          </span>
          <hr className="m-0 w-full border-0 border-t border-border" />
          <ul className="m-0 flex w-full list-none flex-col gap-2 p-0">
            {[
              "Boxes from 6 cookies",
              "Baked the day before",
              `Delivery from ${peso(lowestFee(settings))}`,
            ].map((t) => (
              <li
                key={t}
                className="cc-label flex items-center gap-2 text-primary"
              >
                <Icon icon={Check} size="xsm" color="inherit" />
                {t}
              </li>
            ))}
          </ul>
          <hr className="m-0 w-full border-0 border-t border-border" />
          <Button
            label="Shop cookies"
            variant="primary"
            size="lg"
            width="100%"
            href="/shop"
          />
          <a
            className="cc-label cc-link inline-flex min-h-11 items-center gap-2 text-primary no-underline"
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
        </VStack>
      </span>
    </section>
  );
}

function Batch({ products }) {
  const rows = [...(products || [])].sort(
    (a, b) =>
      Number(b.is_featured) - Number(a.is_featured) ||
      a.sort_order - b.sort_order,
  );
  return (
    <section className="mx-auto w-full max-w-7xl px-4">
      <VStack gap={6}>
        <span className="cc-reveal block">
          <HStack justify="between" align="end" gap={3} wrap="wrap">
            <Heading level={2} type="display-2">
              This week's batch
            </Heading>
            <Link
              to="/shop"
              className="cc-label cc-link text-primary no-underline"
            >
              See all cookies
            </Link>
          </HStack>
        </span>
        <span className="cc-reveal cc-delay-1 block">
          {products === null ? (
            <HStack gap={4}>
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className="block w-40 shrink-0 sm:w-60">
                  <Skeleton height={360} />
                </span>
              ))}
            </HStack>
          ) : (
            <Carousel
              label="This week's cookies"
              gap={4}
              hasSnap
              hasEdgeFade={false}
            >
              {rows.map((p) => (
                <span
                  key={p.id}
                  className="block w-40 shrink-0 sm:w-60 lg:w-72"
                >
                  <ProductCard product={p} />
                </span>
              ))}
            </Carousel>
          )}
        </span>
      </VStack>
    </section>
  );
}

function HowItWorks() {
  const { settings } = useStore();
  const delivery = earliestDelivery(settings);
  const steps = [
    {
      title: "Order 2 days ahead",
      body: `Pick at least 6 cookies, any mix. The earliest delivery right now is ${weekdayName(delivery)}.`,
    },
    {
      title: "We bake the day before",
      body: `Your cookies go in the oven on ${weekdayName(bakeDayFor(delivery))}, never earlier.`,
    },
    {
      title: "Delivered across Batangas",
      body: "From ₱60 in Lipa City. Free over ₱1,200 for most towns.",
    },
  ];
  return (
    <section className="mx-auto w-full max-w-7xl px-4">
      <VStack gap={6}>
        <span className="cc-reveal block">
          <Heading level={2} type="display-2">
            How ordering works
          </Heading>
        </span>
        <ol className="m-0 grid list-none gap-6 p-0 md:grid-cols-3">
          {steps.map((s, i) => (
            <li
              key={s.title}
              className={`cc-reveal cc-delay-${i + 1} border-t-2 border-cocoa pt-4`}
            >
              <VStack gap={2}>
                <Text weight="semibold" color="secondary">
                  Step {i + 1}
                </Text>
                <Heading level={3}>{s.title}</Heading>
                <Text color="secondary">{s.body}</Text>
              </VStack>
            </li>
          ))}
        </ol>
      </VStack>
    </section>
  );
}

function GiftBand({ products }) {
  const photo =
    (products || []).find((p) => p.tag === "New") || (products || [])[1];
  return (
    <section className="bg-cocoa text-cream">
      <span className="cc-reveal mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 md:grid-cols-12 md:py-20">
        <span className="block md:col-span-6">
          <VStack gap={5} align="start">
            <Heading level={2} type="display-1" color="inherit">
              A box that says it for you.
            </Heading>
            <span className="block max-w-md">
              <Text type="large" color="inherit">
                Birthdays, thank-yous, and just-because. Mix six or more
                flavours, add a note for the baker, and we'll wrap the box by
                hand.
              </Text>
            </span>
            <Button
              label="Build a gift box"
              variant="inverse"
              size="lg"
              href="/shop"
            />
          </VStack>
        </span>
        {photo && (
          <img
            src={photo.image_url}
            alt={`${photo.name} cookie`}
            loading="lazy"
            className="aspect-[4/3] w-full rounded object-cover md:col-span-5 md:col-start-8"
          />
        )}
      </span>
    </section>
  );
}

function Story() {
  return (
    <section
      id="story"
      className="mx-auto grid w-full max-w-7xl scroll-mt-24 items-end gap-8 px-4 md:grid-cols-12"
    >
      <img
        src={STORY_PHOTO}
        alt="Fresh cookies cooling on a tray"
        loading="lazy"
        className="cc-reveal aspect-[4/3] w-full rounded object-cover md:col-span-7"
      />
      <span className="cc-reveal cc-delay-1 block md:col-span-4 md:col-start-9">
        <VStack gap={4}>
          <Heading level={2} type="display-2">
            A small kitchen in Lipa City
          </Heading>
          <Text color="secondary">
            Casa Crumb started with cookies for friends who kept asking for
            more. We still bake every order by hand, with real butter, toasted
            nuts and single-origin chocolate, and we still test a recipe a dozen
            times before it reaches you.
          </Text>
        </VStack>
      </span>
    </section>
  );
}

function Reviews() {
  return (
    <section
      id="reviews"
      className="mx-auto w-full max-w-7xl scroll-mt-24 px-4"
    >
      <VStack gap={6}>
        <span className="cc-reveal block">
          <Heading level={2} type="display-2">
            What people say
          </Heading>
        </span>
        <section className="grid gap-8 md:grid-cols-3">
          {REVIEWS.map((r, i) => (
            <figure
              key={r.author}
              className={`cc-reveal cc-delay-${i + 1} m-0 border-t border-border pt-5`}
            >
              <VStack gap={3}>
                <blockquote className="m-0">
                  <Heading level={3} type="display-3">
                    “{r.text}”
                  </Heading>
                </blockquote>
                <figcaption>
                  <Text color="secondary">{r.author}</Text>
                </figcaption>
              </VStack>
            </figure>
          ))}
        </section>
      </VStack>
    </section>
  );
}

function Journal({ posts }) {
  if (!posts.length) return null;
  return (
    <section className="mx-auto w-full max-w-7xl px-4">
      <section className="grid gap-6 md:grid-cols-12">
        <span className="block md:col-span-4">
          <VStack gap={2} align="start">
            <Heading level={2} type="display-2">
              From the journal
            </Heading>
            <Link
              to="/blog"
              className="text-cocoa underline underline-offset-4"
            >
              <Text weight="medium" color="inherit">
                Read all posts
              </Text>
            </Link>
          </VStack>
        </span>
        <ul className="m-0 list-none p-0 md:col-span-8">
          {posts.map((p) => (
            <li
              key={p.id}
              className="cc-reveal border-t border-border last:border-b"
            >
              <Link
                to={`/blog/${p.slug}`}
                className="group flex items-center justify-between gap-4 py-5 text-primary no-underline"
              >
                <VStack gap={1}>
                  <Heading level={3}>{p.title}</Heading>
                  <Text type="supporting" color="secondary">
                    {shortDate(p.published_at || p.created_at)}
                  </Text>
                </VStack>
                <span className="text-cocoa transition group-hover:translate-x-1">
                  <Icon icon={ChevronRight} color="inherit" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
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
    <span ref={page} className="block">
      <VStack gap={10}>
        <Hero products={products} />
        <Batch products={products} />
        <HowItWorks />
        <GiftBand products={products} />
        <Story />
        <Reviews />
        <Journal posts={posts} />
        <span className="cc-reveal block">
          <Newsletter onSubscribe={subscribe} />
        </span>
      </VStack>
    </span>
  );
}
