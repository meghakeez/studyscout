// Find a Spot ranking (PLAN.md section 7). Pure functions, no React.
// The result depends on the current time, so call it in the browser, never during prerender.
import type { Level, Location } from "@/data/locations";
import { getOpenStatus } from "./hours";

export type NoiseChoice = Level | "Any";
export type CrowdChoice = Level | "Any";
export type OutletChoice = Level | "Any"; // a minimum: "Moderate" also accepts High
export type StudyChoice = "Individual" | "Group" | "Any";
export type Duration = 1 | 2 | 3 | 4; // 4 = "4+ hours"

export interface Filters {
  noise: NoiseChoice;
  crowd: CrowdChoice;
  wifi: boolean; // Wi-Fi needed
  outlets: OutletChoice;
  studyType: StudyChoice;
  duration: Duration;
  includeClosingSoon: boolean;
}

export const DEFAULT_FILTERS: Filters = {
  noise: "Any",
  crowd: "Any",
  wifi: false,
  outlets: "Any",
  studyType: "Any",
  duration: 2,
  includeClosingSoon: false,
};

/** One criterion checked against one location. "unknown" never hides a location. */
export type CheckState = "met" | "missed" | "unknown";

export interface Check {
  key: "noise" | "crowd" | "wifi" | "outlets" | "studyType" | "hours";
  state: CheckState;
  /** Short chip text, like "Low noise", "Outlets: Low" or "Closes 5 PM". */
  label: string;
  /** Hard filters remove a location from the normal results when missed. */
  hard: boolean;
}

export interface RankedLocation {
  location: Location;
  checks: Check[];
  score: number;
  metCount: number;
}

export type RankingResult =
  /** Every location in `results` meets every chosen criterion (unknowns allowed) or passes the hard filters. */
  | { mode: "match"; results: RankedLocation[] }
  /** Nothing meets everything: locations that meet at least one criterion. */
  | { mode: "fallback"; results: RankedLocation[] }
  /** Nothing meets any criterion. */
  | { mode: "none"; results: []; everythingClosed: boolean };

const LEVEL_ORDER = { Low: 0, Moderate: 1, High: 2 } as const;

function durationText(hours: Duration) {
  return hours === 4 ? "4+ hrs" : `${hours} hr${hours === 1 ? "" : "s"}`;
}

/** Checks for the chosen criteria only. "Any" choices add no check. */
export function checkLocation(location: Location, filters: Filters, now: Date): Check[] {
  const checks: Check[] = [];

  if (filters.noise !== "Any") {
    const exact = location.noise === filters.noise;
    checks.push({
      key: "noise",
      state: exact ? "met" : "missed",
      label: exact ? `${location.noise} noise` : `Noise: ${location.noise}`,
      hard: false,
    });
  }

  if (filters.crowd !== "Any") {
    const ok = LEVEL_ORDER[location.crowd] <= LEVEL_ORDER[filters.crowd];
    checks.push({
      key: "crowd",
      state: ok ? "met" : "missed",
      label: ok ? `${location.crowd} crowd` : `Crowd: ${location.crowd}`,
      hard: false,
    });
  }

  if (filters.wifi) {
    checks.push({
      key: "wifi",
      state: location.wifi === null ? "unknown" : location.wifi ? "met" : "missed",
      label: location.wifi === null ? "Wi-Fi unknown" : location.wifi ? "Wi-Fi" : "No Wi-Fi",
      hard: true,
    });
  }

  if (filters.outlets !== "Any") {
    const level = location.outlets;
    checks.push({
      key: "outlets",
      state:
        level === null
          ? "unknown"
          : LEVEL_ORDER[level] >= LEVEL_ORDER[filters.outlets]
            ? "met"
            : "missed",
      label: level === null ? "Outlets unknown" : `Outlets: ${level}`,
      hard: true,
    });
  }

  if (filters.studyType !== "Any") {
    const ok = location.studyType === filters.studyType || location.studyType === "Both";
    checks.push({
      key: "studyType",
      state: ok ? "met" : "missed",
      label: ok ? `${filters.studyType} study` : `${location.studyType} only`,
      hard: false,
    });
  }

  // Hours are always checked: open now, and still open when the chosen duration is over.
  const status = getOpenStatus(location, now);
  const needed = filters.duration * 60;
  if (status.state === "unknown") {
    checks.push({ key: "hours", state: "unknown", label: "Hours unknown", hard: true });
  } else if (status.state === "closed") {
    checks.push({ key: "hours", state: "missed", label: "Closed now", hard: true });
  } else if (status.minutesLeft >= needed) {
    checks.push({
      key: "hours",
      state: "met",
      label: `Open ${durationText(filters.duration)}`,
      hard: true,
    });
  } else {
    checks.push({
      key: "hours",
      state: "missed",
      label: `Closes ${status.closesAt}`,
      hard: true,
    });
  }

  return checks;
}

/** Soft score from section 7. Unknown values add nothing. */
export function scoreLocation(location: Location, filters: Filters): number {
  let score = 0;
  if (filters.noise !== "Any") {
    const diff = Math.abs(LEVEL_ORDER[location.noise] - LEVEL_ORDER[filters.noise]);
    if (diff === 0) score += 3;
    else if (diff === 1) score += 1;
  }
  if (filters.crowd !== "Any") {
    const diff = LEVEL_ORDER[location.crowd] - LEVEL_ORDER[filters.crowd];
    if (diff === 0) score += 3;
    else if (diff < 0) score += 2;
  }
  if (filters.studyType !== "Any") {
    if (location.studyType === filters.studyType || location.studyType === "Both") score += 2;
  }
  if (filters.outlets !== "Any" && location.outlets !== null) {
    if (LEVEL_ORDER[location.outlets] >= LEVEL_ORDER[filters.outlets]) score += 2;
  }
  return score;
}

const byScoreThenName = (a: RankedLocation, b: RankedLocation) =>
  b.score - a.score || a.location.name.localeCompare(b.location.name);

/** Whether a hard-filter miss is only "closes before the duration ends". */
function isClosingSoonMiss(check: Check) {
  return check.key === "hours" && check.state === "missed" && check.label !== "Closed now";
}

export function rankLocations(
  locations: Location[],
  filters: Filters,
  now: Date = new Date(),
): RankingResult {
  const all: RankedLocation[] = locations.map((location) => {
    const checks = checkLocation(location, filters, now);
    return {
      location,
      checks,
      score: scoreLocation(location, filters),
      metCount: checks.filter((check) => check.state === "met").length,
    };
  });

  const passesHard = (item: RankedLocation) =>
    item.checks.every(
      (check) =>
        !check.hard ||
        check.state !== "missed" ||
        (filters.includeClosingSoon && isClosingSoonMiss(check)),
    );
  const meetsEverything = (item: RankedLocation) =>
    item.checks.every((check) => check.state !== "missed");

  // Normal results: everything that passes the hard filters, as long as at least one
  // location meets every chosen criterion.
  const passing = all.filter(passesHard);
  if (passing.some(meetsEverything)) {
    // Places let in by "Include places closing soon" miss the hours check, so they sort lower.
    return {
      mode: "match",
      results: passing.sort((a, b) => b.score - a.score || b.metCount - a.metCount || byScoreThenName(a, b)),
    };
  }

  // Fallback: anything that meets at least one criterion. Unknowns count, so no location
  // is hidden only because its data is missing.
  const partial = all.filter((item) =>
    item.checks.some((check) => check.state === "met" || check.state === "unknown"),
  );
  if (partial.length > 0) {
    return {
      mode: "fallback",
      results: partial.sort((a, b) => b.metCount - a.metCount || byScoreThenName(a, b)),
    };
  }

  const everythingClosed = all.every((item) =>
    item.checks.some((check) => check.key === "hours" && check.state === "missed"),
  );
  return { mode: "none", results: [], everythingClosed };
}

// --- URL helpers, so filters survive the back button and can be shared. ---

const NOISE_CHOICES: NoiseChoice[] = ["Any", "Low", "Moderate", "High"];
const CROWD_CHOICES: CrowdChoice[] = ["Any", "Low", "Moderate", "High"];
const OUTLET_CHOICES: OutletChoice[] = ["Any", "Low", "Moderate", "High"];
const STUDY_CHOICES: StudyChoice[] = ["Any", "Individual", "Group"];
const DURATIONS: Duration[] = [1, 2, 3, 4];

function pick<T extends string | number>(value: string | null, options: T[], fallback: T): T {
  return options.find((option) => String(option) === value) ?? fallback;
}

export function filtersFromParams(params: URLSearchParams): Filters {
  return {
    noise: pick(params.get("noise"), NOISE_CHOICES, DEFAULT_FILTERS.noise),
    crowd: pick(params.get("crowd"), CROWD_CHOICES, DEFAULT_FILTERS.crowd),
    wifi: params.get("wifi") === "1",
    outlets: pick(params.get("outlets"), OUTLET_CHOICES, DEFAULT_FILTERS.outlets),
    studyType: pick(params.get("type"), STUDY_CHOICES, DEFAULT_FILTERS.studyType),
    duration: pick(params.get("hours"), DURATIONS, DEFAULT_FILTERS.duration),
    includeClosingSoon: params.get("soon") === "1",
  };
}

export function filtersToParams(filters: Filters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.noise !== "Any") params.set("noise", filters.noise);
  if (filters.crowd !== "Any") params.set("crowd", filters.crowd);
  if (filters.wifi) params.set("wifi", "1");
  if (filters.outlets !== "Any") params.set("outlets", filters.outlets);
  if (filters.studyType !== "Any") params.set("type", filters.studyType);
  if (filters.duration !== DEFAULT_FILTERS.duration) params.set("hours", String(filters.duration));
  if (filters.includeClosingSoon) params.set("soon", "1");
  return params;
}
