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
