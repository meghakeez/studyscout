import Link from "next/link";
import { locations } from "@/data/locations";
import LocationCard from "./components/LocationCard";

export default function Home() {
  return (
    <>
      <section className="py-4 text-center sm:py-8">
        <h1 className="text-3xl font-bold tracking-tight text-accent-text sm:text-5xl">
          Find your study spot
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-base text-muted sm:mt-4 sm:text-lg">
          Compare WSU study spaces by noise, crowd, Wi-Fi, outlets, and hours, then save the
          ones you like.
        </p>
        <Link
          href="/find"
          className="mt-6 inline-flex min-h-12 items-center rounded-lg bg-crimson px-6 py-3 text-lg font-medium text-white hover:bg-crimson-dark sm:mt-8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
        >
          Find a Spot
        </Link>
      </section>

      <section aria-labelledby="directory-heading" className="mt-8">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="directory-heading" className="text-2xl font-bold tracking-tight">
            All study spots
          </h2>
          <p className="text-sm text-muted">{locations.length} locations · times in Pullman time</p>
        </div>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {locations.map((location) => (
            <li key={location.id} className="flex">
              <LocationCard location={location} />
            </li>
          ))}
        </ul>
        <p className="mt-6 text-center text-sm text-muted">
          Hours are for the regular semester and may change during breaks and finals.
        </p>
      </section>
    </>
  );
}
