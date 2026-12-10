"use client";

import { createContext, use, type ReactNode } from "react";
import type { FavoriteState } from "@/lib/favorites";

const FavoritesContext = createContext<Promise<FavoriteState> | null>(null);

/**
 * Shares one "logged in + saved spots" lookup with every heart button.
 * The layout starts the lookup and passes the unfinished promise here; each heart waits
 * for it behind its own <Suspense>, so the rest of the page never waits on the login.
 */
export function FavoritesProvider({ state, children }: { state: Promise<FavoriteState>; children: ReactNode }) {
  return <FavoritesContext value={state}>{children}</FavoritesContext>;
}

/** Suspends until the favorites are loaded. Use behind <Suspense>. */
export function useFavorites(): FavoriteState {
  const state = use(FavoritesContext);
  if (!state) return { loggedIn: false, ids: [] };
  return use(state);
}
