import { useEffect, useRef } from "react";

const MAX_STEPS = 23;

/** Splits text into words, noting which sit inside *stars*. */
function parseWords(raw) {
  const out = [];
  let inMark = false;
  for (const token of raw.split(/\s+/).filter(Boolean)) {
    const starts = token.startsWith("*");
    const ends = token.endsWith("*") && token.length > 1;
    const marked = inMark || starts;
    inMark = marked && !ends;
    out.push({ word: token.replace(/\*/g, ""), marked, joins: marked && inMark });
  }
  return out;
}

/**
 * Text whose words tip up one after another, like dominoes, the first time
 * it comes into view. Wrap words in *stars* to sweep a marker under them:
 *   <DominoText>Cookies baked the *day before* they reach you</DominoText>
 * Screen readers get the sentence whole, without the stars.
 */
export function DominoText({ children, isLate = false, isOnDark = false }) {
  const ref = useRef(null);
  const raw = String(children ?? "");
  const text = raw.replace(/\*/g, "");

  const words = parseWords(raw);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      el.classList.add("is-in");
      return undefined;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting || e.boundingClientRect.top < 0) {
          el.classList.add("is-in");
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [raw]);

  const classes = ["cc-domino", isLate && "cc-domino-late", isOnDark && "cc-mark-dark"].filter(Boolean).join(" ");
  return (
    <span ref={ref} aria-label={text} role="text" className={classes}>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true">
          <span
            className={`cc-w cc-w-${Math.min(i, MAX_STEPS)}${w.marked ? " cc-mark" : ""}${w.joins ? " cc-mark-join" : ""}`}
          >
            {w.word}
          </span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </span>
  );
}
