import type { Metadata } from "next";
import { Suspense } from "react";
import { FindSkeleton } from "@/app/components/Skeletons";
import FindSpot from "./FindSpot";

export const metadata: Metadata = {
  title: "Find a Spot · StudyScout",
  description: "Pick your study preferences and get a ranked list of WSU study spots.",
};

export default function FindPage() {
  return (
    <>
      <section className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-accent-text sm:text-4xl">Find a Spot</h1>
        <p className="mt-2 max-w-2xl text-base text-muted">
          Tell us how you like to study. The best matches come first, and each card shows what it
          meets (✓) and misses (✗).
        </p>
      </section>
      {/* Filters live in the URL and results depend on the current time, so this part renders in the browser. */}
      <Suspense fallback={<FindSkeleton />}>
        <FindSpot />
      </Suspense>
    </>
  );
}
