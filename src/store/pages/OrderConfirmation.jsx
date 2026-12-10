import { useLocation, useParams } from "react-router-dom";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Divider } from "@astryxdesign/core/Divider";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { CircleCheck } from "lucide-react";
import { MessengerIcon } from "../../components/BrandIcons";
import { messengerLink, orderMessage } from "../../lib/facebook";
import { PAYMENT_METHODS } from "../../lib/api/orders";
import { GcashPayment } from "../components/GcashPayment";
import { peso } from "../../lib/format";
import { longDate } from "../../lib/schedule";
import { useStore } from "../StoreContext";
import { track } from "../../lib/api/analytics";
import { usePageMeta } from "../../lib/usePageMeta";

function readReceipt(state, number) {
  if (state) return state;
  try {
    const saved = JSON.parse(sessionStorage.getItem("casacrumb:last-order") || "null");
    return saved && String(saved.order_number) === number ? saved : null;
  } catch {
    return null;
  }
}

export default function OrderConfirmation() {
  usePageMeta({ title: "Order placed", noindex: true });
  const { number } = useParams();
  const { state } = useLocation();
  const { settings } = useStore();
  const receipt = readReceipt(state, number);

  const message = receipt
    ? orderMessage({
        cart: receipt.cart,
        subtotal: receipt.subtotal,
        deliveryFee: receipt.deliveryFee,
        town: receipt.customer.town,
        discountCode: receipt.discountCode,
        discountOff: receipt.discountOff,
        trackUrl: receipt.id ? `${window.location.origin}/orders/${receipt.id}` : undefined,
        total: receipt.total,
        orderNumber: receipt.order_number,
        customer: receipt.customer,
      })
    : `Hi Casa Crumb! I'm following up on order #${number}.`;

  return (
    <section className="mx-auto w-full max-w-2xl px-4 pt-12">
      <Card padding={8} elevation="low">
        <VStack gap={5} align="center">
          <Icon icon={CircleCheck} size="lg" color="success" />
          <VStack gap={1} align="center">
            <Heading level={1} type="display-3" justify="center">
              Thank you! Order #{number} is in.
            </Heading>
            <Text color="secondary" justify="center">
              {receipt?.payment_method === "gcash"
                ? "Pay with GCash below to lock in your bake day."
                : "We'll call or message you to confirm before we bake."}
            </Text>
          </VStack>
          <Button
            label="Send order on Messenger"
            variant="primary"
            size="lg"
            icon={<Icon icon={MessengerIcon} size="sm" />}
            href={messengerLink(settings.messenger_username, message)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("messenger_click")}
          />
          {receipt?.payment_method === "gcash" && receipt.id && (
            <>
              <Divider />
              <GcashPayment receipt={receipt} settings={settings} />
            </>
          )}
          {receipt && (
            <VStack gap={3} width="100%">
              <Divider />
              {receipt.cart.map((i) => (
                <HStack key={i.product_id} justify="between">
                  <Text>
                    {i.quantity} × {i.name}
                  </Text>
                  <Text hasTabularNumbers>{peso(i.price * i.quantity)}</Text>
                </HStack>
              ))}
              {Number(receipt.discountOff) > 0 && (
                <HStack justify="between">
                  <Text color="secondary">Discount ({receipt.discountCode})</Text>
                  <Text hasTabularNumbers>−{peso(receipt.discountOff)}</Text>
                </HStack>
              )}
              <HStack justify="between">
                <Text color="secondary">Delivery</Text>
                <Text hasTabularNumbers>{receipt.deliveryFee ? peso(receipt.deliveryFee) : "Free"}</Text>
              </HStack>
              <HStack justify="between">
                <Text weight="semibold">Total</Text>
                <Text weight="semibold" hasTabularNumbers>
                  {peso(receipt.total)}
                </Text>
              </HStack>
              <Divider />
              <Text color="secondary">
                Delivering to {receipt.customer.name}, {receipt.customer.address}, {receipt.customer.town}
                {receipt.customer.delivery_date ? ` on ${longDate(receipt.customer.delivery_date)}` : ""}. Payment:{" "}
                {PAYMENT_METHODS.find((m) => m.value === receipt.payment_method)?.label}.
              </Text>
            </VStack>
          )}
          {receipt?.id && (
            <VStack gap={1} align="center">
              <Button label="Track or cancel your order" href={`/orders/${receipt.id}`} />
              <Text type="supporting" color="secondary" justify="center">
                Free cancellation until {settings.cancel_days_before ?? 2} days before delivery. The link is
                also in your Messenger order.
              </Text>
            </VStack>
          )}
          <Button label="Keep shopping" variant="ghost" href="/shop" />
        </VStack>
      </Card>
    </section>
  );
}
