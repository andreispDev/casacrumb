import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Badge } from "@astryxdesign/core/Badge";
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

const PERKS = [
  { icon: Clock, label: "Baked fresh after you order" },
  { icon: Truck, label: "Delivered across Metro Manila & Batangas" },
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
      .then((rows) => alive && setRelated(rows.filter((p) => p.slug !== slug).slice(0, 3)))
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

  const soldOut = product && product.stock <= 0;

  return (
    <section className="mx-auto w-full max-w-6xl px-4 pt-8">
      <VStack gap={10}>
        <Breadcrumbs>
          <BreadcrumbItem href="/">Home</BreadcrumbItem>
          <BreadcrumbItem href="/shop">Shop</BreadcrumbItem>
          <BreadcrumbItem isCurrent>{product?.name || "…"}</BreadcrumbItem>
        </Breadcrumbs>

        <section className="grid items-start gap-10 md:grid-cols-2">
          {product ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="aspect-square w-full rounded-xl bg-muted object-cover shadow-md"
            />
          ) : (
            <Skeleton height={480} />
          )}

          {product ? (
            <VStack gap={5}>
              <HStack gap={2}>
                <Badge label={product.category} />
                {product.tag && <Badge label={product.tag} variant="orange" />}
              </HStack>
              <Heading level={1} type="display-2">
                {product.name}
              </Heading>
              <HStack gap={3} align="center">
                <Heading level={2} type="display-3" color="accent">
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
              <Divider />
              <HStack gap={3} align="end" wrap="wrap">
                <NumberInput
                  label="Quantity"
                  value={qty}
                  onChange={(v) => setQty(Math.max(1, Math.min(v || 1, product.stock || 1)))}
                  min={1}
                  max={Math.max(1, product.stock)}
                  isIntegerOnly
                  hasNumberSteppers
                  width={140}
                  isDisabled={soldOut}
                />
                <Button
                  label={soldOut ? "Sold out" : `Add to bag · ${peso(product.price * qty)}`}
                  variant="primary"
                  size="lg"
                  icon={<Icon icon={ShoppingBag} size="sm" />}
                  isDisabled={soldOut}
                  onClick={() => {
                    addToCart(product, qty);
                    setCartOpen(true);
                  }}
                />
              </HStack>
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
              {!soldOut && product.stock <= 10 && (
                <Text color="accent" weight="medium">
                  Only {product.stock} left in today's batch.
                </Text>
              )}
              <VStack gap={3}>
                {PERKS.map((perk) => (
                  <HStack key={perk.label} gap={2} align="center">
                    <Icon icon={perk.icon} size="sm" color="accent" />
                    <Text color="secondary">{perk.label}</Text>
                  </HStack>
                ))}
              </VStack>
            </VStack>
          ) : (
            <VStack gap={4}>
              <Skeleton height={48} />
              <Skeleton height={24} width="40%" />
              <Skeleton height={120} />
            </VStack>
          )}
        </section>

        {related.length > 0 && (
          <VStack gap={5}>
            <Heading level={2}>You might also love</Heading>
            <Grid columns={{ minWidth: 260 }} gap={5}>
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </Grid>
          </VStack>
        )}
      </VStack>
    </section>
  );
}
