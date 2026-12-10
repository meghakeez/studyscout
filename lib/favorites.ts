import "server-only";
import { cache } from "react";
import { createClient, getCurrentUser } from "./supabase/server";

export type FavoriteState = {
  loggedIn: boolean;
  /** Saved location ids, newest first. */
  ids: string[];
  /** True when the favorites couldn't be loaded (for example, the table is missing). */
  failed?: boolean;
};

/**
 * Who is logged in and which locations they saved. Reads the login cookie, so call it
 * behind <Suspense>. cache() means one lookup per request, however many components ask.
 * Row Level Security in Supabase makes sure only this student's rows come back.
 */
export const getFavoriteState = cache(async (): Promise<FavoriteState> => {
  const user = await getCurrentUser();
  if (!user) return { loggedIn: false, ids: [] };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("favorites")
    .select("location_id")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Loading favorites failed:", error.code, error.message);
    return { loggedIn: true, ids: [], failed: true };
  }
  return { loggedIn: true, ids: data.map((row) => String(row.location_id)) };
});
