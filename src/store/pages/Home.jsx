import { useEffect, useState } from "react";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Badge } from "@astryxdesign/core/Badge";
import { Card } from "@astryxdesign/core/Card";
import { Icon } from "@astryxdesign/core/Icon";
import { Grid } from "@astryxdesign/core/Grid";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { ArrowRight, Clock, Gift, Leaf, Star } from "lucide-react";
import { listProducts } from "../../lib/api/products";
import { listPosts } from "../../lib/api/blog";
import { PostCard } from "../components/PostCard";
import { subscribe } from "../../lib/api/subscribers";
import { ProductCard } from "../components/ProductCard";
import { Newsletter } from "../components/Newsletter";
import { useStore } from "../StoreContext";

const VALUES = [
  {
    icon: Leaf,
    title: "Honest ingredients",
    body: "Real butter, single-origin chocolate and local produce. Nothing we wouldn't feed our own family.",
  },
  {
    icon: Clock,
    title: "Baked to order",
    body: "Every batch goes into the oven after you order, so it reaches you the way it left our kitchen.",
  },
  {
    icon: Gift,
    title: "Ready to gift",
    body: "Each box is wrapped by hand — perfect for birthdays, thank-yous and Tuesdays.",
  },
];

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

const STATS = [
  { num: "10+", label: "Cookie flavors" },
  { num: "500+", label: "Happy customers" },
  { num: "100%", label: "Made by hand" },
];

export default function Home() {
  const { settings } = useStore();
  const [products, setProducts] = useState(null);
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    listProducts().then(setProducts).catch(() => setProducts([]));
    listPosts({ limit: 3 }).then(setPosts).catch(() => {});
  }, []);

  const featured = (products || []).filter((p) => p.is_featured).slice(0, 3);
  const heroImages = (products || []).slice(0, 3);
  const marquee = (products || []).map((p) => p.name);

  return (
    <VStack gap={10}>
      {/* Hero */}
      <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pt-10 md:grid-cols-2 md:pt-16">
        <VStack gap={6} align="start">
          <Badge label="Fresh from the oven, daily" variant="orange" />
          <Heading level={1} type="display-1" textWrap="balance">
            Cookies made for quiet little moments
          </Heading>
          <Text type="large" color="secondary" textWrap="pretty">
            Small-batch cookies baked fresh in Batangas from heirloom recipes, seasonal
            ingredients and a great deal of love.
          </Text>
          <HStack gap={3} wrap="wrap">
            <Button
              label="Shop cookies"
              variant="primary"
              size="lg"
              href="/shop"
              endContent={<Icon icon={ArrowRight} size="sm" />}
            />
            <Button label="Our story" size="lg" href="/#story" />
          </HStack>
          <HStack gap={6} wrap="wrap">
            {STATS.map((s) => (
              <VStack key={s.label} gap={0.5}>
                <Heading level={3} type="display-3">
                  {s.num}
                </Heading>
                <Text type="supporting" color="secondary">
                  {s.label}
                </Text>
              </VStack>
            ))}
          </HStack>
        </VStack>

        <span className="relative mx-auto block aspect-square w-full max-w-md">
          {products === null ? (
            <Skeleton width="100%" height="100%" />
          ) : (
            heroImages.map((p, i) => (
              <img
                key={p.id}
                src={p.image_url}
                alt={p.name}
                className={
                  [
                    "absolute left-[8%] top-[4%] w-[72%] rotate-[-4deg]",
                    "absolute right-0 top-[38%] w-[52%] rotate-[6deg]",
                    "absolute bottom-0 left-0 w-[44%] rotate-[3deg]",
                  ][i] + " rounded-xl object-cover shadow-lg"
                }
              />
            ))
          )}
        </span>
      </section>

      {/* Marquee */}
      {marquee.length > 0 && (
        <section
          aria-hidden="true"
          className="overflow-hidden border-y border-border bg-surface py-4"
        >
          <span className="cc-marquee flex w-max gap-10 whitespace-nowrap">
            {[...marquee, ...marquee, ...marquee, ...marquee].map((name, i) => (
              <Text key={i} type="large" weight="medium" color="secondary">
                {name} ✦
              </Text>
            ))}
          </span>
        </section>
      )}

      {/* Featured */}
      <section className="mx-auto w-full max-w-6xl px-4">
        <VStack gap={6}>
          <HStack justify="between" align="end" wrap="wrap" gap={3}>
            <VStack gap={1}>
              <Text type="label" color="accent" weight="semibold">
                Customer favourites
              </Text>
              <Heading level={2} type="display-2">
                What are you craving?
              </Heading>
            </VStack>
            <Button
              label="See all cookies"
              variant="ghost"
              href="/shop"
              endContent={<Icon icon={ArrowRight} size="sm" />}
            />
          </HStack>
          <Grid columns={{ minWidth: 260 }} gap={5}>
            {products === null
              ? [0, 1, 2].map((i) => <Skeleton key={i} height={420} />)
              : featured.map((p) => <ProductCard key={p.id} product={p} />)}
          </Grid>
        </VStack>
      </section>

      {/* Story */}
      <section id="story" className="mx-auto grid w-full max-w-6xl scroll-mt-24 items-center gap-10 px-4 md:grid-cols-2">
        <img
          src="https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=900&q=80&fit=crop"
          alt="Fresh cookies cooling on a tray"
          loading="lazy"
          className="aspect-[4/5] w-full rounded-xl object-cover"
        />
        <VStack gap={5}>
          <Text type="label" color="accent" weight="semibold">
            Est. 2026 — {settings.address}
          </Text>
          <Heading level={2} type="display-2">
            Baked with slowness and intention
          </Heading>
          <Text type="large" color="secondary">
            Casa Crumb started in a small kitchen in Lipa City, making cookies for friends who
            kept asking for more. Every recipe has been tested dozens of times — refined until
            each bite feels exactly right.
          </Text>
          <VStack gap={4}>
            {VALUES.map((v) => (
              <HStack key={v.title} gap={3} align="start">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-muted text-accent">
                  <Icon icon={v.icon} color="inherit" />
                </span>
                <VStack gap={0.5}>
                  <Text weight="semibold">{v.title}</Text>
                  <Text color="secondary">{v.body}</Text>
                </VStack>
              </HStack>
            ))}
          </VStack>
        </VStack>
      </section>

      {/* Reviews */}
      <section id="reviews" className="mx-auto w-full max-w-6xl scroll-mt-24 px-4">
        <VStack gap={6}>
          <VStack gap={1} align="center">
            <Text type="label" color="accent" weight="semibold">
              Reviews
            </Text>
            <Heading level={2} type="display-2" justify="center">
              A little love from our customers
            </Heading>
          </VStack>
          <Grid columns={{ minWidth: 260 }} gap={5}>
            {REVIEWS.map((r) => (
              <Card key={r.author} padding={6}>
                <VStack gap={4}>
                  <HStack gap={0.5}>
                    {[0, 1, 2, 3, 4].map((i) => (
                      <Icon key={i} icon={Star} size="sm" color="yellow" className="fill-current" />
                    ))}
                  </HStack>
                  <Text type="large">“{r.text}”</Text>
                  <Text color="secondary" weight="medium">
                    {r.author} · {r.place}
                  </Text>
                </VStack>
              </Card>
            ))}
          </Grid>
        </VStack>
      </section>

      {posts.length > 0 && (
        <section className="mx-auto w-full max-w-6xl px-4">
          <VStack gap={6}>
            <HStack justify="between" align="end" wrap="wrap" gap={3}>
              <VStack gap={1}>
                <Text type="label" color="accent" weight="semibold">
                  From the journal
                </Text>
                <Heading level={2} type="display-2">
                  Fresh from our kitchen
                </Heading>
              </VStack>
              <Button
                label="Read the journal"
                variant="ghost"
                href="/blog"
                endContent={<Icon icon={ArrowRight} size="sm" />}
              />
            </HStack>
            <Grid columns={{ minWidth: 280 }} gap={5}>
              {posts.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </Grid>
          </VStack>
        </section>
      )}

      <Newsletter onSubscribe={subscribe} />
    </VStack>
  );
}
