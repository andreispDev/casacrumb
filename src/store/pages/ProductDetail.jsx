import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { Breadcrumbs, BreadcrumbItem } from "@astryxdesign/core/Breadcrumbs";
import { Grid } from "@astryxdesign/core/Grid";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { Check } from "lucide-react";
import { getProduct, listProducts } from "../../lib/api/products";
import { peso } from "../../lib/format";
import { ProductCard } from "../components/ProductCard";
import { useStore } from "../StoreContext";
import NotFound from "./NotFound";
import { MessengerIcon } from "../../components/BrandIcons";
import { messengerLink } from "../../lib/facebook";
import { track } from "../../lib/api/analytics";
import { bakeDayFor, earliestDelivery, longDate, weekdayName } from "../../lib/schedule";
import { CookieDoodle } from "../components/CookieDoodle";
import { usePageMeta } from "../../lib/usePageMeta";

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

  usePageMeta({
    title: product ? `${product.name} cookies` : undefined,
    description: product ? `${product.description} Baked to order in Lipa City, delivered across Batangas.` : undefined,
  });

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

        <section className="grid items-center gap-10 overflow-x-clip md:grid-cols-12 md:gap-6">
          {product ? (
            <>
              <span className="cc-enter block text-center md:col-span-3">
                <VStack gap={5} align="center">
                  <span className="cc-label text-caramel-deep">{product.tag || product.category}</span>
                  <Heading level={1} type="display-2" justify="center">
                    {product.name}
                  </Heading>
                  <VStack gap={2} align="center">
                    <span className="cc-label">Description</span>
                    <Text color="secondary" justify="center">
                      {product.description}
                    </Text>
                  </VStack>
                  <a
                    className="cc-label cc-link inline-flex min-h-11 items-center gap-2 text-primary no-underline"
                    href={messengerLink(
                      settings.messenger_username,
                      `Hi Casa Crumb! I have a question about ${product.name}.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => track("messenger_click", { product_id: product.id })}
                  >
                    <Icon icon={MessengerIcon} size="xsm" color="inherit" />
                    Ask on Messenger
                  </a>
                </VStack>
              </span>

              <span className="cc-enter cc-delay-1 relative order-first block md:order-none md:col-span-6">
                <img
                  src={product.image_url}
                  alt={`${product.name} cookie on a plate`}
                  className="cc-logo aspect-[4/5] w-full rounded object-cover md:aspect-square"
                />
                <CookieDoodle tilt={2} size={34} className="absolute -right-3 top-10" />
                <CookieDoodle tilt={3} size={26} className="absolute bottom-12 -left-3 hidden md:block" />
                <CookieDoodle tilt={4} size={20} className="absolute -bottom-3 right-1/4" />
              </span>

              <span className="cc-enter cc-delay-2 block md:col-span-3">
                <VStack gap={4} align="center">
                  <HStack gap={2} align="baseline" justify="center">
                    {product.compare_at_price > product.price && (
                      <Text color="secondary" hasStrikethrough>
                        {peso(product.compare_at_price)}
                      </Text>
                    )}
                    <span className="cc-serif text-4xl tabular-nums">{peso(product.price)}</span>
                  </HStack>
                  <hr className="m-0 w-full border-0 border-t border-border" />
                  <span className="cc-label">Baked to order</span>
                  <ul className="m-0 flex w-full list-none flex-col gap-2 p-0">
                    {[
                      `Baked ${weekdayName(bakeDayFor(delivery))}`,
                      `Earliest delivery ${weekdayName(delivery)}`,
                      "Anywhere in Batangas",
                      "Hand-wrapped to gift",
                    ].map((t) => (
                      <li key={t} className="cc-label flex items-center gap-2 text-primary">
                        <Icon icon={Check} size="xsm" color="inherit" />
                        {t}
                      </li>
                    ))}
                  </ul>
                  <hr className="m-0 w-full border-0 border-t border-border" />
                  <NumberInput
                    label="Quantity"
                    value={qty}
                    onChange={(v) => setQty(Math.max(1, Math.min(v || 1, 99)))}
                    min={1}
                    max={99}
                    isIntegerOnly
                    hasNumberSteppers
                    width="100%"
                  />
                  <Button
                    label={`Add to bag, ${peso(product.price * qty)}`}
                    variant="primary"
                    size="lg"
                    width="100%"
                    onClick={addAndOpen}
                  />
                  <Text type="supporting" color="secondary" justify="center">
                    Delivery on {longDate(delivery)} at the earliest.
                  </Text>
                </VStack>
              </span>
            </>
          ) : (
            <span className="block md:col-span-12">
              <Skeleton height={480} />
            </span>
          )}
        </section>

        {related.length > 0 && (
          <VStack gap={5}>
            <Heading level={2} type="display-2" justify="center">
              You might also love
            </Heading>
            <Grid columns={{ minWidth: 150, max: 4 }} gap={6}>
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
