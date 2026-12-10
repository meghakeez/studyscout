"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_LINKS, navLinkClass } from "./headerStyles";

/** The header links, with the current page marked for screen readers (aria-current) and underlined. */
export default function NavLinks() {
  const pathname = usePathname();
  return <NavLinkList current={pathname} />;
}

/** Also used as the server fallback while the pathname is unknown (no link marked as current). */
export function NavLinkList({ current }: { current?: string | null }) {
  return (
    <>
      {NAV_LINKS.map((link) => {
        const active = current === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`${navLinkClass} ${active ? "underline decoration-2 underline-offset-[6px]" : ""}`}
          >
            {link.label}
          </Link>
        );
      })}
    </>
  );
}
