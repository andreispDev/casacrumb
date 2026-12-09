import { supabase, isDemoMode, unwrap, localTable } from "../db";
import { notifyLocal } from "./notifications";
import { track } from "./analytics";

const local = localTable("subscribers", []);

export async function subscribe(email, source = "website") {
  const clean = email.trim().toLowerCase();
  if (isDemoMode) {
    if (!local.find((s) => s.email === clean)) {
      local.insert({ email: clean, source });
      notifyLocal({ type: "subscriber", title: "New subscriber", body: clean, link: "/admin/subscribers" });
    }
  } else {
    const { error } = await supabase.from("subscribers").insert({ email: clean, source });
    // 23505 = already subscribed: treat as success without revealing it.
    if (error && error.code !== "23505") throw error;
  }
  track("subscribe");
}

export async function listSubscribers() {
  if (isDemoMode) return local.all();
  return unwrap(
    await supabase.from("subscribers").select("*").order("created_at", { ascending: false }),
  );
}

export async function deleteSubscriber(id) {
  if (isDemoMode) return local.remove(id);
  unwrap(await supabase.from("subscribers").delete().eq("id", id));
}
