import { supabase, isDemoMode, unwrap, localTable, uid } from "../db";
import { getConsent } from "../consent";

const local = localTable("analytics_events", []);
const SESSION_KEY = "casacrumb:sid";

function sessionId() {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = uid();
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return "anonymous";
  }
}

function device() {
  const w = window.innerWidth;
  return w < 640 ? "mobile" : w < 1024 ? "tablet" : "desktop";
}

function externalReferrer() {
  try {
    const ref = document.referrer ? new URL(document.referrer) : null;
    return ref && ref.host !== location.host ? ref.host.slice(0, 300) : "";
  } catch {
    return "";
  }
}

/** Record a storefront event. Never throws: analytics must not break the shop. */
export function track(event, { product_id = null, value = null, path } = {}) {
  // Only count visitors who said yes to statistics.
  if (getConsent() !== "accepted") return;
  const row = {
    event,
    path: (path ?? location.pathname).slice(0, 300),
    product_id: product_id ? String(product_id) : null,
    value,
    session_id: sessionId(),
    device: device(),
    referrer: externalReferrer(),
  };
  if (isDemoMode) {
    local.insert(row);
    return;
  }
  supabase
    .from("analytics_events")
    .insert(row)
    .then(({ error }) => error && console.warn("analytics:", error.message));
}

export async function listEvents(sinceIso) {
  if (isDemoMode) return local.all().filter((e) => e.created_at >= sinceIso);
  const rows = [];
  // Page through so long ranges are not cut at the API row limit.
  for (let from = 0; ; from += 1000) {
    const page = unwrap(
      await supabase
        .from("analytics_events")
        .select("event, path, product_id, value, session_id, device, referrer, created_at")
        .gte("created_at", sinceIso)
        .order("created_at", { ascending: true })
        .range(from, from + 999),
    );
    rows.push(...page);
    if (page.length < 1000) break;
  }
  return rows;
}

/** Demo mode only: fill the last 30 days with believable traffic. */
export function seedDemoEvents(products) {
  if (!isDemoMode) return;
  const rows = [];
  const now = Date.now();
  for (let d = 29; d >= 0; d--) {
    const weekend = [0, 6].includes(new Date(now - d * 864e5).getDay());
    const sessions = Math.round((weekend ? 34 : 22) + (29 - d) * 0.6 + Math.random() * 8);
    for (let s = 0; s < sessions; s++) {
      const sid = uid();
      const at = (m) =>
        new Date(now - d * 864e5 - Math.random() * 8e7 + m * 6e4).toISOString();
      const dev = Math.random() < 0.68 ? "mobile" : Math.random() < 0.5 ? "tablet" : "desktop";
      const ref = ["", "facebook.com", "facebook.com", "instagram.com", "google.com"][
        Math.floor(Math.random() * 5)
      ];
      const base = { session_id: sid, device: dev, referrer: ref, value: null, product_id: null };
      rows.push({ ...base, id: uid(), event: "page_view", path: "/", created_at: at(0) });
      if (Math.random() < 0.6) {
        const p = products[Math.floor(Math.random() * products.length)];
        rows.push({ ...base, id: uid(), event: "page_view", path: "/shop", created_at: at(1) });
        rows.push({ ...base, id: uid(), event: "product_view", path: `/product/${p.slug}`, product_id: p.id, created_at: at(2) });
        if (Math.random() < 0.35) {
          rows.push({ ...base, id: uid(), event: "add_to_cart", path: `/product/${p.slug}`, product_id: p.id, created_at: at(3) });
          if (Math.random() < 0.5) {
            rows.push({ ...base, id: uid(), event: "checkout_start", path: "/checkout", created_at: at(4) });
            if (Math.random() < 0.6) {
              const value = p.price * (1 + Math.floor(Math.random() * 6)) + 80;
              rows.push({ ...base, id: uid(), event: "purchase", path: "/checkout", value, created_at: at(5) });
            }
          }
        }
      }
      if (Math.random() < 0.12) {
        rows.push({ ...base, id: uid(), event: "messenger_click", path: "/", created_at: at(1) });
      }
    }
  }
  local.replace([...rows, ...local.all()]);
}
