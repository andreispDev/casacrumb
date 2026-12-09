import { supabase, isDemoMode } from "../db";

const DEMO_KEY = "casacrumb:demo-session";
const demoListeners = new Set();

/** Demo mode accepts any email with the password "casacrumb". */
export const DEMO_PASSWORD = "casacrumb";

export async function getSession() {
  if (isDemoMode) {
    try {
      return JSON.parse(localStorage.getItem(DEMO_KEY) || "null");
    } catch {
      return null;
    }
  }
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export async function signIn(email, password) {
  if (isDemoMode) {
    if (password !== DEMO_PASSWORD) throw new Error("Invalid email or password.");
    const session = { user: { id: "demo-admin", email } };
    localStorage.setItem(DEMO_KEY, JSON.stringify(session));
    demoListeners.forEach((fn) => fn(session));
    return session;
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  const { data: isAdmin, error: adminError } = await supabase.rpc("is_admin");
  if (adminError || !isAdmin) {
    await supabase.auth.signOut();
    throw new Error("This account does not have admin access.");
  }
  return data.session;
}

export async function signOut() {
  if (isDemoMode) {
    localStorage.removeItem(DEMO_KEY);
    demoListeners.forEach((fn) => fn(null));
    return;
  }
  await supabase.auth.signOut();
}

export function onAuthChange(fn) {
  if (isDemoMode) {
    demoListeners.add(fn);
    return () => demoListeners.delete(fn);
  }
  const { data } = supabase.auth.onAuthStateChange((_event, session) => fn(session));
  return () => data.subscription.unsubscribe();
}
