"use client";

import type { Location } from "@/data/locations";
import { CLOSING_SOON_MINUTES, describeStatus, getOpenStatus } from "@/lib/hours";
import { useNow } from "./useMinute";

export default function OpenBadge({ location, size = "sm" }: { location: Location; size?: "sm" | "lg" }) {
  const now = useNow();
  const sizing = size === "lg" ? "px-3 py-1.5 text-sm" : "px-2.5 py-1 text-xs";

  if (now === null) {
    return (
      <span className={`inline-flex rounded-full bg-closed-bg font-medium text-closed-text ${sizing}`}>
        Checking hours…
      </span>
    );
  }

  const status = getOpenStatus(location, now);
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
