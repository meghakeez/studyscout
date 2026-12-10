import { getCurrentUser } from "@/lib/supabase/server";
import LoginLink from "./LoginLink";
import LogoutButton from "./LogoutButton";

/** The right end of the header: "Log in" when logged out, the email and "Log out" when logged in. */
export default async function HeaderAuth() {
  const user = await getCurrentUser();
  if (!user) return <LoginLink />;

  return (
    <div className="ml-1 flex items-center gap-2">
      <span className="max-w-[12rem] truncate text-sm" title={user.email}>
        {user.email}
      </span>
      <LogoutButton className="min-h-11 rounded-md border border-current px-3 py-2 font-medium hover:bg-crimson-dark focus-visible:outline-2 focus-visible:outline-white" />
    </div>
  );
}
