/**
 * Super Electronic POS — Route Protection Proxy
 *
 * In Next.js 16, this file is named proxy.ts (NOT middleware.ts).
 * It runs on every request BEFORE the page renders.
 *
 * What it does:
 *  1. Reads the Supabase session from the cookie
 *  2. If the user is NOT logged in and tries to access a protected page → redirect to /login
 *  3. If the user IS logged in and tries to visit /login → redirect to dashboard (/)
 *  4. Refreshes the session token if it is close to expiry
 */

import { NextRequest, NextResponse } from "next/server";
import { createSupabaseProxyClient } from "@/lib/supabase-proxy";

// Public routes that do NOT require authentication
const PUBLIC_ROUTES = ["/login", "/db-test"];

export default async function proxy(request: NextRequest) {
  // Start with a plain "continue" response
  let response = NextResponse.next({ request });

  const { pathname } = request.nextUrl;

  // Check if this is a public route
  const isPublicRoute = PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  // Create the Supabase proxy client — this also refreshes the session token
  const supabase = createSupabaseProxyClient(request, response);

  // If Supabase credentials are not set in .env.local yet, let requests pass
  // so the user can access /db-test or configure the project
  if (!supabase) {
    return response;
  }

  // Get the current session (reads the cookie that @supabase/ssr set)
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const isLoggedIn = !!session;

  // 1. Not logged in → trying to access a protected page → redirect to /login
  if (!isLoggedIn && !isPublicRoute) {
    const loginUrl = new URL("/login", request.url);
    // Preserve the original URL so we can redirect back after login
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Already logged in → visiting /login → redirect to dashboard
  if (isLoggedIn && pathname === "/login") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // 3. All other cases → continue normally
  return response;
}

// Tell Next.js which routes this proxy should run on.
// Exclude static files, images, and the Next.js internals.
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
