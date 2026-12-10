import "server-only";
import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { isSupabaseConfigured, supabaseKey, supabaseUrl } from "./env";

/**
 * Supabase client for Server Components and Server Actions.
 * It reads cookies, so with Cache Components any component that calls it must sit behind <Suspense>.
 * Create a new one per request; never share it in a module variable.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl!, supabaseKey!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components can't set cookies. That's fine: proxy.ts refreshes the session.
        }
      },
    },
  });
}

export type CurrentUser = { id: string; email: string };

/** The logged-in user, or null. Verifies the session token rather than trusting the cookie. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (!isSupabaseConfigured) return null;
  // Supabase reads the clock as soon as the client starts (to check the token's expiry).
  // io() keeps that out of Next's ahead-of-time prerender, so it only runs during a real request.
  await io();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;
  return { id: claims.sub, email: typeof claims.email === "string" ? claims.email : "" };
}
