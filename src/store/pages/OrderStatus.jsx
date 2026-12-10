import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Divider } from "@astryxdesign/core/Divider";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { MessengerIcon } from "../../components/BrandIcons";
import {
  cancelOrder,
  getOrderPublic,
  paymentInfo,
  statusInfo,
} from "../../lib/api/orders";
import { messengerLink } from "../../lib/facebook";
import { peso } from "../../lib/format";
import {
  canCancel,
  cancelDeadline,
  deadlineText,
  longDate,
} from "../../lib/schedule";
import { GcashPayment } from "../components/GcashPayment";
import { useStore } from "../StoreContext";
import { usePageMeta } from "../../lib/usePageMeta";

/** What the customer should know about where their order stands. */
function statusLine(order) {
  if (order.status === "cancelled") {
    if (order.payment_status === "paid")
      return "Cancelled. We'll send your full refund by GCash.";
    if (order.payment_status === "refunded") return "Cancelled and refunded.";
    return order.cancel_reason
      ? `Cancelled: ${order.cancel_reason.toLowerCase()}.`
      : "Cancelled.";
  }
  if (order.payment_method === "gcash" && order.payment_status === "unpaid") {
    return "Waiting for your GCash payment.";
  }
  if (order.payment_status === "submitted")
    return "We're checking your GCash payment.";
  return {
    pending: "Received. We'll confirm it soon.",
    confirmed: "Confirmed. It's on the baking list.",
    baking: "In the oven.",
    out_for_delivery: "On its way to you.",
    completed: "Delivered. Enjoy!",
  }[order.status];
}

/**
 * The customer's own order page, reached from the link on their confirmation
 * and in their Messenger order. Shows the order, pays with GCash, and cancels
 * it free of charge until the deadline.
 */
export default function OrderStatus() {
  usePageMeta({ title: "Your order", noindex: true });
  const { id } = useParams();
  const { settings } = useStore();
  const [order, setOrder] = useState(undefined);
  const [isConfirming, setConfirming] = useState(false);
  const [isCancelling, setCancelling] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getOrderPublic(id)
      .then(setOrder)
      .catch(() => setOrder(null));
  }, [id]);

  if (order === undefined) {
    return (
      <section className="mx-auto w-full max-w-2xl px-4 pt-12">
        <Skeleton height={320} />
      </section>
    );
  }

  if (!order) {
    return (
      <section className="mx-auto max-w-xl px-4 py-24">
        <EmptyState
          headingLevel={1}
          title="We couldn't find that order"
          description="Check the link in your Messenger order, or message us and we'll look it up."
          actions={
            <Button
              label="Message us"
              variant="primary"
              href={messengerLink(settings.messenger_username)}
            />
          }
        />
      </section>
    );
  }

  const deadline = cancelDeadline(order.delivery_date, settings);
  const isCancellable = canCancel(order, settings);
  const paid = order.payment_status === "paid";

  const confirmCancel = async () => {
    setCancelling(true);
    setError("");
    try {
      setOrder(await cancelOrder(order.id));
      setConfirming(false);
    } catch (e) {
      setError(e.message || "We couldn't cancel it. Please message us.");
      setConfirming(false);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-2xl px-4 pt-12">
      <VStack gap={6}>
        <VStack gap={2} align="center">
          <span className="cc-label text-caramel-deep">
            {statusInfo(order.status).label}
          </span>
          <Heading level={1} type="display-2" justify="center">
            Order #{order.order_number}
          </Heading>
          <Text type="large" color="secondary" justify="center">
            {statusLine(order)}
          </Text>
        </VStack>

        <Divider />

        <VStack gap={2}>
          <span className="cc-label">Delivery</span>
          <Text>
            {order.delivery_date
              ? longDate(order.delivery_date)
              : "Date to be arranged"}
            {order.town ? ` to ${order.town}` : ""}
          </Text>
          <Text color="secondary">{order.address}</Text>
        </VStack>

        <VStack gap={2}>
          <span className="cc-label">Your cookies</span>
          {order.items.map((i) => (
            <HStack key={i.product_id} justify="between">
              <Text>
                {i.quantity} × {i.name}
              </Text>
              <Text hasTabularNumbers>{peso(i.price * i.quantity)}</Text>
            </HStack>
          ))}
          {Number(order.discount_amount) > 0 && (
            <HStack justify="between">
              <Text color="secondary">Discount ({order.discount_code})</Text>
              <Text hasTabularNumbers>−{peso(order.discount_amount)}</Text>
            </HStack>
          )}
          <HStack justify="between">
            <Text color="secondary">Delivery</Text>
            <Text hasTabularNumbers>
              {Number(order.delivery_fee) ? peso(order.delivery_fee) : "Free"}
            </Text>
          </HStack>
          <HStack justify="between">
            <Text weight="semibold">Total</Text>
            <Text weight="semibold" hasTabularNumbers>
              {peso(order.total)}
            </Text>
          </HStack>
          <Text type="supporting" color="secondary">
            {order.payment_method === "gcash" ? "GCash" : "Cash on delivery"}:{" "}
            {paymentInfo(order.payment_status).label.toLowerCase()}
          </Text>
        </VStack>

        {order.status !== "cancelled" &&
          order.payment_method === "gcash" &&
          order.payment_status === "unpaid" && (
            <>
              <Divider />
              <GcashPayment receipt={order} settings={settings} />
            </>
          )}

        <Divider />

        {order.status !== "cancelled" && (
          <VStack gap={3} align="start">
            <span className="cc-label">Cancellation</span>
            {isCancellable ? (
              <>
                <Text>
                  Free cancellation until{" "}
                  <strong>{deadlineText(deadline)}</strong>
                  {paid ? ", with a full refund by GCash." : "."}
                </Text>
                <Button
                  label="Cancel order"
                  variant="secondary"
                  onClick={() => setConfirming(true)}
                />
              </>
            ) : (
              <Text color="secondary">
                {deadline
                  ? `Online cancellation closed on ${deadlineText(deadline)}, when we started preparing your cookies.`
                  : "This order can't be cancelled online."}{" "}
                If something's wrong, message us and we'll sort it out.
              </Text>
            )}
            {error && (
              <Text color="error" weight="medium">
                {error}
              </Text>
            )}
          </VStack>
        )}

        <Button
          label="Message us about this order"
          variant="ghost"
          icon={<Icon icon={MessengerIcon} size="sm" />}
          href={messengerLink(
            settings.messenger_username,
            `Hi Casa Crumb! I have a question about order #${order.order_number}.`,
          )}
          target="_blank"
          rel="noopener noreferrer"
        />
      </VStack>

      <AlertDialog
        isOpen={isConfirming}
        onOpenChange={setConfirming}
        title={`Cancel order #${order.order_number}?`}
        description={
          paid
            ? `We'll send ${peso(order.total)} back to your GCash, and your bake slot goes to someone else.`
            : "Your bake slot goes to someone else. You can always place a new order."
        }
        actionLabel="Cancel order"
        cancelLabel="Keep order"
        onAction={confirmCancel}
        isActionLoading={isCancelling}
      />
    </section>
  );
}
