import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { Breadcrumbs, BreadcrumbItem } from "@astryxdesign/core/Breadcrumbs";
import { Divider } from "@astryxdesign/core/Divider";
import { Grid } from "@astryxdesign/core/Grid";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { Clock, Gift, ShoppingBag, Truck } from "lucide-react";
import { getProduct, listProducts } from "../../lib/api/products";
import { peso } from "../../lib/format";
import { ProductCard } from "../components/ProductCard";
import { useStore } from "../StoreContext";
import NotFound from "./NotFound";
import { MessengerIcon } from "../../components/BrandIcons";
import { messengerLink } from "../../lib/facebook";
import { track } from "../../lib/api/analytics";
import { bakeDayFor, earliestDelivery, longDate, weekdayName } from "../../lib/schedule";
import { BakeSeal } from "../components/BakeSeal";

const PERKS = [
  { icon: Clock, label: "Baked to order, the day before delivery" },
  { icon: Truck, label: "Delivered anywhere in Batangas" },
  { icon: Gift, label: "Hand-wrapped, ready to gift" },
];

/** Remount per slug so state resets when moving between products. */
export default function ProductDetailRoute() {
  const { slug } = useParams();
  return <ProductDetail key={slug} slug={slug} />;
}

function ProductDetail({ slug }) {
  const { addToCart, setCartOpen, settings } = useStore();
  const [product, setProduct] = useState(undefined);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    let alive = true;
    getProduct(slug)
      .then((p) => {
        if (!alive) return;
        setProduct(p && p.is_active ? p : null);
        if (p?.is_active) track("product_view", { product_id: p.id });
      })
      .catch(() => alive && setProduct(null));
    listProducts()
      .then((rows) => alive && setRelated(rows.filter((p) => p.slug !== slug).slice(0, 4)))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [slug]);

  useEffect(() => {
    if (product) document.title = `${product.name} — ${settings.store_name}`;
    return () => {
      document.title = "Casa Crumb — Artisan Cookies";
    };
  }, [product, settings.store_name]);

  if (product === null) return <NotFound />;

  const delivery = earliestDelivery(settings);
  const addAndOpen = () => {
    addToCart(product, qty);
    setCartOpen(true);
  };

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pt-8">
      <VStack gap={10}>
        <Breadcrumbs>
          <BreadcrumbItem href="/">Home</BreadcrumbItem>
          <BreadcrumbItem href="/shop">Shop</BreadcrumbItem>
          <BreadcrumbItem isCurrent>{product?.name || "…"}</BreadcrumbItem>
        </Breadcrumbs>

        <section className="grid items-start gap-10 md:grid-cols-12">
          {product ? (
            <span className="relative block md:col-span-7">
              <img
                src={product.image_url}
                alt={`${product.name} cookie on a plate`}
                className="aspect-[4/5] w-full rounded bg-cream object-cover md:aspect-square"
              />
              <span className="absolute right-3 top-3">
                <BakeSeal />
              </span>
            </span>
          ) : (
            <span className="block md:col-span-7">
              <Skeleton height={480} />
            </span>
          )}

          {product ? (
            <span className="block md:col-span-5">
              <VStack gap={5}>
                <VStack gap={2}>
                  <Text color="secondary">{product.category}</Text>
                  <Heading level={1} type="display-1">
                    {product.name}
                  </Heading>
                </VStack>
                <HStack gap={3} align="baseline">
                  <Heading level={2} type="display-3">
                    {peso(product.price)}
                  </Heading>
                  {product.compare_at_price > product.price && (
                    <Text type="large" color="secondary" hasStrikethrough>
                      {peso(product.compare_at_price)}
                    </Text>
                  )}
                </HStack>
                <Text type="large" color="secondary">
                  {product.description}
                </Text>
                <HStack gap={3} align="end" wrap="wrap">
                  <NumberInput
                    label="Quantity"
                    value={qty}
                    onChange={(v) => setQty(Math.max(1, Math.min(v || 1, 99)))}
                    min={1}
                    max={99}
                    isIntegerOnly
                    hasNumberSteppers
                    width={140}
                  />
                  <Button
                    label={`Add to bag, ${peso(product.price * qty)}`}
                    variant="primary"
                    size="lg"
                    icon={<Icon icon={ShoppingBag} size="sm" />}
                    onClick={addAndOpen}
                  />
                </HStack>
                <Text color="secondary">
                  Order today and we bake it on {weekdayName(bakeDayFor(delivery))} for delivery on{" "}
                  {longDate(delivery)} at the earliest.
                </Text>
                <Divider />
                <VStack gap={3}>
                  {PERKS.map((perk) => (
                    <HStack key={perk.label} gap={2} align="center">
                      <Icon icon={perk.icon} size="sm" color="accent" />
                      <Text color="secondary">{perk.label}</Text>
                    </HStack>
                  ))}
                </VStack>
                <Button
                  label="Ask about this cookie on Messenger"
                  variant="ghost"
                  icon={<Icon icon={MessengerIcon} size="sm" />}
                  href={messengerLink(
                    settings.messenger_username,
                    `Hi Casa Crumb! I have a question about ${product.name}.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => track("messenger_click", { product_id: product.id })}
                />
              </VStack>
            </span>
          ) : (
            <span className="block md:col-span-5">
              <VStack gap={4}>
                <Skeleton height={48} />
                <Skeleton height={24} width="40%" />
                <Skeleton height={120} />
              </VStack>
            </span>
          )}
        </section>

        {related.length > 0 && (
          <VStack gap={5}>
            <Heading level={2} type="display-2">
              You might also love
            </Heading>
            <Grid columns={{ minWidth: 160, max: 4 }} gap={5}>
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </Grid>
          </VStack>
        )}
      </VStack>
      {product && (
        <span className="sticky bottom-0 z-30 -mx-4 mt-8 flex items-center justify-between gap-3 border-t border-border bg-body px-4 py-3 md:hidden">
          <VStack gap={0}>
            <Text weight="semibold">{product.name}</Text>
            <Text color="secondary" hasTabularNumbers>
              {peso(product.price)}
            </Text>
          </VStack>
          <Button label="Add to bag" variant="primary" onClick={addAndOpen} />
        </span>
      )}
    </section>
  );
}
