"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { loginLinkClass } from "./headerStyles";

/** "Log in" link that brings the student back to this page afterward. */
export default function LoginLink() {
  const pathname = usePathname();
  const href = pathname && pathname !== "/" && pathname !== "/login" ? `/login?next=${encodeURIComponent(pathname)}` : "/login";
  return (
    <Link href={href} className={loginLinkClass}>
      Log in
    </Link>
  );
}
