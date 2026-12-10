import { useEffect, useRef, useState } from "react";

/**
 * Two quiet bot checks for public forms: a field people never see (bots fill
 * every field) and a minimum time on the form (bots submit instantly).
 *   const guard = useSpamGuard();  <SpamTrap guard={guard} />  if (guard.isBot()) …
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useSpamGuard(minMs = 2500) {
  const startedAt = useRef(0);
  const [trap, setTrap] = useState("");
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  return {
    trap,
    setTrap,
    isBot: () => trap.trim() !== "" || Date.now() - startedAt.current < minMs,
  };
}

export function SpamTrap({ guard }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute size-px overflow-hidden opacity-0"
    >
      <label>
        Leave this empty
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={guard.trap}
          onChange={(e) => guard.setTrap(e.target.value)}
        />
      </label>
    </span>
  );
}
