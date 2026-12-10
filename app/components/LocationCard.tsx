import type { ReactNode } from "react";
import Link from "next/link";
import type { Location } from "@/data/locations";
import AttributeChips from "./AttributeChips";
import FavoriteButton from "./FavoriteButton";
import LocationBanner from "./LocationBanner";
import OpenBadge from "./OpenBadge";

type Props = {
  location: Location;
  /** Extra content under the open badge, like Find a Spot's match chips. */
  children?: ReactNode;
  /** Show the save/unsave heart (the Favorites page turns it off and shows a Remove button instead). */
  heart?: boolean;
  /** Heading level for the name: h3 under a section heading (default), h2 right under the page title. */
  headingLevel?: 2 | 3;
};

export default function LocationCard({ location, children, heart = true, headingLevel = 3 }: Props) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-sm transition hover:shadow-md focus-within:ring-2 focus-within:ring-accent-text">
      <LocationBanner category={location.category} image={location.image} alt={location.name} />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Heading className="text-lg font-semibold leading-snug">
              {/* The link covers the whole card, so the full card is one big tap target. */}
              <Link
                href={`/locations/${location.id}`}
                className="after:absolute after:inset-0 focus-visible:outline-none group-hover:text-accent-text"
              >
                {location.name}
              </Link>
            </Heading>
            <p className="mt-0.5 text-sm text-muted">
              {location.category} · {location.onCampus ? "On campus" : "Off campus"}
            </p>
          </div>
          {/* Sits above the card-wide link (z-10), so tapping the heart doesn't open the page. */}
          {heart && <FavoriteButton locationId={location.id} locationName={location.name} />}
        </div>
        <div>
          <OpenBadge location={location} />
        </div>
        {children}
        <AttributeChips location={location} />
      </div>
    </article>
  );
}
