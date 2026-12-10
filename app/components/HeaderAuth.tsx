import { getCurrentUser } from "@/lib/supabase/server";
import { headerButtonClass } from "./headerStyles";
import LoginLink from "./LoginLink";
import LogoutButton from "./LogoutButton";

/** The right end of the header: "Log in" when logged out, the email and "Log out" when logged in. */
export default async function HeaderAuth() {
  const user = await getCurrentUser();
  if (!user) return <LoginLink />;

  return (
    <div className="flex items-center gap-2">
      {/* Phones hide the email to keep the header short; screen readers still hear it. */}
      <span className="sr-only sm:not-sr-only sm:max-w-[12rem] sm:truncate sm:text-sm" title={user.email}>
        <span className="sr-only">Logged in as </span>
        {user.email}
      </span>
      <LogoutButton className={`${headerButtonClass} border border-current px-3 font-medium`} />
    </div>
  );
}
