import Link from "next/link";
import ThemeToggle from "./ThemeToggle";

const navLinks = [
  { href: "/", label: "Directory" },
  { href: "/find", label: "Find a Spot" },
  { href: "/favorites", label: "Favorites" },
];

export default function SiteHeader() {
  return (
    <header className="bg-crimson text-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <Link href="/" className="text-2xl font-bold tracking-tight">
          StudyScout
        </Link>
        <nav aria-label="Main" className="flex flex-wrap items-center gap-1 text-base">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-3 py-2 hover:bg-crimson-dark focus-visible:outline-2 focus-visible:outline-white"
            >
              {link.label}
            </Link>
          ))}
          <ThemeToggle />
          <Link
            href="/login"
            className="ml-1 rounded-md bg-white px-3 py-2 font-medium text-crimson hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-white"
          >
            Log in
          </Link>
        </nav>
      </div>
    </header>
  );
}
