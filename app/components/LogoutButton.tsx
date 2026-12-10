"use client";

import { usePathname } from "next/navigation";
import { useFormStatus } from "react-dom";
import { logOut } from "@/app/login/actions";

/** Logs out and returns to `next`, or to the current page when `next` isn't given. */
export default function LogoutButton({ next, className }: { next?: string; className?: string }) {
  const pathname = usePathname();
  return (
    <form action={logOut}>
      <input type="hidden" name="next" value={next ?? pathname} />
      <SubmitButton className={className} />
    </form>
  );
}

function SubmitButton({ className }: { className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? "Logging out…" : "Log out"}
    </button>
  );
}
