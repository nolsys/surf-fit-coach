// Accounts and cloud save (Supabase). Fill these two in from the Supabase project's API settings.
// The anon key is safe to be public: the database rules (supabase/setup.sql) only let each person see their own row.
export const SUPABASE_URL = "https://qrnacbxfvqeqcmhzdlwr.supabase.co";
export const SUPABASE_ANON_KEY = "sb_publishable_5duAYuP96iv5k7q3Ni28qA_O2ydeJdm";
export const SYNC_KEYS = ["sfc-profile", "sfc-coach", "sfc-log", "sfc-form", "sfc-path", "sfc-surf", "sfc-clips"];

let sb = null;
export const enabled = () => !!(SUPABASE_URL && SUPABASE_ANON_KEY);
async function client() {
  if (!enabled()) return null;
  if (!sb) {
    const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
    sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, detectSessionInUrl: true } });
  }
  return sb;
}
export async function currentUser() { const c = await client(); if (!c) return null; const { data } = await c.auth.getSession(); return data.session?.user || null; }
// Sends an email with a 6-digit code (and a link). Codes work best from a home-screen app.
export async function sendCode(email) {
  const c = await client(); if (!c) throw new Error("off");
  const { error } = await c.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname, shouldCreateUser: true } });
  if (error) throw error;
}
export async function verifyCode(email, token) {
  const c = await client(); const { data, error } = await c.auth.verifyOtp({ email, token, type: "email" });
  if (error) throw error; return data.user;
}
export async function signOut() { const c = await client(); if (c) await c.auth.signOut(); }
export async function pull() {
  const c = await client(), u = await currentUser(); if (!c || !u) return null;
  const { data, error } = await c.from("profiles").select("data, updated_at").eq("id", u.id).maybeSingle();
  if (error) throw error; return data;
}
export async function push(snapshot, stamp) {
  const c = await client(), u = await currentUser(); if (!c || !u) return;
  const { error } = await c.from("profiles").upsert({ id: u.id, data: snapshot, updated_at: new Date(stamp).toISOString() });
  if (error) throw error;
}
export async function deleteMyData() {
  const c = await client(), u = await currentUser(); if (!c || !u) return;
  await c.from("profiles").delete().eq("id", u.id); await c.auth.signOut();
}
