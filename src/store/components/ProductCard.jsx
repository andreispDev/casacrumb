import { Link } from "react-router-dom";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { peso } from "../../lib/format";
import { useStore } from "../StoreContext";
import { QuantityStepper } from "./QuantityStepper";

/**
 * Product tile with no box: the photo, then a centred serif name and price,
 * a small tracked-caps tag, and a quiet "Add to bag" text action that turns
 * into a quantity stepper once the cookie is in the bag.
 */
export function ProductCard({ product }) {
  const { cart, addToCart, setQuantity } = useStore();
  const inBag = cart.find((i) => i.product_id === product.id)?.quantity || 0;
  const onSale = product.compare_at_price > product.price;
  const href = `/product/${product.slug}`;

  return (
    <VStack gap={4} align="center">
      <Link to={href} aria-label={product.name} className="group block w-full overflow-hidden rounded bg-cream">
        <img
          src={product.image_url}
          alt=""
          loading="lazy"
          className="cc-zoom aspect-[4/5] w-full object-cover group-hover:scale-103"
        />
      </Link>
      <VStack gap={1} align="center">
        <span className="cc-label text-caramel-deep">{product.tag || (onSale ? "Sale" : product.category)}</span>
        <Link to={href} className="text-primary no-underline">
          <Heading level={3} type="display-3" color="inherit" justify="center">
            <span className="cc-link">{product.name}</span>
          </Heading>
        </Link>
        <HStack gap={2} align="baseline" justify="center">
          {onSale && (
            <Text color="secondary" hasStrikethrough>
              {peso(product.compare_at_price)}
            </Text>
          )}
          <span className="cc-serif text-xl tabular-nums">{peso(product.price)}</span>
        </HStack>
      </VStack>
      {inBag ? (
        <QuantityStepper label={product.name} value={inBag} onChange={(q) => setQuantity(product.id, q)} />
      ) : (
        <button
          type="button"
          className="cc-label cc-link min-h-11 cursor-pointer border-0 bg-transparent px-2 text-primary"
          onClick={() => addToCart(product)}
        >
          Add to bag
        </button>
      )}
    </VStack>
  );
}
