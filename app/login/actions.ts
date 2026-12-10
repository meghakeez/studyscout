"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { safeNext } from "@/lib/safeNext";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type AuthMode = "login" | "signup";

export type AuthState = {
  error?: string;
  /** Which field the error is about, so the form can highlight it. */
  field?: "email" | "password";
};

const MIN_PASSWORD = 6; // Supabase's default minimum

/** Turns a Supabase error code into a message a student understands. */
function messageFor(code: string | undefined, mode: AuthMode): AuthState {
  switch (code) {
    case "invalid_credentials":
      return {
        error: "Wrong email or password. Check your password and try again. New here? Choose Sign up.",
        field: "password",
      };
    case "user_already_exists":
    case "email_exists":
      return {
        error: "That email is already registered. Choose Log in instead.",
        field: "email",
      };
    case "weak_password":
      return { error: `Password is too short. Use at least ${MIN_PASSWORD} characters.`, field: "password" };
    case "email_address_invalid":
    case "validation_failed":
      return { error: "Enter a valid email address, like name@wsu.edu.", field: "email" };
    case "email_not_confirmed":
      return { error: "This account's email isn't confirmed yet." };
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return { error: "Too many tries. Wait a minute, then try again." };
    case "signup_disabled":
      return { error: "Sign up is turned off right now." };
    default:
      return {
        error: mode === "signup" ? "Couldn't create your account. Try again." : "Couldn't log you in. Try again.",
      };
  }
}

export async function authenticate(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const mode: AuthMode = formData.get("mode") === "signup" ? "signup" : "login";
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));

  if (!isSupabaseConfigured) {
    return { error: "Login isn't set up yet. The Supabase keys are missing from .env.local." };
  }
  if (!email) return { error: "Enter your email address.", field: "email" };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Enter a valid email address, like name@wsu.edu.", field: "email" };
  }
  if (!password) return { error: "Enter your password.", field: "password" };
  if (mode === "signup" && password.length < MIN_PASSWORD) {
    return { error: `Password is too short. Use at least ${MIN_PASSWORD} characters.`, field: "password" };
  }

  const supabase = await createClient();

  if (mode === "signup") {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) {
      console.error("Sign up failed:", error.code, error.message);
      return messageFor(error.code, mode);
    }
    // With "Confirm email" off, Supabase logs the new user in right away.
    if (!data.session) {
      return {
        error:
          "Account created, but Supabase still wants an email confirmation. Turn off Confirm email in Supabase, or check your inbox.",
      };
    }
  } else {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      console.error("Log in failed:", error.code, error.message);
      return messageFor(error.code, mode);
    }
  }

  // Re-render the header for the new login state (no need to rebuild cached pages).
  refresh();
  redirect(next);
}

export async function logOut(formData: FormData) {
  const next = safeNext(formData.get("next"));
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  // Re-render the header for the new login state (no need to rebuild cached pages).
  refresh();
  redirect(next);
}
