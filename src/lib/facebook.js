import { peso } from "./format";

/** Username or page id from a setting that may be a full URL. */
export function messengerHandle(value = "") {
  return String(value)
    .trim()
    .replace(
      /^https?:\/\/(www\.)?(m\.me|facebook\.com|fb\.com|messenger\.com\/t)\//i,
      "",
    )
    .replace(/[/?#].*$/, "");
}

/**
 * Link that opens a Messenger conversation with the page.
 * The optional text is prefilled in the Messenger app (mobile and messenger.com).
 */
export function messengerLink(username, text) {
  const handle = messengerHandle(username);
  const base = `https://m.me/${encodeURIComponent(handle)}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/** A readable order summary to paste into Messenger. */
export function orderMessage({
  cart,
  subtotal,
  deliveryFee,
  total,
  orderNumber,
  customer,
  town,
  trackUrl,
  discountCode,
  discountOff,
}) {
  const lines = [
    orderNumber
      ? `Hi Casa Crumb! I just placed order #${orderNumber}:`
      : "Hi Casa Crumb! I'd like to order:",
    ...cart.map(
      (i) => `• ${i.quantity} × ${i.name} — ${peso(i.price * i.quantity)}`,
    ),
    `Subtotal: ${peso(subtotal)}`,
    ...(discountOff
      ? [`Discount (${discountCode}): -${peso(discountOff)}`]
      : []),
    deliveryFee == null
      ? "Delivery: depends on my town"
      : `Delivery${town ? ` to ${town}` : ""}: ${deliveryFee ? peso(deliveryFee) : "Free"}`,
    `Total: ${peso(total)}`,
  ];
  if (customer) {
    lines.push(
      "",
      `Name: ${customer.name}`,
      `Phone: ${customer.phone}`,
      `Address: ${customer.address}`,
    );
    if (customer.notes) lines.push(`Notes: ${customer.notes}`);
  }
  if (trackUrl) lines.push("", `My order: ${trackUrl}`);
  return lines.join("\n");
}
