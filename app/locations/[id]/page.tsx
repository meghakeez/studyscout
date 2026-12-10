import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocation, locations } from "@/data/locations";
import { DAY_KEYS, DAY_NAMES, formatDayHours } from "@/lib/hours";
import { attributeList } from "@/app/components/AttributeChips";
import FavoriteButton from "@/app/components/FavoriteButton";
import LocationBanner from "@/app/components/LocationBanner";
import OpenBadge from "@/app/components/OpenBadge";
import { AlertIcon, ClockIcon, PinIcon } from "@/app/components/icons";

// All 10 detail pages are prerendered at build time. Other ids render the not-found page.
export function generateStaticParams() {
  return locations.map((location) => ({ id: location.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/locations/[id]">): Promise<Metadata> {
  const { id } = await params;
  const location = getLocation(id);
  return { title: location ? `${location.name} · StudyScout` : "Location not found · StudyScout" };
}

export default async function LocationPage({ params }: PageProps<"/locations/[id]">) {
  const { id } = await params;
  const location = getLocation(id);
  if (!location) notFound();

  return (
    <article className="mx-auto max-w-3xl">
      <Link href="/" className="inline-flex min-h-11 items-center gap-1 rounded-md py-2 text-sm font-medium text-accent-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text">
        <span aria-hidden="true">←</span> All study spots
      </Link>

      <div className="mt-2 overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
        <LocationBanner category={location.category} image={location.image} alt={location.name} size="hero" />
        <div className="p-5 sm:p-6">
          <p className="text-sm font-medium text-muted">
            {location.category} · {location.onCampus ? "On campus" : "Off campus"}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{location.name}</h1>
          <p className="mt-2 flex items-start gap-1.5 text-sm text-muted">
            <PinIcon className="mt-0.5 h-4 w-4 shrink-0" />
            {location.address}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <OpenBadge location={location} size="lg" />
            <FavoriteButton locationId={location.id} locationName={location.name} variant="full" />
          </div>
          <p className="mt-4 text-base">{location.description}</p>
        </div>
      </div>

      <section aria-labelledby="details-heading" className="mt-6 rounded-xl border border-line bg-surface p-5 shadow-sm sm:p-6">
        <h2 id="details-heading" className="text-lg font-semibold">
          At a glance
        </h2>
        <dl className="mt-3 divide-y divide-line">
          {attributeList(location).map(({ key, label, value, Icon }) => (
            <div key={key} className="flex items-start gap-3 py-3">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-muted" />
              <dt className="w-32 shrink-0 text-sm text-muted">{label}</dt>
              <dd className="text-sm font-medium">
                {value}
                {key === "wifi" && location.wifiNote && (
                  <span className="mt-0.5 block font-normal text-muted">{location.wifiNote}</span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="hours-heading" className="mt-6 rounded-xl border border-line bg-surface p-5 shadow-sm sm:p-6">
        <h2 id="hours-heading" className="flex items-center gap-2 text-lg font-semibold">
          <ClockIcon className="h-5 w-5 text-muted" />
          Weekly hours
        </h2>
        <table className="mt-3 w-full text-sm">
          <caption className="sr-only">Opening hours for each day of the week, in Pullman time</caption>
          <tbody className="divide-y divide-line">
            {DAY_KEYS.map((day) => {
              const hours = location.hours[day];
              return (
                <tr key={day}>
                  <th scope="row" className="py-2.5 pr-4 text-left font-normal text-muted">
                    {DAY_NAMES[day]}
                  </th>
                  <td
                    className={`py-2.5 text-right font-medium ${hours === null ? "text-soon-text" : ""}`}
                  >
                    {hours === null && <AlertIcon className="mr-1 inline h-4 w-4 align-[-3px]" />}
                    {formatDayHours(hours)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="mt-4 space-y-2 text-sm text-muted">
          <p>
            Hours are for the regular semester and may change during breaks and finals. Times are
            Pullman (Pacific) time.
          </p>
          <p>Source: {location.hoursSource}</p>
        </div>
      </section>
    </article>
  );
}
