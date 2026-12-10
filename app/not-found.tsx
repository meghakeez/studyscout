import type { Metadata } from "next";
import Link from "next/link";
import { AlertIcon } from "./components/icons";

export const metadata: Metadata = {
  title: "Page not found · StudyScout",
};

/** Shown for any address that isn't a StudyScout page. Renders inside the root layout (header and footer). */
export default function NotFound() {
  return (
    <section className="flex flex-col items-center py-12 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-chip text-accent-text">
        <AlertIcon className="h-8 w-8" />
      </span>
      <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">We couldn&apos;t find that page</h1>
      <p className="mx-auto mt-3 max-w-md text-base text-muted">
        The link may be wrong or out of date. Try the directory or Find a Spot instead.
      </p>
      <div className="mt-6 flex w-full max-w-sm flex-col gap-3 sm:flex-row">
        <Link
          href="/"
          className="flex min-h-12 flex-1 items-center justify-center rounded-lg bg-crimson px-4 py-3 text-base font-semibold text-white hover:bg-crimson-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
        >
          See all study spots
        </Link>
        <Link
          href="/find"
          className="flex min-h-12 flex-1 items-center justify-center rounded-lg border border-line px-4 py-3 text-base font-medium text-foreground hover:bg-chip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
        >
          Find a Spot
        </Link>
      </div>
    </section>
  );
}
