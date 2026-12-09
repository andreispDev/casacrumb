import { supabase, isDemoMode, unwrap } from "../db";
import { DEFAULT_SETTINGS } from "../seed";

const KEY = "casacrumb:settings";

export async function getSettings() {
  if (isDemoMode) {
    try {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }
  const rows = unwrap(await supabase.from("settings").select("key, value"));
  return rows.reduce((acc, r) => ({ ...acc, [r.key]: r.value }), { ...DEFAULT_SETTINGS });
}

export async function saveSettings(patch) {
  if (isDemoMode) {
    const next = { ...(await getSettings()), ...patch };
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
    return next;
  }
  const rows = Object.entries(patch).map(([key, value]) => ({ key, value }));
  unwrap(await supabase.from("settings").upsert(rows));
  return getSettings();
}
