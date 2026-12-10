import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CONSENT_EVENT, getConsent, setConsent } from "../../lib/consent";
import { track } from "../../lib/api/analytics";

const btn =
  "min-h-11 cursor-pointer rounded-full px-5 text-sm font-semibold transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream";

/** A slim bar on the first visit: statistics are only counted after Accept. */
export function CookieBanner() {
  const [isOpen, setOpen] = useState(() => getConsent() === null);

  useEffect(() => {
    const open = () => setOpen(true);
    window.addEventListener(CONSENT_EVENT, open);
    return () => window.removeEventListener(CONSENT_EVENT, open);
  }, []);

  if (!isOpen) return null;

  const choose = (choice) => {
    setConsent(choice);
    setOpen(false);
    if (choice === "accepted") track("page_view");
  };

  return (
    <section
      aria-label="Visit statistics"
      className="cc-enter fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-3xl flex-wrap items-center gap-x-5 gap-y-3 rounded-3xl bg-cocoa px-5 py-4 text-cream shadow-xl"
    >
      <p className="m-0 min-w-0 flex-1 basis-64 text-sm leading-relaxed text-cream">
        May we count your visit? It helps us see which cookies people look at.
        No ads, and nothing that follows you to other sites.{" "}
        <Link
          to="/privacy#statistics"
          className="text-cream underline underline-offset-4"
        >
          Privacy
        </Link>
      </p>
      <span className="flex shrink-0 gap-2">
        <button
          type="button"
          className={`${btn} border border-cream/60 bg-transparent text-cream hover:bg-cream/10`}
          onClick={() => choose("declined")}
        >
          Decline
        </button>
        <button
          type="button"
          className={`${btn} border-0 bg-cream text-cocoa hover:bg-surface`}
          onClick={() => choose("accepted")}
        >
          Accept
        </button>
      </span>
    </section>
  );
}
