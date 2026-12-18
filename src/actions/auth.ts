"use server";

/**
 * Super Electronic POS — Authentication Server Actions
 *
 * loginAction  — signs in via Supabase email + password
 * logoutAction — signs out and redirects to /login
 *
 * These run on the server only. The Supabase session cookie is set
 * automatically by @supabase/ssr after a successful sign-in.
 */

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase-server";

// ─── Login ──────────────────────────────────────────────────────────────────

export type LoginActionState = {
  error?: string;
} | null;

export async function loginAction(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  // Basic validation
  if (!email || !email.includes("@")) {
    return { error: "Please enter a valid email address." };
  }
  if (!password || password.length < 6) {
    return { error: "Password must be at least 6 characters." };
  }

  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return {
      error:
        "Supabase configuration missing! Please create .env.local with NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    };
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    // Map Supabase error codes to user-friendly messages
    if (
      error.message.includes("Invalid login credentials") ||
      error.message.includes("invalid_grant")
    ) {
      return { error: "Email ya password galat hai. Dobara check karein." };
    }
    if (error.message.includes("Email not confirmed")) {
      return {
        error:
          "Email confirm nahi hai. Supabase Dashboard mein user confirm karein.",
      };
    }
    return { error: `Login error: ${error.message}` };
  }

  // Login successful — redirect to dashboard
  redirect("/");
}

// ─── Logout ─────────────────────────────────────────────────────────────────

export async function logoutAction() {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/login");
}
