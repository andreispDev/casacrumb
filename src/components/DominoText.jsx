import { useEffect, useRef } from "react";

const MAX_STEPS = 23;

/**
 * Text whose words tip up one after another, like dominoes, the first time
 * it comes into view. Screen readers get the sentence whole.
 */
export function DominoText({ children, isLate = false }) {
  const ref = useRef(null);
  const text = String(children ?? "");
  const words = text.split(/\s+/).filter(Boolean);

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
  }, [text]);

  return (
    <span ref={ref} aria-label={text} role="text" className={`cc-domino${isLate ? " cc-domino-late" : ""}`}>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true">
          <span className={`cc-w cc-w-${Math.min(i, MAX_STEPS)}`}>{w}</span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </span>
  );
}
