import { createClient } from "@supabase/supabase-js";

/**
 * Super Electronic POS — Supabase Browser Client
 *
 * This file creates the single shared Supabase client for the frontend.
 * It uses the public "anon" key which is SAFE to expose in the browser
 * because Row Level Security (RLS) on every table controls what users
 * can and cannot access.
 *
 * ─────────────────────────────────────────────────────────────────────
 * RULES:
 *  ✅ Use this client in any src/ component or page.
 *  ❌ NEVER import SUPABASE_SERVICE_ROLE_KEY here or in any src/ file.
 *  ❌ NEVER call createClient() with the service role key in src/.
 * ─────────────────────────────────────────────────────────────────────
 */

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseUrl.startsWith("https://")) {
  throw new Error(
    "❌ NEXT_PUBLIC_SUPABASE_URL is missing or invalid.\n" +
      "→ Open .env.local and set it to your Supabase project URL.\n" +
      "→ Example: https://abcdefghij.supabase.co"
  );
}

if (!supabaseAnonKey || supabaseAnonKey.length < 20) {
  throw new Error(
    "❌ NEXT_PUBLIC_SUPABASE_ANON_KEY is missing or invalid.\n" +
      "→ Open .env.local and set it to your Supabase anon (public) key.\n" +
      "→ Find it at: Supabase Dashboard → Project Settings → API → anon public"
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});
