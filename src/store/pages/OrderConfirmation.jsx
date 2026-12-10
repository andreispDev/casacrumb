import { useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { TextInput } from "@astryxdesign/core/TextInput";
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
import { PAYMENT_METHODS, isGcashRef, submitGcashRef } from "../../lib/api/orders";
import { dateTime, peso } from "../../lib/format";
import { longDate } from "../../lib/schedule";
import { useStore } from "../StoreContext";
import { track } from "../../lib/api/analytics";

function readReceipt(state, number) {
  if (state) return state;
  try {
    const saved = JSON.parse(sessionStorage.getItem("casacrumb:last-order") || "null");
    return saved && String(saved.order_number) === number ? saved : null;
  } catch {
    return null;
  }
}

/** GCash: amount, where to send it, the deadline, and the reference box. */
function GcashPayment({ receipt, settings }) {
  const saved = (() => {
    try {
      return sessionStorage.getItem(`casacrumb:gcash-ref:${receipt.id}`) || "";
    } catch {
      return "";
    }
  })();
  const [ref, setRef] = useState("");
  const [sentRef, setSentRef] = useState(saved);
  const [error, setError] = useState("");
  const [isSending, setSending] = useState(false);

  const send = async (e) => {
    e.preventDefault();
    if (!isGcashRef(ref)) {
      setError("Enter the 13-digit reference number from your GCash receipt.");
      return;
    }
    setSending(true);
    setError("");
    try {
      await submitGcashRef(receipt.id, ref);
      const clean = ref.replace(/\D/g, "");
      try {
        sessionStorage.setItem(`casacrumb:gcash-ref:${receipt.id}`, clean);
      } catch {
        /* ignore */
      }
      setSentRef(clean);
    } catch (err) {
      setError(err.message || "We couldn't save that. Please try again.");
    } finally {
      setSending(false);
    }
  };

  if (sentRef) {
    return (
      <VStack gap={2} align="center">
        <span className="cc-label text-caramel-deep">Reference received</span>
        <Text justify="center">
          Thanks! We'll check {sentRef} in GCash and confirm your order shortly.
        </Text>
      </VStack>
    );
  }

  return (
    <VStack gap={4} width="100%">
      <VStack gap={1} align="center">
        <span className="cc-label text-caramel-deep">Pay with GCash</span>
        <span className="cc-serif text-4xl tabular-nums">{peso(receipt.total)}</span>
      </VStack>
      {settings.gcash_number ? (
        <VStack gap={1} align="center">
          <Text justify="center">
            Send to <strong>{settings.gcash_number}</strong>
            {settings.gcash_name ? ` (${settings.gcash_name})` : ""}
          </Text>
        </VStack>
      ) : (
        <Text justify="center" color="secondary">
          We'll message you our GCash number in a few minutes.
        </Text>
      )}
      {receipt.pay_by && (
        <Text type="supporting" color="secondary" justify="center">
          Please pay by {dateTime(receipt.pay_by)}. Unpaid orders are cancelled after that so the
          bake slot can go to someone else.
        </Text>
      )}
      <form onSubmit={send} noValidate>
        <VStack gap={3}>
          <TextInput
            label="GCash reference number"
            description="13 digits, on your GCash receipt after you pay."
            inputMode="numeric"
            placeholder="1234 567 890123"
            value={ref}
            onChange={setRef}
            width="100%"
            status={error ? { type: "error", message: error } : undefined}
          />
          <Button type="submit" label="Send reference" variant="primary" width="100%" isLoading={isSending} />
        </VStack>
      </form>
    </VStack>
  );
}

export default function OrderConfirmation() {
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
          <Button label="Keep shopping" variant="ghost" href="/shop" />
        </VStack>
      </Card>
    </section>
  );
}
