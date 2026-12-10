import type { Check } from "@/lib/ranking";

const STYLE = {
  met: { mark: "✓", sr: "Meets", className: "bg-open-bg text-open-text" },
  missed: { mark: "✗", sr: "Misses", className: "bg-closed-bg text-closed-text" },
  unknown: { mark: "?", sr: "Unknown, check before you go:", className: "bg-soon-bg text-soon-text" },
} as const;

/** "✓ Low noise ✓ Wi-Fi ✗ Outlets: Low", so students can see why a spot ranked where it did. */
export default function MatchChips({ checks }: { checks: Check[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="How it matches your choices">
      {checks.map((check) => {
        const style = STYLE[check.state];
        return (
          <li
            key={check.key}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ${style.className}`}
            title={check.state === "unknown" ? "Unknown, check before you go" : undefined}
          >
            <span aria-hidden="true">
              {style.mark}
            </span>
            <span className="sr-only">{style.sr} </span>
            <span>{check.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
