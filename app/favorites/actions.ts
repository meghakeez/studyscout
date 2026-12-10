"use server";

import { refresh } from "next/cache";
import { getLocation } from "@/data/locations";
import { createClient, getCurrentUser } from "@/lib/supabase/server";

export type FavoriteResult = { ok: true } | { ok: false; needsLogin?: boolean; error: string };

/** Saves (save = true) or removes (save = false) a location for the logged-in student. */
export async function setFavorite(locationId: string, save: boolean): Promise<FavoriteResult> {
  if (typeof locationId !== "string" || !getLocation(locationId)) {
    return { ok: false, error: "That study spot doesn't exist." };
  }

  // Check the login again here: never trust the browser to say who is logged in.
  const user = await getCurrentUser();
  if (!user) return { ok: false, needsLogin: true, error: "Log in to save favorites." };

  const supabase = await createClient();

  if (save) {
    const { error } = await supabase.from("favorites").insert({ user_id: user.id, location_id: locationId });
    // 23505 = "already exists" (the unique rule). Saving twice is fine: it's already saved.
    if (error && error.code !== "23505") {
      console.error("Saving favorite failed:", error.code, error.message);
      return { ok: false, error: "Couldn't save. Try again." };
    }
  } else {
    const { error } = await supabase
      .from("favorites")
      .delete()
      .eq("user_id", user.id)
      .eq("location_id", locationId);
    if (error) {
      console.error("Removing favorite failed:", error.code, error.message);
      return { ok: false, error: "Couldn't remove. Try again." };
    }
  }

  // Re-render the hearts and the Favorites page with the new list (no need to rebuild cached pages).
  refresh();
  return { ok: true };
}
