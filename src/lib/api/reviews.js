import { supabase, isDemoMode, unwrap, localTable } from "../db";
import { DEFAULT_REVIEWS } from "../seed";
import { notifyLocal } from "./notifications";
import { track } from "./analytics";

const local = localTable("reviews", DEFAULT_REVIEWS);
const newestFirst = (a, b) => String(b.created_at).localeCompare(String(a.created_at));

/** Approved reviews for the website, newest first. */
export async function listReviews() {
  if (isDemoMode) return local.all().filter((r) => r.is_approved).sort(newestFirst);
  return unwrap(
    await supabase.from("reviews").select("*").eq("is_approved", true).order("created_at", { ascending: false }),
  );
}

/** Average of the reviews that carry stars, rounded to one decimal. */
export function reviewStats(rows = []) {
  const rated = rows.filter((r) => r.rating);
  const average = rated.length ? Math.round((rated.reduce((n, r) => n + r.rating, 0) / rated.length) * 10) / 10 : null;
  return { average, rated: rated.length, total: rows.length };
}

export function reviewProblem({ name, rating, body }) {
  if (!rating) return "Pick a star rating.";
  if ((body || "").trim().length < 10) return "Tell us a little more, at least 10 characters.";
  if (body.length > 600) return "Keep it under 600 characters.";
  if (!name?.trim()) return "Add your name.";
  return "";
}

/** A visitor's review. It waits for an admin before it shows on the site. */
export async function submitReview({ name, town = "", rating, body }) {
  const problem = reviewProblem({ name, rating, body });
  if (problem) throw new Error(problem);
  const row = { name: name.trim().slice(0, 60), town: town.trim().slice(0, 60), rating, body: body.trim(), is_approved: false };
  if (isDemoMode) {
    local.insert(row);
    notifyLocal({ type: "review", title: "New review to approve", body: `${row.name} gave ${rating} stars`, link: "/admin/reviews" });
  } else {
    unwrap(await supabase.from("reviews").insert(row));
  }
  track("review_submitted");
}

// ── Admin ────────────────────────────────────────────────────────────────

export async function listAllReviews() {
  if (isDemoMode) return local.all().sort(newestFirst);
  return unwrap(await supabase.from("reviews").select("*").order("created_at", { ascending: false }));
}

export async function countPendingReviews() {
  if (isDemoMode) return local.all().filter((r) => !r.is_approved).length;
  const { count, error } = await supabase
    .from("reviews")
    .select("id", { count: "exact", head: true })
    .eq("is_approved", false);
  if (error) throw error;
  return count || 0;
}

export async function setReviewApproved(id, is_approved) {
  if (isDemoMode) return local.update(id, { is_approved });
  unwrap(await supabase.from("reviews").update({ is_approved }).eq("id", id));
}

export async function deleteReview(id) {
  if (isDemoMode) return local.remove(id);
  unwrap(await supabase.from("reviews").delete().eq("id", id));
}
