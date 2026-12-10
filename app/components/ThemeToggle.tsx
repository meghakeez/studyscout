"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { headerButtonClass } from "./headerStyles";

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

/** The saved choice, or the device setting on a first visit. */
function savedTheme(): Theme {
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Storage blocked: fall back to the device setting.
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export default function ThemeToggle() {
  // On the server there is no theme yet, so render a neutral button until the browser takes over.
  const theme = useSyncExternalStore<Theme | null>(subscribe, getTheme, () => null);

  // Not-found pages are rebuilt in the browser, which wipes the class the inline script set.
  // Put the saved theme back before the page paints.
  useLayoutEffect(() => {
    const wanted = savedTheme();
    if (getTheme() !== wanted) {
      document.documentElement.classList.toggle("dark", wanted === "dark");
      listeners.forEach((listener) => listener());
    }
  }, []);

  const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      aria-label={label}
      title={label}
      className={`${headerButtonClass} text-lg leading-none`}
    >
      <span aria-hidden="true">{theme === "dark" ? "☀️" : "🌙"}</span>
    </button>
  );
}
