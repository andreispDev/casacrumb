import { useState } from "react";
import { Star } from "lucide-react";

const SIZES = { sm: "size-4", md: "size-5", lg: "size-7" };
const RATING_WORDS = ["", "Not for me", "Could be better", "Good", "Really good", "Loved it"];

/** Read-only stars. Half stars round to the nearest whole. */
export function Stars({ value, size = "md" }) {
  const full = Math.round(Number(value) || 0);
  return (
    <span className="inline-flex items-center gap-0.5 text-caramel" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden="true"
          className={`${SIZES[size]} ${n <= full ? "fill-current" : "fill-transparent opacity-35"}`}
          strokeWidth={1.75}
        />
      ))}
    </span>
  );
}

/** Pick 1 to 5 stars: hover previews, a click pops the star, arrows move it. */
export function StarPicker({ value, onChange }) {
  const [hover, setHover] = useState(0);
  const [popped, setPopped] = useState(0);
  const shown = hover || value;

  const pick = (n) => {
    onChange(n);
    setPopped(n);
  };
  const onKeyDown = (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      pick(Math.min(5, (value || 0) + 1));
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      pick(Math.max(1, (value || 1) - 1));
    }
  };

  return (
    <span className="flex flex-wrap items-center gap-3">
      <span
        role="radiogroup"
        aria-label="Your rating"
        className="inline-flex items-center"
        onMouseLeave={() => setHover(0)}
        onKeyDown={onKeyDown}
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} ${n === 1 ? "star" : "stars"}, ${RATING_WORDS[n]}`}
            tabIndex={value ? (value === n ? 0 : -1) : n === 1 ? 0 : -1}
            onMouseEnter={() => setHover(n)}
            onClick={() => pick(n)}
            className="flex size-11 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-caramel transition-transform hover:scale-115 active:scale-90"
          >
            <Star
              aria-hidden="true"
              strokeWidth={1.75}
              className={`size-8 transition-colors ${n <= shown ? "fill-current" : "fill-transparent opacity-40"} ${
                popped === n ? "cc-star-pop" : ""
              }`}
              onAnimationEnd={() => setPopped(0)}
            />
          </button>
        ))}
      </span>
      <span className="cc-label text-caramel-deep" aria-live="polite">
        {RATING_WORDS[shown]}
      </span>
    </span>
  );
}
