import type { ReactNode } from "react";
import Link from "next/link";
import type { Location } from "@/data/locations";
import AttributeChips from "./AttributeChips";
import LocationBanner from "./LocationBanner";
import OpenBadge from "./OpenBadge";

type Props = {
  location: Location;
  /** Extra content under the open badge, like Find a Spot's match chips. */
  children?: ReactNode;
};

export default function LocationCard({ location, children }: Props) {
  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-sm transition hover:shadow-md focus-within:ring-2 focus-within:ring-crimson">
      <LocationBanner category={location.category} image={location.image} alt={location.name} />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h2 className="text-lg font-semibold leading-snug">
            {/* The link covers the whole card, so the full card is one big tap target. */}
            <Link
              href={`/locations/${location.id}`}
              className="after:absolute after:inset-0 focus-visible:outline-none group-hover:text-accent-text"
            >
              {location.name}
            </Link>
          </h2>
          <p className="mt-0.5 text-sm text-muted">
            {location.category} · {location.onCampus ? "On campus" : "Off campus"}
          </p>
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
