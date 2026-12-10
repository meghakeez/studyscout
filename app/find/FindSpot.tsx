"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { locations } from "@/data/locations";
import {
  DEFAULT_FILTERS,
  filtersFromParams,
  filtersToParams,
  rankLocations,
  type Filters,
} from "@/lib/ranking";
import LocationCard from "../components/LocationCard";
import MatchChips from "../components/MatchChips";
import { AlertIcon } from "../components/icons";
import { useNow } from "../components/useMinute";

type Option<T> = { value: T; label: string };

function Segmented<T extends string | number | boolean>({
  name,
  legend,
  options,
  value,
  onChange,
  columns,
}: {
  name: string;
  legend: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  columns: string;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">{legend}</legend>
      <div className={`grid gap-2 ${columns}`}>
        {options.map((option) => {
          const id = `${name}-${String(option.value)}`;
          return (
            <div key={id}>
              <input
                type="radio"
                id={id}
                name={name}
                className="peer sr-only"
                checked={option.value === value}
                onChange={() => onChange(option.value)}
              />
              <label
                htmlFor={id}
                className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface px-2 text-center text-sm font-medium text-foreground transition hover:border-crimson peer-checked:border-crimson peer-checked:bg-crimson peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-accent-text peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background"
              >
                {option.label}
              </label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

function FilterForm({
  filters,
  onChange,
  onClear,
  resultCount,
}: {
  filters: Filters;
  onChange: (next: Partial<Filters>) => void;
  onClear: () => void;
  resultCount: number | null;
}) {
  return (
    <form
      aria-label="Study preferences"
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-col gap-5 rounded-xl border border-line bg-surface p-4 shadow-sm sm:p-5"
    >
      <Segmented
        name="noise"
        legend="Noise"
        columns="grid-cols-4"
        value={filters.noise}
        onChange={(noise) => onChange({ noise })}
        options={[
          { value: "Low", label: "Low" },
          { value: "Moderate", label: "Moderate" },
          { value: "High", label: "High" },
          { value: "Any", label: "Any" },
        ]}
      />
      <Segmented
        name="crowd"
        legend="Crowd"
        columns="grid-cols-4"
        value={filters.crowd}
        onChange={(crowd) => onChange({ crowd })}
        options={[
          { value: "Low", label: "Low" },
          { value: "Moderate", label: "Moderate" },
          { value: "High", label: "High" },
          { value: "Any", label: "Any" },
        ]}
      />
      <Segmented
        name="wifi"
        legend="Wi-Fi"
        columns="grid-cols-2"
        value={filters.wifi}
        onChange={(wifi) => onChange({ wifi })}
        options={[
          { value: true, label: "Needed" },
          { value: false, label: "Not needed" },
        ]}
      />
      <Segmented
        name="outlets"
        legend="Power outlets"
        columns="grid-cols-4"
        value={filters.outlets}
        onChange={(outlets) => onChange({ outlets })}
        options={[
          { value: "Low", label: "Low" },
          { value: "Moderate", label: "Moderate" },
          { value: "High", label: "High" },
          { value: "Any", label: "Any" },
        ]}
      />
      <Segmented
        name="studyType"
        legend="Study type"
        columns="grid-cols-3"
        value={filters.studyType}
        onChange={(studyType) => onChange({ studyType })}
        options={[
          { value: "Individual", label: "Individual" },
          { value: "Group", label: "Group" },
          { value: "Any", label: "Any" },
        ]}
      />
      <Segmented
        name="duration"
        legend="How long will you stay?"
        columns="grid-cols-4"
        value={filters.duration}
        onChange={(duration) => onChange({ duration })}
        options={[
          { value: 1, label: "1 hr" },
          { value: 2, label: "2 hrs" },
          { value: 3, label: "3 hrs" },
          { value: 4, label: "4+ hrs" },
        ]}
      />

      <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg border border-line px-3 py-2">
        <span className="text-sm">
          <span className="font-semibold">Include places closing soon</span>
          <span className="block text-muted">Places that close before your time is up</span>
        </span>
        <input
          type="checkbox"
          checked={filters.includeClosingSoon}
          onChange={(event) => onChange({ includeClosingSoon: event.target.checked })}
          className="h-5 w-5 shrink-0 accent-crimson"
        />
      </label>

      <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
        {/* On phones the results sit below the form, so give a quick way down to them. */}
        <a
          href="#results"
          className="flex min-h-11 flex-1 items-center justify-center rounded-lg bg-crimson px-4 font-medium text-white hover:bg-crimson-dark lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
        >
          {resultCount === null ? "See results" : `See ${resultCount} result${resultCount === 1 ? "" : "s"}`}
        </a>
        <button
          type="button"
          onClick={onClear}
          className="min-h-11 flex-1 rounded-lg border border-line px-4 font-medium text-foreground hover:border-crimson hover:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
        >
          Clear filters
        </button>
      </div>
    </form>
  );
}

export default function FindSpot() {
  const searchParams = useSearchParams();
  // Start from the URL, then keep the choices in state so quick taps never read stale values.
  const [filters, setFilterState] = useState<Filters>(() =>
    filtersFromParams(new URLSearchParams(searchParams.toString())),
  );
  const now = useNow();

  // Mirror the filters into the URL so the back button and shared links restore them.
  function setFilters(next: Filters) {
    setFilterState(next);
    const query = filtersToParams(next).toString();
    const path = window.location.pathname;
    window.history.replaceState(null, "", query ? `${path}?${query}` : path);
  }

  const ranking = now === null ? null : rankLocations(locations, filters, now);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[20rem_1fr] lg:items-start">
      <div className="lg:sticky lg:top-4">
        <FilterForm
          filters={filters}
          onChange={(next) => setFilters({ ...filters, ...next })}
          onClear={() => setFilters(DEFAULT_FILTERS)}
          resultCount={ranking ? ranking.results.length : null}
        />
      </div>

      <section id="results" aria-labelledby="results-heading" className="scroll-mt-4">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="results-heading" className="text-2xl font-bold tracking-tight">
            Results
          </h2>
          <p className="text-sm text-muted" aria-live="polite">
            {ranking === null
              ? "Checking hours…"
              : `${ranking.results.length} of ${locations.length} spots · times in Pullman time`}
          </p>
        </div>

        {ranking === null ? (
          <p className="rounded-xl border border-line bg-surface p-6 text-center text-muted">
            Checking which spots are open…
          </p>
        ) : ranking.mode === "none" ? (
          <div className="rounded-xl border border-line bg-surface p-6 text-center">
            <p className="text-lg font-semibold">No spots match your choices.</p>
            <p className="mt-1 text-muted">
              {ranking.everythingClosed
                ? "Nothing is open for that long right now. Try a shorter stay or changing a filter."
                : "Try changing a filter."}
            </p>
            <button
              type="button"
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="mt-4 min-h-11 rounded-lg bg-crimson px-5 font-medium text-white hover:bg-crimson-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <>
            {ranking.mode === "fallback" && (
              <p
                role="status"
                className="mb-4 flex items-start gap-2 rounded-lg bg-soon-bg px-4 py-3 text-sm font-medium text-soon-text"
              >
                <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
                No spot matches everything. Here are places that match some of your choices.
              </p>
            )}
            <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {ranking.results.map((item, index) => (
                <li key={item.location.id} className="flex">
                  <LocationCard location={item.location}>
                    <div>
                      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
                        #{index + 1} · matches {item.metCount} of {item.checks.length}
                      </p>
                      <MatchChips checks={item.checks} />
                    </div>
                  </LocationCard>
                </li>
              ))}
            </ol>
          </>
        )}
        <p className="mt-6 text-center text-sm text-muted">
          Hours are for the regular semester and may change during breaks and finals.
        </p>
      </section>
    </div>
  );
}
