import Link from "next/link";

export default function LocationNotFound() {
  return (
    <section className="py-12 text-center">
      <h1 className="text-2xl font-bold tracking-tight">We couldn&apos;t find that study spot</h1>
      <p className="mx-auto mt-3 max-w-md text-muted">
        The link may be wrong, or the location isn&apos;t in StudyScout.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex min-h-12 items-center rounded-lg bg-crimson px-5 py-3 font-medium text-white hover:bg-crimson-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
      >
        See all study spots
      </Link>
    </section>
  );
}
