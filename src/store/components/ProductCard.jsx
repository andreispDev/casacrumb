import { Link } from "react-router-dom";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { peso } from "../../lib/format";
import { useStore } from "../StoreContext";
import { QuantityStepper } from "./QuantityStepper";

/**
 * Product tile with no box around it: the photo, then name and price on one
 * line, one line of flavour notes, and an always-visible add control that
 * becomes a quantity stepper once the cookie is in the bag.
 */
export function ProductCard({ product }) {
  const { cart, addToCart, setQuantity } = useStore();
  const inBag = cart.find((i) => i.product_id === product.id)?.quantity || 0;
  const onSale = product.compare_at_price > product.price;
  const href = `/product/${product.slug}`;

  return (
    <VStack gap={3}>
      <Link to={href} aria-label={product.name} className="group relative block overflow-hidden rounded bg-cream">
        <img
          src={product.image_url}
          alt=""
          loading="lazy"
          className="aspect-[4/5] w-full object-cover transition duration-500 ease-out group-hover:scale-103"
        />
        {(product.tag || onSale) && (
          <span className="absolute left-3 top-3 flex gap-2">
            {product.tag && <Badge label={product.tag} variant="neutral" />}
            {onSale && <Badge label="Sale" variant="neutral" />}
          </span>
        )}
      </Link>
      <VStack gap={1}>
        <HStack justify="between" align="baseline" gap={3}>
          <Link to={href} className="text-cocoa no-underline hover:underline">
            <Heading level={3} color="inherit">
              {product.name}
            </Heading>
          </Link>
          <HStack gap={2} align="baseline">
            {onSale && (
              <Text type="supporting" color="secondary" hasStrikethrough>
                {peso(product.compare_at_price)}
              </Text>
            )}
            <Text weight="semibold" hasTabularNumbers>
              {peso(product.price)}
            </Text>
          </HStack>
        </HStack>
        <Text color="secondary" maxLines={1}>
          {product.description}
        </Text>
      </VStack>
      {inBag ? (
        <QuantityStepper
          label={product.name}
          value={inBag}
          onChange={(q) => setQuantity(product.id, q)}
        />
      ) : (
        <Button label="Add to bag" size="sm" onClick={() => addToCart(product)} />
      )}
    </VStack>
  );
}
