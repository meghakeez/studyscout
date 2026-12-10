"use client";

import { useActionState, useState } from "react";
import { authenticate, type AuthMode, type AuthState } from "./actions";

const inputClass =
  "mt-1 block w-full rounded-lg border bg-background px-3 py-3 text-base text-foreground placeholder:text-muted focus:outline-2 focus:outline-offset-1 focus:outline-muted";

export default function LoginForm({ next }: { next: string }) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [state, formAction, pending] = useActionState<AuthState, FormData>(authenticate, {});
  // Hide an old error once the student switches between Log in and Sign up.
  const [errorMode, setErrorMode] = useState<AuthMode | null>(null);
  const error = errorMode === mode ? state.error : undefined;
  const errorField = error ? state.field : undefined;

  const isSignup = mode === "signup";

  return (
    <div className="rounded-xl border border-line bg-surface p-5 shadow-sm sm:p-6">
      <div role="group" aria-label="Log in or sign up" className="grid grid-cols-2 gap-1 rounded-lg bg-chip p-1">
        {(["login", "signup"] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => setMode(m)}
            className={`min-h-11 rounded-md px-3 py-2 text-base font-medium transition-colors focus-visible:outline-2 focus-visible:outline-accent-text ${
              mode === m ? "bg-surface text-accent-text shadow-sm" : "text-muted hover:text-foreground"
            }`}
          >
            {m === "login" ? "Log in" : "Sign up"}
          </button>
        ))}
      </div>

      <form action={formAction} onSubmit={() => setErrorMode(mode)} noValidate className="mt-5 space-y-4">
        <input type="hidden" name="mode" value={mode} />
        <input type="hidden" name="next" value={next} />

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-foreground">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="name@wsu.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={errorField === "email"}
            aria-describedby={error ? "auth-error" : undefined}
            className={`${inputClass} ${errorField === "email" ? "border-crimson" : "border-line"}`}
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-foreground">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={isSignup ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={errorField === "password"}
              aria-describedby={[isSignup ? "password-hint" : "", error ? "auth-error" : ""].join(" ").trim() || undefined}
              className={`${inputClass} pr-20 ${errorField === "password" ? "border-crimson" : "border-line"}`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-1 my-1 min-w-14 rounded-md px-2 text-sm font-medium text-accent-text hover:bg-chip focus-visible:outline-2 focus-visible:outline-accent-text"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          {isSignup && (
            <p id="password-hint" className="mt-1 text-sm text-muted">
              At least 6 characters.
            </p>
          )}
        </div>

        {error && (
          <p
            id="auth-error"
            role="alert"
            className="rounded-lg border border-crimson bg-background px-3 py-2 text-sm font-medium text-accent-text"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="min-h-12 w-full rounded-lg bg-crimson px-4 py-3 text-base font-semibold text-white hover:bg-crimson-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text disabled:opacity-70"
        >
          {pending ? (isSignup ? "Creating account…" : "Logging in…") : isSignup ? "Create account" : "Log in"}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-muted">
        {isSignup ? "Already have an account? " : "New to StudyScout? "}
        <button
          type="button"
          onClick={() => setMode(isSignup ? "login" : "signup")}
          className="min-h-11 font-medium text-accent-text underline underline-offset-2 hover:no-underline"
        >
          {isSignup ? "Log in" : "Sign up"}
        </button>
      </p>
    </div>
  );
}
