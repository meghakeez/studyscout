"use client";

import { Suspense, useOptimistic, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { setFavorite } from "@/app/favorites/actions";
import { useFavorites } from "./FavoritesProvider";
import { HeartIcon } from "./icons";

/**
 * - "icon": round heart button for location cards
 * - "full": "Save" / "Saved" button for the detail page
 * - "remove": "Remove" button for the Favorites page
 */
type Variant = "icon" | "full" | "remove";

type Props = { locationId: string; locationName: string; variant?: Variant };

const base =
  "relative z-10 inline-flex min-h-11 items-center justify-center gap-2 rounded-full border font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text";

function classFor(variant: Variant, saved: boolean) {
  if (variant === "icon") {
    return `${base} h-11 w-11 shrink-0 bg-surface ${
      saved ? "border-crimson text-accent-text" : "border-line text-muted hover:border-crimson hover:text-accent-text"
    }`;
  }
  if (variant === "remove") {
    return `${base} min-h-11 w-full rounded-lg border-line bg-surface px-4 text-sm text-foreground hover:border-crimson hover:text-accent-text`;
  }
  return `${base} px-5 text-base ${
    saved
      ? "border-crimson bg-crimson text-white hover:bg-crimson-dark"
      : "border-crimson bg-surface text-accent-text hover:bg-chip"
  }`;
}

/** Save/unsave heart. Waits for the login check behind its own <Suspense>. */
export default function FavoriteButton(props: Props) {
  return (
    <Suspense fallback={<LoadingButton {...props} />}>
      <FavoriteToggle {...props} />
    </Suspense>
  );
}

/** Shown while the login check loads: looks like an unsaved heart, but can't be pressed yet. */
function LoadingButton({ locationName, variant = "icon" }: Props) {
  return (
    <button type="button" disabled aria-label={`Save ${locationName} to favorites`} className={`${classFor(variant, false)} opacity-60`}>
      <Content variant={variant} saved={false} />
    </button>
  );
}

function Content({ variant, saved, pending }: { variant: Variant; saved: boolean; pending?: boolean }) {
  if (variant === "icon") return <HeartIcon filled={saved} className="h-6 w-6" />;
  if (variant === "remove") {
    return (
      <>
        <HeartIcon filled className="h-5 w-5 text-accent-text" />
        {pending ? "Removing…" : "Remove from favorites"}
      </>
    );
  }
  return (
    <>
      <HeartIcon filled={saved} className="h-5 w-5" />
      {saved ? "Saved" : "Save"}
    </>
  );
}

function FavoriteToggle({ locationId, locationName, variant = "icon" }: Props) {
  const { loggedIn, ids } = useFavorites();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const saved = ids.includes(locationId);
  // Flip the heart right away; it settles to the real value when the server answers.
  const [shownSaved, setShownSaved] = useOptimistic(saved);

  const query = searchParams.toString();
  const here = query ? `${pathname}?${query}` : pathname;
  const loginHref = `/login?next=${encodeURIComponent(here)}`;

  // Logged out: the heart is a link to the login page, which comes back here afterward.
  if (!loggedIn) {
    return (
      <Link href={loginHref} aria-label={`Log in to save ${locationName}`} title="Log in to save" className={classFor(variant, false)}>
        <Content variant={variant} saved={false} />
      </Link>
    );
  }

  function toggle() {
    if (pending) return; // ignore extra taps while saving, so nothing is sent twice
    const next = !shownSaved;
    setError(null);
    startTransition(async () => {
      setShownSaved(next);
      const result = await setFavorite(locationId, next);
      if (!result.ok) {
        if (result.needsLogin) router.push(loginHref);
        else setError(result.error);
      }
    });
  }

  // The heart and Save buttons are toggles: the name stays the same and aria-pressed says whether it's saved.
  // The tooltip says what a tap will do.
  const label = variant === "remove" ? `Remove ${locationName} from favorites` : `Save ${locationName} to favorites`;
  const tooltip = variant === "remove" || shownSaved ? `Remove ${locationName} from favorites` : label;

  return (
    <div className={variant === "remove" ? "relative z-10 w-full" : "relative z-10"}>
      <button
        type="button"
        onClick={toggle}
        aria-pressed={variant === "remove" ? undefined : shownSaved}
        aria-label={label}
        aria-busy={pending}
        title={tooltip}
        className={`${classFor(variant, shownSaved)} ${pending ? "cursor-progress" : ""}`}
      >
        <Content variant={variant} saved={shownSaved} pending={pending} />
      </button>
      <p
        role="status"
        className={
          error
            ? variant === "icon"
              ? "absolute right-0 top-full mt-1 w-max max-w-48 rounded-md border border-line bg-surface px-2 py-1 text-xs text-soon-text shadow-md"
              : "mt-2 text-sm text-soon-text"
            : "sr-only"
        }
      >
        {error}
      </p>
    </div>
  );
}
