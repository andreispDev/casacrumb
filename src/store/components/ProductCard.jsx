import { useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { Check, Plus } from "lucide-react";
import { peso } from "../../lib/format";
import { useStore } from "../StoreContext";

/**
 * Image-forward product tile: a rounded photo with a quick-add button on it,
 * then name, price and category. `variant="compact"` drops the description.
 */
export function ProductCard({ product, variant = "full" }) {
  const { addToCart } = useStore();
  const [justAdded, setJustAdded] = useState(false);
  const soldOut = product.stock <= 0;
  const onSale = product.compare_at_price > product.price;

  const handleAdd = () => {
    addToCart(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <VStack gap={3}>
      <span className="group relative block overflow-hidden rounded-2xl bg-muted">
        <Link to={`/product/${product.slug}`} aria-label={product.name} className="block">
          <img
            src={product.image_url}
            alt=""
            loading="lazy"
            className="aspect-[4/5] w-full object-cover transition duration-700 ease-out group-hover:scale-105"
          />
        </Link>
        <span className="pointer-events-none absolute inset-x-3 top-3 flex justify-between gap-2">
          {soldOut ? (
            <Badge label="Sold out" variant="neutral" />
          ) : product.tag ? (
            <Badge label={product.tag} variant={product.tag === "New" ? "green" : "red"} />
          ) : (
            <span />
          )}
          {onSale && !soldOut && <Badge label="Sale" variant="red" />}
        </span>
        <span className="absolute bottom-3 right-3 translate-y-0 transition md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100">
          {variant === "compact" ? (
            <IconButton
              label={justAdded ? `${product.name} added` : `Add ${product.name} to bag`}
              tooltip={soldOut ? "Sold out" : "Add to bag"}
              variant="primary"
              elevation="med"
              icon={<Icon icon={justAdded ? Check : Plus} size="sm" />}
              isDisabled={soldOut}
              onClick={handleAdd}
            />
          ) : (
            <Button
              label={justAdded ? "Added" : "Quick add"}
              variant="primary"
              elevation="med"
              icon={<Icon icon={justAdded ? Check : Plus} size="sm" />}
              isDisabled={soldOut}
              onClick={handleAdd}
            />
          )}
        </span>
      </span>
      <VStack gap={1}>
        <HStack justify="between" align="start" gap={3}>
          <Link to={`/product/${product.slug}`} className="text-primary no-underline hover:underline">
            <Heading level={3}>{product.name}</Heading>
          </Link>
          <VStack gap={0} align="end">
            <Text weight="semibold">{peso(product.price)}</Text>
            {onSale && (
              <Text type="supporting" color="secondary" hasStrikethrough>
                {peso(product.compare_at_price)}
              </Text>
            )}
          </VStack>
        </HStack>
        <Text type="supporting" color="secondary">
          {product.category}
          {!soldOut && product.stock <= 5 ? ` · Only ${product.stock} left` : ""}
        </Text>
        {variant === "full" && (
          <Text color="secondary" maxLines={2}>
            {product.description}
          </Text>
        )}
      </VStack>
    </VStack>
  );
}
