import { supabase, isDemoMode, unwrap, localTable } from "../db";
import { getProduct } from "./products";
import { canCancel, dateProblem } from "../schedule";
import { countUseLocal, priceLocal } from "./discounts";
import { getSettings } from "./settings";
import { notifyLocal } from "./notifications";
import { peso } from "../format";
import { deliveryQuote } from "../zones";

const local = localTable("orders", []);

export const ORDER_STATUSES = [
  { value: "pending", label: "Pending", variant: "warning" },
  { value: "confirmed", label: "Confirmed", variant: "info" },
  { value: "baking", label: "Baking", variant: "orange" },
  { value: "out_for_delivery", label: "Out for delivery", variant: "purple" },
  { value: "completed", label: "Completed", variant: "success" },
  { value: "cancelled", label: "Cancelled", variant: "neutral" },
];

export const PAYMENT_METHODS = [
  { value: "gcash", label: "GCash" },
  { value: "cod", label: "Cash on delivery" },
];

export const PAYMENT_STATUSES = [
  { value: "unpaid", label: "Unpaid", variant: "warning" },
  { value: "submitted", label: "Reference sent", variant: "info" },
  { value: "paid", label: "Paid", variant: "success" },
  { value: "refunded", label: "Refunded", variant: "neutral" },
];

export const paymentInfo = (value) =>
  PAYMENT_STATUSES.find((s) => s.value === value) || PAYMENT_STATUSES[0];

export const DEFAULT_COD_MAX = 2000;
export const DEFAULT_PAY_HOURS = 12;

/** Why a payment method can't be used for this total, or null. */
export function paymentProblem(method, total, settings = {}) {
  if (!PAYMENT_METHODS.some((m) => m.value === method)) return "Choose GCash or cash on delivery.";
  const codMax = Number(settings.cod_max ?? DEFAULT_COD_MAX);
  if (method === "cod" && codMax > 0 && total > codMax) {
    return `Cash on delivery is for orders up to ${peso(codMax)}. Please pay with GCash.`;
  }
  return null;
}

/** GCash references are 13 digits; allow spaces the app shows between groups. */
export const cleanGcashRef = (ref) => String(ref || "").replace(/\D/g, "");
export const isGcashRef = (ref) => /^\d{13}$/.test(cleanGcashRef(ref));

/** Cancel GCash orders still unpaid past their pay-by time (demo mode). */
function expireUnpaid() {
  const now = new Date().toISOString();
  for (const o of local.all()) {
    if (
      o.payment_method === "gcash" &&
      o.status === "pending" &&
      o.payment_status === "unpaid" &&
      o.pay_by &&
      o.pay_by < now
    ) {
      local.update(o.id, { status: "cancelled", cancel_reason: "GCash payment not received in time" });
    }
  }
}

export const statusInfo = (value) =>
  ORDER_STATUSES.find((s) => s.value === value) || ORDER_STATUSES[0];

/**
 * Place an order. With Supabase the place_order() function prices the lines
 * and reserves stock; demo mode mirrors that logic locally.
 * Returns { id, order_number, total }.
 */
export async function placeOrder({ customer, items, payment_method = "cod", discount_code = "" }) {
  const lines = items.map((i) => ({ product_id: i.product_id, quantity: i.quantity }));

  if (!isDemoMode) {
    const rows = unwrap(
      await supabase.rpc("place_order", { customer, items: lines, payment_method, discount_code }),
    );
    const row = Array.isArray(rows) ? rows[0] : rows;
    return { id: row.order_id, order_number: row.order_no, total: Number(row.order_total) };
  }

  const settings = await getSettings();
  const priced = [];
  for (const line of lines) {
    const p = await getProduct(line.product_id);
    if (!p || !p.is_active) throw new Error("A cookie in your bag is no longer available");
    priced.push({
      product_id: p.id,
      name: p.name,
      price: Number(p.price),
      quantity: line.quantity,
      image_url: p.image_url,
    });
  }
  const cookies = priced.reduce((n, i) => n + i.quantity, 0);
  const minCookies = Number(settings.min_order_cookies ?? 6);
  if (cookies < minCookies) throw new Error(`Orders start at ${minCookies} cookies`);
  const problem = dateProblem(customer.delivery_date, cookies, settings, await bookedCookies());
  if (problem) throw new Error(problem);
  const subtotal = priced.reduce((n, i) => n + i.price * i.quantity, 0);
  expireUnpaid();
  const quote = deliveryQuote({ town: customer.town, subtotal, settings });
  if (!quote.zone) throw new Error("Choose a town in Batangas for delivery");
  const delivery_fee = quote.fee;
  const discount = priceLocal(discount_code, subtotal);
  const total = subtotal - discount.amount + delivery_fee;
  const payIssue = paymentProblem(payment_method, total, settings);
  if (payIssue) throw new Error(payIssue);
  const hours = Number(settings.gcash_pay_hours ?? DEFAULT_PAY_HOURS);
  const order_number = 1001 + local.all().length;
  const order = local.insert({
    order_number,
    customer_name: customer.name,
    customer_phone: customer.phone,
    customer_email: customer.email || "",
    address: customer.address,
    town: customer.town,
    delivery_zone: quote.zone.name,
    notes: customer.notes || "",
    delivery_date: customer.delivery_date || null,
    items: priced,
    subtotal,
    delivery_fee,
    discount_code: discount.code,
    discount_amount: discount.amount,
    total,
    payment_method,
    payment_status: "unpaid",
    payment_ref: "",
    pay_by:
      payment_method === "gcash" ? new Date(Date.now() + hours * 3600 * 1000).toISOString() : null,
    paid_at: null,
    status: "pending",
  });
  countUseLocal(discount.id);
  notifyLocal({
    type: "order",
    title: `New order #${order_number}`,
    body: `${customer.name} · ${peso(order.total)}`,
    link: "/admin/orders",
  });
  return { id: order.id, order_number, total: order.total, pay_by: order.pay_by };
}

/**
 * The customer sends their GCash reference number. The order id (a random
 * UUID only the customer has) is what lets them update it.
 */
export async function submitGcashRef(orderId, ref) {
  const clean = cleanGcashRef(ref);
  if (!isGcashRef(clean)) throw new Error("Enter the 13-digit reference number from your GCash receipt.");
  if (!isDemoMode) {
    unwrap(await supabase.rpc("submit_gcash_ref", { p_order_id: orderId, p_ref: clean }));
    return true;
  }
  expireUnpaid();
  const order = local.all().find((o) => o.id === orderId);
  if (!order) throw new Error("We couldn't find that order.");
  if (order.status === "cancelled") throw new Error("This order was cancelled. Message us and we'll help.");
  local.update(orderId, { payment_ref: clean, payment_status: "submitted" });
  notifyLocal({
    type: "order",
    title: `GCash reference for #${order.order_number}`,
    body: `${order.customer_name} sent ${clean}`,
    link: "/admin/orders",
  });
  return true;
}

/** Fields a customer may see about their own order, looked up by its id. */
const PUBLIC_FIELDS = [
  "id",
  "order_number",
  "customer_name",
  "address",
  "town",
  "delivery_date",
  "items",
  "subtotal",
  "delivery_fee",
  "discount_code",
  "discount_amount",
  "total",
  "payment_method",
  "payment_status",
  "payment_ref",
  "pay_by",
  "status",
  "cancel_reason",
  "created_at",
];

export async function getOrderPublic(id) {
  if (!isDemoMode) {
    const row = unwrap(await supabase.rpc("get_order_public", { p_order_id: id }));
    return row || null;
  }
  expireUnpaid();
  const o = local.all().find((r) => r.id === id);
  return o ? Object.fromEntries(PUBLIC_FIELDS.map((k) => [k, o[k]])) : null;
}

/** The customer cancels their order before the deadline. */
export async function cancelOrder(id) {
  if (!isDemoMode) {
    unwrap(await supabase.rpc("cancel_order", { p_order_id: id }));
    return getOrderPublic(id);
  }
  const settings = await getSettings();
  const o = local.all().find((r) => r.id === id);
  if (!o) throw new Error("We couldn't find that order.");
  if (!canCancel(o, settings)) {
    throw new Error("This order can no longer be cancelled online. Message us and we'll help.");
  }
  local.update(id, {
    status: "cancelled",
    cancel_reason: "Cancelled by the customer",
    cancelled_at: new Date().toISOString(),
  });
  notifyLocal({
    type: "order",
    title: `Order #${o.order_number} cancelled`,
    body:
      o.payment_status === "paid"
        ? `${o.customer_name} cancelled. Refund ${peso(o.total)} by GCash.`
        : `${o.customer_name} cancelled before paying.`,
    link: "/admin/orders",
  });
  return getOrderPublic(id);
}

/**
 * Admin: a free replacement for a damaged order (replace-only policy). Copies
 * the cookies and address, costs nothing, and is ready to bake.
 */
export async function createReplacement(order, { delivery_date, note = "" }) {
  if (!delivery_date) throw new Error("Choose a delivery day for the replacement.");
  const row = {
    customer_name: order.customer_name,
    customer_phone: order.customer_phone,
    customer_email: order.customer_email || "",
    address: order.address,
    town: order.town || "",
    delivery_zone: order.delivery_zone || "",
    notes: [`Replacement for #${order.order_number}`, note.trim()].filter(Boolean).join(". "),
    delivery_date,
    items: order.items,
    subtotal: 0,
    delivery_fee: 0,
    total: 0,
    payment_method: order.payment_method === "gcash" ? "gcash" : "cod",
    payment_status: "paid",
    status: "confirmed",
    replaces_order: order.order_number,
  };
  if (isDemoMode) {
    const order_number = 1001 + local.all().length;
    return local.insert({ ...row, order_number, payment_ref: "", pay_by: null, paid_at: null });
  }
  return unwrap(await supabase.from("orders").insert(row).select().single());
}

/** A paid order that was cancelled and still needs its money sent back. */
export const needsRefund = (o) => o.status === "cancelled" && o.payment_status === "paid";

/** Admin: record that the money arrived (or was refunded). */
export async function setPaymentStatus(id, payment_status) {
  const patch = {
    payment_status,
    paid_at: payment_status === "paid" ? new Date().toISOString() : null,
  };
  if (isDemoMode) return local.update(id, { ...patch, updated_at: new Date().toISOString() });
  return unwrap(await supabase.from("orders").update(patch).eq("id", id).select().single());
}

/** Cookies already booked per delivery day: { "YYYY-MM-DD": n }. Cancelled orders don't count. */
export async function bookedCookies() {
  if (isDemoMode) expireUnpaid();
  if (!isDemoMode) {
    const rows = unwrap(await supabase.rpc("booked_cookies"));
    return Object.fromEntries((rows || []).map((r) => [r.delivery_date, Number(r.cookies)]));
  }
  const out = {};
  for (const o of local.all()) {
    if (o.status === "cancelled" || !o.delivery_date) continue;
    const n = (o.items || []).reduce((s, i) => s + Number(i.quantity), 0);
    out[o.delivery_date] = (out[o.delivery_date] || 0) + n;
  }
  return out;
}

export async function listOrders({ status, since } = {}) {
  if (!isDemoMode) await supabase.rpc("cancel_expired_gcash");
  if (isDemoMode) {
    expireUnpaid();
    return local
      .all()
      .filter((o) => (!status || o.status === status) && (!since || o.created_at >= since))
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
  let q = supabase.from("orders").select("*").order("created_at", { ascending: false });
  if (status) q = q.eq("status", status);
  if (since) q = q.gte("created_at", since);
  return unwrap(await q);
}

export async function countOrders(status) {
  if (isDemoMode) return local.all().filter((o) => !status || o.status === status).length;
  let q = supabase.from("orders").select("id", { count: "exact", head: true });
  if (status) q = q.eq("status", status);
  const { count, error } = await q;
  if (error) throw error;
  return count || 0;
}

export async function updateOrderStatus(id, status) {
  if (isDemoMode) return local.update(id, { status, updated_at: new Date().toISOString() });
  return unwrap(
    await supabase.from("orders").update({ status }).eq("id", id).select().single(),
  );
}
