import { useStore } from "../StoreContext";
import { bakeDayFor, earliestDelivery, weekdayName } from "../../lib/schedule";

/**
 * The brand's one signature: a cocoa stamp naming the next real bake day.
 * Pass `deliveryDate` to stamp a specific order; otherwise it shows the bake
 * day for the earliest delivery a new order can get.
 */
export function BakeSeal({ deliveryDate, size = "md", className = "" }) {
  const { settings } = useStore();
  const bake = bakeDayFor(deliveryDate || earliestDelivery(settings));
  const dims =
    size === "lg"
      ? "size-28 text-lg"
      : size === "sm"
        ? "size-16 text-xs"
        : "size-22 text-sm";
  return (
    <span
      className={`cc-seal flex shrink-0 -rotate-6 flex-col items-center justify-center rounded-full bg-cocoa text-center text-cream ${dims} ${className}`}
      aria-label={`Baked fresh on ${weekdayName(bake)}`}
    >
      <span aria-hidden="true">{deliveryDate ? "Baked" : "Next bake"}</span>
      <span aria-hidden="true">{weekdayName(bake)}</span>
    </span>
  );
}
