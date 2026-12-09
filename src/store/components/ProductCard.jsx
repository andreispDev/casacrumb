import { useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "@astryxdesign/core/Card";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { peso } from "../../lib/format";
import { useStore } from "../StoreContext";

export function ProductCard({ product }) {
  const { addToCart } = useStore();
  const [justAdded, setJustAdded] = useState(false);
  const soldOut = product.stock <= 0;

  const handleAdd = () => {
    addToCart(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <Card padding={0} elevation="low">
      <VStack height="100%">
        <Link
          to={`/product/${product.slug}`}
          className="group relative block overflow-hidden rounded-t-lg bg-muted"
        >
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="aspect-square w-full object-cover transition duration-500 group-hover:scale-105"
          />
          {(product.tag || soldOut) && (
            <span className="absolute left-3 top-3">
              <Badge
                label={soldOut ? "Sold out" : product.tag}
                variant={soldOut ? "neutral" : product.tag === "New" ? "green" : "orange"}
              />
            </span>
          )}
        </Link>
        <VStack gap={3} padding={4} justify="between" height="100%">
          <VStack gap={1}>
            <Text type="supporting" color="secondary">
              {product.category}
            </Text>
            <Link to={`/product/${product.slug}`} className="text-primary no-underline">
              <Heading level={3}>{product.name}</Heading>
            </Link>
            <Text color="secondary" maxLines={2}>
              {product.description}
            </Text>
          </VStack>
          <HStack justify="between" align="center" gap={2}>
            <HStack gap={2} align="center">
              <Text type="large" weight="semibold">
                {peso(product.price)}
              </Text>
              {product.compare_at_price > product.price && (
                <Text color="secondary" hasStrikethrough>
                  {peso(product.compare_at_price)}
                </Text>
              )}
            </HStack>
            <Button
              label={justAdded ? "Added" : "Add to bag"}
              variant={justAdded ? "secondary" : "primary"}
              size="sm"
              isDisabled={soldOut}
              onClick={handleAdd}
            />
          </HStack>
        </VStack>
      </VStack>
    </Card>
  );
}
