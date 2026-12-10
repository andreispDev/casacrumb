import { Drawer } from "@astryxdesign/core/Drawer";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { Divider } from "@astryxdesign/core/Divider";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useStore } from "../StoreContext";
import { peso } from "../../lib/format";
import { lowestFee } from "../../lib/zones";

export function CartDrawer({ footerActions }) {
  const {
    cart,
    isCartOpen,
    setCartOpen,
    setQuantity,
    removeFromCart,
    subtotal,
    delivery,
    total,
    settings,
    town,
    count,
    minCookies,
    cookiesShort,
    discount,
    discountOff,
  } = useStore();

  const remainingForFree = Number(settings.free_delivery_min) - subtotal;

  return (
    <Drawer
      isOpen={isCartOpen}
      onOpenChange={setCartOpen}
      label="Your bag"
      width={420}
      padding={5}
    >
      <VStack gap={5} height="100%">
        <HStack justify="between" align="center">
          <Heading level={2}>Your bag</Heading>
          <IconButton
            label="Close bag"
            variant="ghost"
            icon={<Icon icon="close" />}
            onClick={() => setCartOpen(false)}
          />
        </HStack>

        {cart.length === 0 ? (
          <EmptyState
            icon={<Icon icon={ShoppingBag} size="lg" />}
            title="Your bag is empty"
            description="Our cookies are waiting for you."
            actions={
              <Button
                label="Browse cookies"
                variant="primary"
                href="/shop"
                onClick={() => setCartOpen(false)}
              />
            }
          />
        ) : (
          <>
            <VStack gap={4} isScrollable>
              {cart.map((item) => (
                <HStack key={item.product_id} gap={3} align="center">
                  <img
                    src={item.image_url}
                    alt=""
                    className="size-20 shrink-0 rounded-md bg-muted object-cover"
                  />
                  <VStack gap={1} width="100%">
                    <Text weight="semibold">{item.name}</Text>
                    <Text color="secondary">{peso(item.price)} each</Text>
                    <HStack gap={1} align="center">
                      <IconButton
                        label="Decrease quantity"
                        size="sm"
                        icon={<Icon icon={Minus} size="sm" />}
                        onClick={() =>
                          setQuantity(item.product_id, item.quantity - 1)
                        }
                      />
                      <Text hasTabularNumbers weight="medium">
                        {` ${item.quantity} `}
                      </Text>
                      <IconButton
                        label="Increase quantity"
                        size="sm"
                        icon={<Icon icon={Plus} size="sm" />}
                        onClick={() =>
                          setQuantity(item.product_id, item.quantity + 1)
                        }
                      />
                    </HStack>
                  </VStack>
                  <VStack gap={1} align="end">
                    <Text weight="semibold" hasTabularNumbers>
                      {peso(item.price * item.quantity)}
                    </Text>
                    <IconButton
                      label={`Remove ${item.name}`}
                      variant="ghost"
                      size="sm"
                      icon={<Icon icon={Trash2} size="sm" />}
                      onClick={() => removeFromCart(item.product_id)}
                    />
                  </VStack>
                </HStack>
              ))}
            </VStack>

            <VStack gap={2}>
              <Divider />
              {cookiesShort > 0 && (
                <VStack gap={1}>
                  <Text weight="medium">
                    Add {cookiesShort} more{" "}
                    {cookiesShort === 1 ? "cookie" : "cookies"} to check out
                  </Text>
                  <ProgressBar
                    label={`${count} of ${minCookies} cookies`}
                    value={count}
                    max={minCookies}
                    isLabelHidden
                  />
                  <Text type="supporting" color="secondary">
                    Our smallest box holds {minCookies}. Mix any flavours you
                    like.
                  </Text>
                </VStack>
              )}
              {remainingForFree > 0 && cookiesShort === 0 && (
                <Text type="supporting" color="accent">
                  {delivery.zone?.free_rule === "discount"
                    ? `Add ${peso(remainingForFree)} more for ${peso(delivery.zone.discount)} off delivery.`
                    : `Add ${peso(remainingForFree)} more for free delivery.`}
                </Text>
              )}
              <HStack justify="between">
                <Text color="secondary">Subtotal</Text>
                <Text hasTabularNumbers>{peso(subtotal)}</Text>
              </HStack>
              {discountOff > 0 && (
                <HStack justify="between">
                  <Text color="secondary">Discount ({discount.code})</Text>
                  <Text hasTabularNumbers>−{peso(discountOff)}</Text>
                </HStack>
              )}
              <HStack justify="between">
                <Text color="secondary">
                  {delivery.zone ? `Delivery to ${town}` : "Delivery"}
                </Text>
                <Text hasTabularNumbers>
                  {delivery.fee == null
                    ? `From ${peso(lowestFee(settings))}`
                    : delivery.fee
                      ? peso(delivery.fee)
                      : "Free"}
                </Text>
              </HStack>
              <HStack justify="between">
                <Text type="large" weight="semibold">
                  Total
                </Text>
                <Text type="large" weight="semibold" hasTabularNumbers>
                  {peso(total)}
                </Text>
              </HStack>
              {footerActions}
            </VStack>
          </>
        )}
      </VStack>
    </Drawer>
  );
}
