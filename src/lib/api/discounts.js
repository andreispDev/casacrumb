import { supabase, isDemoMode, unwrap, localTable } from "../db";
import { DEFAULT_DISCOUNTS } from "../seed";
import { peso } from "../format";
import { todayIso } from "../schedule";

const local = localTable("discount_codes", DEFAULT_DISCOUNTS);

export const DISCOUNT_KINDS = [
  { value: "percent", label: "Percent off" },
  { value: "fixed", label: "Pesos off" },
];

export const normalizeCode = (code) => String(code || "").trim().toUpperCase().replace(/\s+/g, "");

/** How much a code takes off the cookie subtotal (never delivery). */
export function discountAmount(d, subtotal) {
  if (!d) return 0;
  const value = Number(d.value) || 0;
  const raw = d.kind === "percent" ? Math.round((subtotal * Math.min(value, 100)) / 100) : value;
  return Math.max(0, Math.min(raw, subtotal));
}

/** Why a code can't be used on this subtotal, or null when it can. */
export function discountProblem(d, subtotal, today = todayIso()) {
  if (!d || d.is_active === false) return "That code isn't valid.";
  if (d.expires_on && today > d.expires_on) return "That code has expired.";
  if (d.max_uses && Number(d.uses || 0) >= Number(d.max_uses)) return "That code has been used up.";
  const min = Number(d.min_subtotal) || 0;
  if (subtotal < min) return `That code works on orders of ${peso(min)} or more.`;
  return null;
}

export const describeDiscount = (d) =>
  d.kind === "percent" ? `${Number(d.value)}% off` : `${peso(d.value)} off`;

/**
 * Check a code a customer typed. Returns the public parts of the code
 * ({ code, kind, value, min_subtotal, expires_on }) or throws with a reason.
 */
export async function checkDiscount(codeText, subtotal) {
  const code = normalizeCode(codeText);
  if (!code) throw new Error("Enter a code.");
  if (!isDemoMode) {
    const row = unwrap(await supabase.rpc("check_discount", { p_code: code, p_subtotal: subtotal }));
    return row;
  }
  const d = local.find((r) => normalizeCode(r.code) === code);
  const problem = discountProblem(d, subtotal);
  if (problem) throw new Error(problem);
  const { kind, value, min_subtotal, expires_on } = d;
  return { code, kind, value: Number(value), min_subtotal: Number(min_subtotal) || 0, expires_on };
}

/** Demo mode: price a code inside placeOrder. Call countUseLocal once the order is saved. */
export function priceLocal(codeText, subtotal) {
  const code = normalizeCode(codeText);
  if (!code) return { code: "", amount: 0, id: null };
  const d = local.find((r) => normalizeCode(r.code) === code);
  const problem = discountProblem(d, subtotal);
  if (problem) throw new Error(problem);
  return { code, amount: discountAmount(d, subtotal), id: d.id };
}

export function countUseLocal(id) {
  const d = id && local.find((r) => r.id === id);
  if (d) local.update(id, { uses: Number(d.uses || 0) + 1 });
}

// ── Admin ───────────────────────────────────────────────────────────────────

export async function listDiscounts() {
  if (isDemoMode) return [...local.all()].sort((a, b) => a.code.localeCompare(b.code));
  return unwrap(await supabase.from("discount_codes").select("*").order("code"));
}

export async function saveDiscount(input) {
  const row = {
    code: normalizeCode(input.code),
    kind: input.kind === "fixed" ? "fixed" : "percent",
    value: Number(input.value) || 0,
    min_subtotal: Number(input.min_subtotal) || 0,
    expires_on: input.expires_on || null,
    max_uses: input.max_uses ? Number(input.max_uses) : null,
    is_active: input.is_active !== false,
  };
  if (!/^[A-Z0-9-]{3,20}$/.test(row.code)) throw new Error("Use 3 to 20 letters, numbers or dashes.");
  if (row.value <= 0) throw new Error("Enter how much the code takes off.");
  if (row.kind === "percent" && row.value > 100) throw new Error("A percent code can't be over 100%.");
  if (isDemoMode) {
    const clash = local.find((r) => r.code === row.code && r.id !== input.id);
    if (clash) throw new Error(`${row.code} already exists.`);
    return input.id ? local.update(input.id, row) : local.insert({ ...row, uses: 0 });
  }
  const q = input.id
    ? supabase.from("discount_codes").update(row).eq("id", input.id)
    : supabase.from("discount_codes").insert(row);
  return unwrap(await q.select().single());
}

export async function deleteDiscount(id) {
  if (isDemoMode) return local.remove(id);
  return unwrap(await supabase.from("discount_codes").delete().eq("id", id));
}
