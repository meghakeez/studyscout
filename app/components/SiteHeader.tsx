import Link from "next/link";
import { Suspense } from "react";
import HeaderAuth from "./HeaderAuth";
import NavLinks, { NavLinkList } from "./NavLinks";
import { loginLinkClass } from "./headerStyles";
import ThemeToggle from "./ThemeToggle";

/**
 * Phones: row 1 = logo + theme + login, row 2 = the three links spread evenly.
 * Wider screens: everything on one row.
 */
export default function SiteHeader() {
  return (
    <header className="bg-crimson text-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2 sm:py-3">
        <Link
          href="/"
          className="flex min-h-11 items-center rounded-md text-2xl font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          StudyScout
        </Link>
        <nav
          aria-label="Main"
          className="order-last flex w-full items-center gap-1 sm:order-none sm:ml-auto sm:w-auto"
        >
          {/* Reads the URL to mark the current page; until then the links show unmarked. */}
          <Suspense fallback={<NavLinkList />}>
            <NavLinks />
          </Suspense>
        </nav>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          {/* Reads the login cookie, so it streams in; until then it looks logged out. */}
          <Suspense
            fallback={
              <Link href="/login" className={loginLinkClass}>
                Log in
              </Link>
            }
          >
            <HeaderAuth />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
