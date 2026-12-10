import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";
import { FavoritesProvider } from "./components/FavoritesProvider";
import { getFavoriteState } from "@/lib/favorites";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}if(t==="dark")document.documentElement.classList.add("dark")}catch(e){}})();`;

export const metadata: Metadata = {
  title: "StudyScout",
  description: "Find a WSU study spot that fits how you like to study.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // Start the login + saved spots lookup without waiting for it. Each heart waits on its own.
  const favorites = getFavoriteState();
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Apply the saved theme (or the device setting) before the page paints, to avoid a flash. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        {/* Keyboard users can jump past the header. Hidden until it gets focus. */}
        <a
          href="#main"
          className="sr-only rounded-md bg-surface font-medium text-accent-text shadow-lg focus:not-sr-only focus:fixed focus:left-4 focus:top-2 focus:z-50 focus:px-4 focus:py-3 focus:outline-2 focus:outline-offset-2 focus:outline-accent-text"
        >
          Skip to main content
        </a>
        <SiteHeader />
        <FavoritesProvider state={favorites}>
          <main id="main" tabIndex={-1} className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 focus:outline-none sm:py-8">
            {children}
          </main>
        </FavoritesProvider>
        <SiteFooter />
      </body>
    </html>
  );
}
