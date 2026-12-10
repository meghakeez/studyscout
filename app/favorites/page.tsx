import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getLocation, type Location } from "@/data/locations";
import { getFavoriteState } from "@/lib/favorites";
import FavoriteButton from "@/app/components/FavoriteButton";
import LocationCard from "@/app/components/LocationCard";
import { CardSkeleton } from "@/app/components/Skeletons";
import { AlertIcon, HeartIcon } from "@/app/components/icons";

export const metadata: Metadata = {
  title: "Favorites · StudyScout",
  description: "The WSU study spots you saved.",
};

export default function FavoritesPage() {
  return (
    <>
      <section className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-accent-text sm:text-4xl">Your favorites</h1>
        <p className="mt-2 max-w-2xl text-base text-muted">
          The study spots you saved. Tap the heart on any spot to add it here.
        </p>
      </section>
      {/* Reads the login cookie, so the list renders per request. */}
      <Suspense fallback={<ListSkeleton />}>
        <FavoritesList />
      </Suspense>
    </>
  );
}

async function FavoritesList() {
  const { loggedIn, ids, failed } = await getFavoriteState();
  // This page needs a login. Come back here afterward.
  if (!loggedIn) redirect("/login?next=/favorites");

  if (failed) {
    return (
      <div role="alert" className="flex items-start gap-3 rounded-xl border border-line bg-surface p-5 shadow-sm">
        <AlertIcon className="mt-0.5 h-5 w-5 shrink-0 text-soon-text" />
        <p className="text-base">Your favorites couldn&apos;t be loaded right now. Refresh the page to try again.</p>
      </div>
    );
  }

  const saved = ids.map(getLocation).filter((location): location is Location => Boolean(location));

  if (saved.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-line bg-surface px-5 py-10 text-center shadow-sm">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-chip text-accent-text">
          <HeartIcon className="h-8 w-8" />
        </span>
        <h2 className="mt-4 text-xl font-semibold">No favorites yet</h2>
        <p className="mt-2 max-w-sm text-base text-muted">
          Tap the heart on a study spot to save it here, so you can find it fast next time.
        </p>
        <div className="mt-6 flex w-full max-w-sm flex-col gap-3 sm:flex-row">
          <Link
            href="/"
            className="flex min-h-12 flex-1 items-center justify-center rounded-lg bg-crimson px-4 py-3 text-base font-semibold text-white hover:bg-crimson-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
          >
            Browse all spots
          </Link>
          <Link
            href="/find"
            className="flex min-h-12 flex-1 items-center justify-center rounded-lg border border-line px-4 py-3 text-base font-medium text-foreground hover:bg-chip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
          >
            Find a Spot
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <p className="mb-4 text-sm text-muted">
        {saved.length} saved {saved.length === 1 ? "spot" : "spots"} · newest first
      </p>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {saved.map((location) => (
          <li key={location.id} className="flex">
            <LocationCard location={location} heart={false} headingLevel={2}>
              <FavoriteButton locationId={location.id} locationName={location.name} variant="remove" />
            </LocationCard>
          </li>
        ))}
      </ul>
    </>
  );
}

function ListSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading your favorites…</span>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
        {[0, 1, 2].map((key) => (
          <CardSkeleton key={key} />
        ))}
      </div>
    </div>
  );
}
