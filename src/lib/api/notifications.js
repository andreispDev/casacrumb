import { supabase, isDemoMode, unwrap, localTable } from "../db";

const local = localTable("notifications", []);

export const LOW_STOCK_LEVEL = 5;

/** Demo mode stand-in for the database triggers. */
export function notifyLocal({ type, title, body = "", link = "" }) {
  if (isDemoMode) local.insert({ type, title, body, link, is_read: false });
}

export async function listNotifications({ limit = 50 } = {}) {
  if (isDemoMode) return local.all().slice(0, limit);
  return unwrap(
    await supabase
      .from("notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit),
  );
}

export async function markRead(id) {
  if (isDemoMode) return local.update(id, { is_read: true });
  unwrap(await supabase.from("notifications").update({ is_read: true }).eq("id", id));
}

export async function markAllRead() {
  if (isDemoMode) {
    local.replace(local.all().map((n) => ({ ...n, is_read: true })));
    return;
  }
  unwrap(await supabase.from("notifications").update({ is_read: true }).eq("is_read", false));
}

export async function clearNotifications() {
  if (isDemoMode) return local.replace([]);
  unwrap(await supabase.from("notifications").delete().eq("is_read", true));
}

/**
 * Call `onNew(notification)` whenever a notification is created.
 * Uses Supabase Realtime; in demo mode it also hears other tabs.
 */
export function subscribeNotifications(onNew) {
  if (isDemoMode) {
    let known = new Set(local.all().map((n) => n.id));
    const check = (rows) => {
      rows.filter((n) => !known.has(n.id)).forEach(onNew);
      known = new Set(rows.map((n) => n.id));
    };
    const unsub = local.subscribe(check);
    const onStorage = (e) => {
      if (e.key === "casacrumb:notifications") check(local.all());
    };
    window.addEventListener("storage", onStorage);
    return () => {
      unsub();
      window.removeEventListener("storage", onStorage);
    };
  }
  const channel = supabase
    .channel("admin-notifications")
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "notifications" },
      (payload) => onNew(payload.new),
    )
    .subscribe();
  return () => {
    supabase.removeChannel(channel);
  };
}
