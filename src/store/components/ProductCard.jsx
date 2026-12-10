import { Link } from "react-router-dom";
import { Text } from "@astryxdesign/core/Text";
import { Icon } from "@astryxdesign/core/Icon";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { ShoppingBag } from "lucide-react";
import { peso } from "../../lib/format";
import { useStore } from "../StoreContext";
import { QuantityStepper } from "./QuantityStepper";

/**
 * Menu card: the cookie on its round plate, name and a line of description,
 * then the price and a square bag button that turns into a stepper once the
 * cookie is in the bag.
 */
export function ProductCard({ product }) {
  const { cart, addToCart, setQuantity } = useStore();
  const inBag = cart.find((i) => i.product_id === product.id)?.quantity || 0;
  const onSale = product.compare_at_price > product.price;
  const href = `/product/${product.slug}`;
  const tag = product.tag || (onSale ? "Sale" : product.category);

  return (
    <article className="cc-lift relative flex h-full flex-col gap-4 rounded-3xl bg-surface p-4 shadow-sm sm:p-5">
      <Link to={href} aria-label={product.name} className="group block w-3/5 max-w-36">
        <span className="cc-plate block aspect-square shadow-md">
          <img src={product.image_url} alt="" loading="lazy" />
        </span>
      </Link>
      {tag && (
        <span className="cc-label self-start rounded-full bg-cream px-2.5 py-1 text-caramel-deep sm:absolute sm:right-4 sm:top-4">
          {tag}
        </span>
      )}
      <VStack gap={1}>
        <Link to={href} className="text-primary no-underline">
          <span className="cc-link block text-base font-semibold leading-snug sm:text-lg">
            {product.name}
          </span>
        </Link>
        {product.description && (
          <span className="line-clamp-2">
            <Text type="supporting" color="secondary">
              {product.description}
            </Text>
          </span>
        )}
      </VStack>
      <span className="mt-auto block">
        {inBag ? (
          <VStack gap={2}>
            <span className="cc-serif text-xl tabular-nums">
              {peso(product.price)}
            </span>
            <QuantityStepper
              label={product.name}
              value={inBag}
              onChange={(q) => setQuantity(product.id, q)}
            />
          </VStack>
        ) : (
          <HStack justify="between" align="center" gap={2}>
            <HStack gap={2} align="baseline">
              <span className="cc-serif text-xl tabular-nums">
                {peso(product.price)}
              </span>
              {onSale && (
                <Text type="supporting" color="secondary" hasStrikethrough>
                  {peso(product.compare_at_price)}
                </Text>
              )}
            </HStack>
            <button
              type="button"
              aria-label={`Add ${product.name} to bag`}
              className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border-0 bg-cocoa text-cream transition hover:bg-caramel-deep active:scale-95"
              onClick={() => addToCart(product)}
            >
              <Icon icon={ShoppingBag} size="sm" color="inherit" />
            </button>
          </HStack>
        )}
      </span>
    </article>
  );
}
