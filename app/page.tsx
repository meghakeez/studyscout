import Link from "next/link";

export default function Home() {
  return (
    <section className="py-8 text-center">
      <h1 className="text-4xl font-bold tracking-tight text-accent-text sm:text-5xl">
        Find your study spot
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-lg text-muted">
        Compare WSU study spaces by noise, crowd, Wi-Fi, outlets, and hours, then save the
        ones you like.
      </p>
      <Link
        href="/find"
        className="mt-8 inline-block rounded-lg bg-crimson px-6 py-3 text-lg font-medium text-white hover:bg-crimson-dark"
      >
        Find a Spot
      </Link>
      <p className="mt-10 text-sm text-muted">The location directory is coming in the next step.</p>
    </section>
  );
}
