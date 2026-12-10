import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import LogoutButton from "@/app/components/LogoutButton";
import { safeNext } from "@/lib/safeNext";
import { getCurrentUser } from "@/lib/supabase/server";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Log in · StudyScout",
  description: "Log in or sign up to save your favorite WSU study spots.",
};

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <div className="mx-auto w-full max-w-md">
      <h1 className="text-3xl font-bold tracking-tight text-accent-text sm:text-4xl">Log in or sign up</h1>
      <p className="mt-2 text-base text-muted">Save your favorite study spots and find them on any device.</p>
      <div className="mt-6">
        {/* Reads the login cookie and the ?next= link, so it renders per request. */}
        <Suspense
          fallback={
            <div role="status" className="h-96 animate-pulse rounded-xl border border-line bg-surface">
              <span className="sr-only">Loading…</span>
            </div>
          }
        >
          <LoginContent searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function LoginContent({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { next } = await searchParams;
  const nextPath = safeNext(next);
  const user = await getCurrentUser();

  if (user) {
    return (
      <div className="rounded-xl border border-line bg-surface p-5 shadow-sm sm:p-6">
        <p className="text-base text-foreground">
          You&apos;re logged in as <strong className="break-words">{user.email}</strong>.
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Link
            href={nextPath}
            className="flex min-h-12 flex-1 items-center justify-center rounded-lg bg-crimson px-4 py-3 text-base font-semibold text-white hover:bg-crimson-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
          >
            {nextPath === "/" ? "Go to the directory" : "Continue"}
          </Link>
          <LogoutButton
            next="/"
            className="min-h-12 w-full flex-1 rounded-lg border border-line px-4 py-3 text-base font-medium text-foreground hover:bg-chip focus-visible:outline-2 focus-visible:outline-accent-text"
          />
        </div>
      </div>
    );
  }

  return <LoginForm next={nextPath} />;
}
