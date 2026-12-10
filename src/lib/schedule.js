/**
 * Bake-to-order calendar helpers. Dates travel as local "YYYY-MM-DD" strings
 * so a delivery day never shifts with the visitor's time zone.
 */

export const DEFAULT_LEAD_DAYS = 2;

export function toIso(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function fromIso(iso) {
  const [y, m, d] = String(iso).split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(iso, n) {
  const d = fromIso(iso);
  d.setDate(d.getDate() + n);
  return toIso(d);
}

export const todayIso = (now = new Date()) => toIso(now);

/** The first day a new order can be delivered. */
export function earliestDelivery(settings = {}, now = new Date()) {
  const lead = Number(settings.lead_days ?? DEFAULT_LEAD_DAYS);
  return addDays(todayIso(now), lead);
}

/** We bake the day before delivery. */
export const bakeDayFor = (deliveryIso) => addDays(deliveryIso, -1);

export const weekdayName = (iso) =>
  fromIso(iso).toLocaleDateString("en-PH", { weekday: "long" });

export const longDate = (iso) =>
  fromIso(iso).toLocaleDateString("en-PH", { weekday: "long", day: "numeric", month: "long" });

// ── Capacity ────────────────────────────────────────────────────────────────
// settings.daily_capacity      cookies we can bake for one delivery day
// settings.capacity_overrides  { "YYYY-MM-DD": n } for busier or quieter days
// settings.blocked_dates       ["YYYY-MM-DD", …] days we don't deliver
// settings.booking_window_days how far ahead customers can book

export const DEFAULT_CAPACITY = 150;
export const ALMOST_FULL_AT = 0.8;

export function capacityFor(iso, settings = {}) {
  const override = settings.capacity_overrides?.[iso];
  if (override != null && override !== "") return Number(override);
  return Number(settings.daily_capacity ?? DEFAULT_CAPACITY);
}

export const isBlocked = (iso, settings = {}) => (settings.blocked_dates || []).includes(iso);

/**
 * The bookable delivery days with how full each one is.
 * `booked` is { "YYYY-MM-DD": cookies already ordered }.
 * Each day: { date, capacity, booked, left, state } where state is
 * "open" | "almost_full" | "full" | "closed".
 */
export function deliveryDays(settings = {}, booked = {}, now = new Date()) {
  const first = earliestDelivery(settings, now);
  const count = Number(settings.booking_window_days ?? 14);
  return Array.from({ length: count }, (_, i) => {
    const date = addDays(first, i);
    const capacity = capacityFor(date, settings);
    const taken = Number(booked[date] || 0);
    const left = Math.max(0, capacity - taken);
    let state = "open";
    if (isBlocked(date, settings) || capacity <= 0) state = "closed";
    else if (left <= 0) state = "full";
    else if (taken >= capacity * ALMOST_FULL_AT) state = "almost_full";
    return { date, capacity, booked: taken, left, state };
  });
}

/** Why a day can't take `qty` more cookies, or null when it can. */
export function dateProblem(iso, qty, settings = {}, booked = {}, now = new Date()) {
  if (!iso) return "Choose a delivery day.";
  if (iso < earliestDelivery(settings, now)) {
    return `We need ${settings.lead_days ?? DEFAULT_LEAD_DAYS} days to bake. Choose ${longDate(earliestDelivery(settings, now))} or later.`;
  }
  if (isBlocked(iso, settings)) return "We're not baking for that day. Please choose another.";
  const left = capacityFor(iso, settings) - Number(booked[iso] || 0);
  if (left < qty) {
    return left > 0
      ? `Only ${left} more cookies fit on ${longDate(iso)}. Choose another day or fewer cookies.`
      : `${longDate(iso)} is fully booked. Please choose another day.`;
  }
  return null;
}

// ── Cancellation ────────────────────────────────────────────────────────────
// Free cancellation with a full refund until the end of the day two days
// before delivery (settings.cancel_days_before, default 2). After that the
// cookies are already being prepared.

export const DEFAULT_CANCEL_DAYS = 2;

/** The last moment a customer can cancel, as a local Date (11:59:59 PM). */
export function cancelDeadline(deliveryIso, settings = {}) {
  if (!deliveryIso) return null;
  const days = Number(settings.cancel_days_before ?? DEFAULT_CANCEL_DAYS);
  const d = fromIso(addDays(deliveryIso, -days));
  d.setHours(23, 59, 59, 999);
  return d;
}

export const CANCELLABLE_STATUSES = ["pending", "confirmed"];

export function canCancel(order, settings = {}, now = new Date()) {
  if (!order || !CANCELLABLE_STATUSES.includes(order.status)) return false;
  const deadline = cancelDeadline(order.delivery_date, settings);
  return Boolean(deadline) && now <= deadline;
}

export const deadlineText = (date) =>
  date.toLocaleString("en-PH", {
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
