import "server-only"; // The build fails if browser code ever imports this file.
import { createClient } from "@supabase/supabase-js";

let client;

// Connects to Supabase with the secret key. Created on first use, so the
// project can still be built on a machine that doesn't have the keys.
export function getSupabase() {
  if (!client) {
    const url = process.env.SUPABASE_URL?.trim();
    const key = process.env.SUPABASE_SECRET_KEY?.trim();
    if (!url || !key) {
      throw new Error("SUPABASE_URL and SUPABASE_SECRET_KEY must both be set.");
    }
    client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}
