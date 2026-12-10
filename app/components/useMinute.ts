"use client";

import { useSyncExternalStore } from "react";

// Anything that depends on the current time is worked out in the browser, not baked into
// the prerendered page (Cache Components is on). The store ticks every 30 seconds.
function subscribe(callback: () => void) {
  const timer = setInterval(callback, 30_000);
  return () => clearInterval(timer);
}

// Return the current minute so React only re-renders when the minute changes.
const getMinute = () => Math.floor(Date.now() / 60_000);

/** The current minute as a Date in the browser, or null during the server render. */
export function useNow(): Date | null {
  const minute = useSyncExternalStore<number | null>(subscribe, getMinute, () => null);
  return minute === null ? null : new Date(minute * 60_000);
}
