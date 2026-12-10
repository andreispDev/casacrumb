/**
 * Delivery zones, measured from the kitchen in Lipa City. Batangas only.
 * Stored in settings as `delivery_zones` so the owner can edit fees and move
 * towns between zones; these are the defaults.
 *
 * free_rule: "free"     → delivery is free once the subtotal reaches free_delivery_min
 *            "discount" → instead of free, take `discount` off the fee
 */
export const DEFAULT_ZONES = [
  {
    id: "z1",
    name: "Lipa City",
    fee: 60,
    free_rule: "free",
    discount: 0,
    is_active: true,
    towns: ["Lipa City"],
  },
  {
    id: "z2",
    name: "Neighbouring towns",
    fee: 100,
    free_rule: "free",
    discount: 0,
    is_active: true,
    towns: ["Malvar", "Mataasnakahoy", "Balete", "San Jose", "Padre Garcia", "Rosario", "Cuenca", "Ibaan"],
  },
  {
    id: "z3",
    name: "Central and east",
    fee: 150,
    free_rule: "free",
    discount: 0,
    is_active: true,
    towns: [
      "Batangas City",
      "Tanauan City",
      "Santo Tomas",
      "Talisay",
      "Taysan",
      "Bauan",
      "San Pascual",
      "Alitagtag",
      "Laurel",
      "Lobo",
      "San Juan",
      "Mabini",
      "San Luis",
      "Santa Teresita",
      "San Nicolas",
    ],
  },
  {
    id: "z4",
    name: "West coast",
    fee: 200,
    free_rule: "discount",
    discount: 100,
    is_active: true,
    towns: ["Nasugbu", "Lian", "Tuy", "Balayan", "Calaca", "Calatagan", "Lemery", "Taal", "Agoncillo"],
  },
];

export function zonesFrom(settings = {}) {
  const z = settings.delivery_zones;
  return Array.isArray(z) && z.length ? z : DEFAULT_ZONES;
}

export function zoneForTown(town, settings) {
  if (!town) return null;
  return zonesFrom(settings).find((z) => z.is_active !== false && z.towns.includes(town)) || null;
}

/** Every town we deliver to, A to Z, with its zone. */
export function townOptions(settings) {
  return zonesFrom(settings)
    .filter((z) => z.is_active !== false)
    .flatMap((z) => z.towns.map((t) => ({ town: t, zone: z })))
    .sort((a, b) => a.town.localeCompare(b.town));
}

export const lowestFee = (settings) =>
  Math.min(...zonesFrom(settings).filter((z) => z.is_active !== false).map((z) => Number(z.fee)));

/**
 * The delivery charge for a town and subtotal. Returns
 * { fee, base, zone, rule } where rule is "free" | "discount" | null, or
 * { fee: null } when the town isn't served or not chosen yet.
 */
export function deliveryQuote({ town, subtotal, settings }) {
  const zone = zoneForTown(town, settings);
  if (!zone) return { fee: null, base: null, zone: null, rule: null };
  const base = Number(zone.fee);
  const min = Number(settings?.free_delivery_min) || 0;
  if (min > 0 && subtotal >= min) {
    if (zone.free_rule === "discount") {
      const fee = Math.max(0, base - Number(zone.discount || 0));
      return { fee, base, zone, rule: "discount" };
    }
    return { fee: 0, base, zone, rule: "free" };
  }
  return { fee: base, base, zone, rule: null };
}
