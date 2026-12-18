/**
 * Super Electronic POS — Supabase Server Client
 *
 * Used in Server Components, Server Actions, and Route Handlers.
 * Uses @supabase/ssr to read/write auth cookies correctly on the server.
 *
 * RULES:
 *  ✅ Use this in Server Components (page.tsx files) and src/actions/
 *  ❌ NEVER use this in Client Components ("use client" files)
 *  ❌ NEVER put the service role key here — anon key only
 */

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createSupabaseServerClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey || !supabaseUrl.startsWith("https://")) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // setAll called from a Server Component — cookies can't be set here.
            // This is OK: the proxy middleware will refresh the session.
          }
        },
      },
    }
  );
}
