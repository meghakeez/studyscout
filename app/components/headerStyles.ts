/** Header links, in order. */
export const NAV_LINKS = [
  { href: "/", label: "Directory" },
  { href: "/find", label: "Find a Spot" },
  { href: "/favorites", label: "Favorites" },
];

/** Focus outline for anything on the crimson header. */
const headerFocus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/** A header nav link: at least 44px tall, spread evenly on phones. */
export const navLinkClass = `flex min-h-11 flex-1 items-center justify-center whitespace-nowrap rounded-md px-2 py-2 text-[15px] hover:bg-crimson-dark sm:flex-none sm:px-3 sm:text-base ${headerFocus}`;

/** The 🌙/☀️ theme button and the header's "Log out" button. */
export const headerButtonClass = `flex min-h-11 min-w-11 items-center justify-center rounded-md px-2 py-2 hover:bg-crimson-dark ${headerFocus}`;

/** Shared look for the header's "Log in" link (used by the server fallback and the client link). */
export const loginLinkClass = `flex min-h-11 items-center rounded-md bg-surface px-3 py-2 font-medium text-accent-text hover:bg-background ${headerFocus}`;
