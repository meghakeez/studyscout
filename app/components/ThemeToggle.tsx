"use client";

import { useSyncExternalStore } from "react";

type Theme = "light" | "dark";

// The theme lives on <html class="dark">. The inline script in layout.tsx sets it before paint.
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function getTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function setTheme(next: Theme) {
  document.documentElement.classList.toggle("dark", next === "dark");
  try {
    localStorage.setItem("theme", next);
  } catch {
    // Storage can be blocked (private mode); the toggle still works for this visit.
  }
  listeners.forEach((listener) => listener());
}

export default function ThemeToggle() {
  // On the server there is no theme yet, so render a neutral button until the browser takes over.
  const theme = useSyncExternalStore<Theme | null>(subscribe, getTheme, () => null);

  const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      aria-label={label}
      title={label}
      className="rounded-md px-3 py-2 text-lg leading-none hover:bg-crimson-dark focus-visible:outline-2 focus-visible:outline-white"
    >
      <span aria-hidden="true">{theme === "dark" ? "☀️" : "🌙"}</span>
    </button>
  );
}
