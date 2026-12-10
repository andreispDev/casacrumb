import { useLocation } from "react-router-dom";
import { messengerLink } from "../../lib/facebook";
import { useStore } from "../StoreContext";
import { track } from "../../lib/api/analytics";

const BUBBLE =
  "M12 0C5.24 0 0 4.95 0 11.64c0 3.5 1.43 6.52 3.77 8.61.2.17.31.42.32.68l.06 2.13a.96.96 0 0 0 1.35.85l2.38-1.05a.96.96 0 0 1 .64-.05c1.09.3 2.26.46 3.48.46 6.76 0 12-4.95 12-11.64S18.76 0 12 0";
const BOLT =
  "m19.2 8.95-3.52 5.59a1.8 1.8 0 0 1-2.6.48l-2.8-2.1a.72.72 0 0 0-.87 0l-3.78 2.87c-.5.38-1.17-.22-.83-.76l3.52-5.59a1.8 1.8 0 0 1 2.6-.48l2.8 2.1c.26.2.61.2.87 0l3.78-2.87c.5-.38 1.17.22.83.76";

/** The Messenger logo in its own colours. */
function MessengerLogo() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-8">
      <defs>
        <radialGradient id="cc-messenger" cx="0.19" cy="0.99" r="1.08">
          <stop offset="0" stopColor="#0099FF" />
          <stop offset="0.6" stopColor="#A033FF" />
          <stop offset="0.9" stopColor="#FF5280" />
          <stop offset="1" stopColor="#FF7061" />
        </radialGradient>
      </defs>
      <path d={BUBBLE} fill="url(#cc-messenger)" />
      <path d={BOLT} fill="#FFFFFF" />
    </svg>
  );
}

/** Floating Messenger logo that opens a chat with the page. */
export function MessengerButton() {
  const { settings } = useStore();
  const { pathname } = useLocation();
  if (!settings.messenger_username) return null;
  // On phones the product page has its own sticky buy bar at the bottom.
  const hideOnPhone = pathname.startsWith("/product/") || pathname === "/checkout";
  return (
    <a
      href={messengerLink(settings.messenger_username, "Hi Casa Crumb! I have a question.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Message us on Messenger"
      title="Message us on Messenger"
      onClick={() => track("messenger_click")}
      className={`fixed bottom-5 right-5 z-30 flex size-14 items-center justify-center rounded-full bg-surface shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl active:scale-95 ${
        hideOnPhone ? "hidden md:flex" : ""
      }`}
    >
      <MessengerLogo />
    </a>
  );
}
