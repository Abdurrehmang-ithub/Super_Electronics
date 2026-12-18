/**
 * Super Electronic POS — Supabase Proxy/Middleware Client
 *
 * Special client for use ONLY inside proxy.ts (the Next.js 16 proxy file).
 * It uses NextRequest/NextResponse cookies so session tokens are refreshed
 * correctly on every request.
 *
 * RULES:
 *  ✅ Import this only in proxy.ts at the project root
 *  ❌ Do NOT import in pages, components, or actions
 */

import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";

export function createSupabaseProxyClient(
  request: NextRequest,
  response: NextResponse
) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey || !supabaseUrl.startsWith("https://")) {
    return null;
  }

  return createServerClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );
}
