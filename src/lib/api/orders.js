import { supabase, isDemoMode, unwrap, localTable } from "../db";
import { getProduct } from "./products";
import { dateProblem } from "../schedule";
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
  { value: "cod", label: "Cash on delivery" },
  { value: "gcash", label: "GCash" },
  { value: "bank_transfer", label: "Bank transfer" },
];

export const statusInfo = (value) =>
  ORDER_STATUSES.find((s) => s.value === value) || ORDER_STATUSES[0];

/**
 * Place an order. With Supabase the place_order() function prices the lines
 * and reserves stock; demo mode mirrors that logic locally.
 * Returns { id, order_number, total }.
 */
export async function placeOrder({ customer, items, payment_method = "cod" }) {
  const lines = items.map((i) => ({ product_id: i.product_id, quantity: i.quantity }));

  if (!isDemoMode) {
    const rows = unwrap(
      await supabase.rpc("place_order", { customer, items: lines, payment_method }),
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
  const quote = deliveryQuote({ town: customer.town, subtotal, settings });
  if (!quote.zone) throw new Error("Choose a town in Batangas for delivery");
  const delivery_fee = quote.fee;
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
    total: subtotal + delivery_fee,
    payment_method,
    status: "pending",
  });
  notifyLocal({
    type: "order",
    title: `New order #${order_number}`,
    body: `${customer.name} · ${peso(order.total)}`,
    link: "/admin/orders",
  });
  return { id: order.id, order_number, total: order.total };
}

/** Cookies already booked per delivery day: { "YYYY-MM-DD": n }. Cancelled orders don't count. */
export async function bookedCookies() {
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
  if (isDemoMode) {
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
