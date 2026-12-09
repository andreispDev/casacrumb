import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/**
 * The Supabase client, or null when the env vars are missing.
 * Without Supabase the app runs in "demo mode": every API module falls back
 * to a browser-local store so the storefront and admin still work.
 */
export const supabase =
  url && anonKey
    ? createClient(url, anonKey, {
        auth: { persistSession: true, autoRefreshToken: true },
      })
    : null;

export const isDemoMode = !supabase;

/** Throw the Supabase error, or return the data. */
export function unwrap({ data, error }) {
  if (error) throw error;
  return data;
}

export function uid() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// ── Demo-mode local store ────────────────────────────────────────────────────

const PREFIX = "casacrumb:";
const listeners = new Map();

function read(name) {
  try {
    const raw = localStorage.getItem(PREFIX + name);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(name, rows) {
  try {
    localStorage.setItem(PREFIX + name, JSON.stringify(rows));
  } catch {
    /* storage full or blocked: keep working in memory */
  }
  (listeners.get(name) || []).forEach((fn) => fn(rows));
}

/**
 * A tiny table over localStorage with the same shape the Supabase modules use.
 * `seed` is written once, the first time the table is read.
 */
export function localTable(name, seed = []) {
  const all = () => {
    let rows = read(name);
    if (!rows) {
      rows = typeof seed === "function" ? seed() : seed;
      write(name, rows);
    }
    return rows;
  };
  return {
    all,
    find: (pred) => all().find(pred) || null,
    insert(row) {
      const created = { id: uid(), created_at: new Date().toISOString(), ...row };
      write(name, [created, ...all()]);
      return created;
    },
    update(id, patch) {
      let updated = null;
      write(
        name,
        all().map((r) => (r.id === id ? (updated = { ...r, ...patch }) : r)),
      );
      return updated;
    },
    remove(id) {
      write(name, all().filter((r) => r.id !== id));
    },
    replace(rows) {
      write(name, rows);
    },
    subscribe(fn) {
      const set = listeners.get(name) || [];
      listeners.set(name, [...set, fn]);
      return () =>
        listeners.set(
          name,
          (listeners.get(name) || []).filter((f) => f !== fn),
        );
    },
  };
}
