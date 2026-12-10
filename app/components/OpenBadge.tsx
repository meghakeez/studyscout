"use client";

import { useSyncExternalStore } from "react";
import type { Location } from "@/data/locations";
import { CLOSING_SOON_MINUTES, describeStatus, getOpenStatus } from "@/lib/hours";

// "Open now" depends on the current time, so it is worked out in the browser, not baked
// into the prerendered page. The store ticks once a minute so the badge stays current.
function subscribe(callback: () => void) {
  const timer = setInterval(callback, 30_000);
  return () => clearInterval(timer);
}

// Return the current minute so React only re-renders when the minute changes.
const getMinute = () => Math.floor(Date.now() / 60_000);

export default function OpenBadge({ location, size = "sm" }: { location: Location; size?: "sm" | "lg" }) {
  const minute = useSyncExternalStore<number | null>(subscribe, getMinute, () => null);
  const sizing = size === "lg" ? "px-3 py-1.5 text-sm" : "px-2.5 py-1 text-xs";

  if (minute === null) {
    return (
      <span className={`inline-flex rounded-full bg-closed-bg font-medium text-closed-text ${sizing}`}>
        Checking hours…
      </span>
    );
  }

  const status = getOpenStatus(location, new Date(minute * 60_000));
  const color =
    status.state === "open"
      ? status.minutesLeft <= CLOSING_SOON_MINUTES
        ? "bg-soon-bg text-soon-text"
        : "bg-open-bg text-open-text"
      : status.state === "unknown"
        ? "bg-soon-bg text-soon-text"
        : "bg-closed-bg text-closed-text";
  const dot =
    status.state === "open" && status.minutesLeft > CLOSING_SOON_MINUTES ? "●" : status.state === "closed" ? "○" : "◐";

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-medium ${color} ${sizing}`}>
      <span aria-hidden="true">{dot}</span>
      {describeStatus(status)}
    </span>
  );
}
