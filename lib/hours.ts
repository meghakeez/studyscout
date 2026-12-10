// Open-now, closes-at and next-opening helpers. Always use Pullman time, not the device's.
import type { DayHours, DayKey, Location } from "@/data/locations";

export const TIME_ZONE = "America/Los_Angeles";

export const DAY_KEYS: DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

export const DAY_NAMES: Record<DayKey, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

const SHORT_DAY_NAMES: Record<DayKey, string> = {
  mon: "Mon",
  tue: "Tue",
  wed: "Wed",
  thu: "Thu",
  fri: "Fri",
  sat: "Sat",
  sun: "Sun",
};

/** Minutes before closing that count as "closing soon". */
export const CLOSING_SOON_MINUTES = 60;

const MINUTES_PER_DAY = 24 * 60;

export type PullmanTime = { day: DayKey; minutes: number }; // minutes since midnight

export type OpenStatus =
  | { state: "open"; closesAt: string; minutesLeft: number }
  | { state: "closed"; nextOpen: string | null } // null = next opening unknown
  | { state: "unknown" };

/** The weekday and time of day in Pullman for the given moment. */
export function getPullmanTime(date: Date = new Date()): PullmanTime {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  const day = get("weekday").slice(0, 3).toLowerCase() as DayKey;
  const minutes = Number(get("hour")) * 60 + Number(get("minute"));
  return { day, minutes };
}

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/** "07:30" -> "7:30 AM", "22:00" -> "10 PM", "00:00" -> "12 AM". */
export function formatTime(time: string): string {
  const total = toMinutes(time) % MINUTES_PER_DAY;
  const hours24 = Math.floor(total / 60);
  const minutes = total % 60;
  const suffix = hours24 < 12 ? "AM" : "PM";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return minutes === 0
    ? `${hours12} ${suffix}`
    : `${hours12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

/** Text for one row of the weekly hours table. */
export function formatDayHours(hours: DayHours): string {
  if (hours === null) return "Unknown, check before you go";
  if (hours === "closed") return "Closed";
  return `${formatTime(hours.open)} – ${formatTime(hours.close)}`;
}

/** A day's open span in minutes. A close at or before the open time means after midnight. */
function span(hours: { open: string; close: string }) {
  const open = toMinutes(hours.open);
  let close = toMinutes(hours.close);
  if (close <= open) close += MINUTES_PER_DAY;
  return { open, close };
}

function shiftDay(day: DayKey, offset: number): DayKey {
  const index = DAY_KEYS.indexOf(day);
  return DAY_KEYS[(((index + offset) % 7) + 7) % 7];
}

/** Whether the location is open at the given moment, when it closes, or when it next opens. */
export function getOpenStatus(location: Location, date: Date = new Date()): OpenStatus {
  const { day, minutes } = getPullmanTime(date);
  const today = location.hours[day];

  // Still open from yesterday's late-night hours?
  const yesterday = location.hours[shiftDay(day, -1)];
  if (yesterday && yesterday !== "closed") {
    const { close } = span(yesterday);
    if (close > MINUTES_PER_DAY && minutes < close - MINUTES_PER_DAY) {
      return {
        state: "open",
        closesAt: formatTime(yesterday.close),
        minutesLeft: close - MINUTES_PER_DAY - minutes,
      };
    }
  }

  if (today === null) return { state: "unknown" };

  if (today !== "closed") {
    const { open, close } = span(today);
    if (minutes >= open && minutes < close) {
      return { state: "open", closesAt: formatTime(today.close), minutesLeft: close - minutes };
    }
    if (minutes < open) {
      return { state: "closed", nextOpen: formatTime(today.open) };
    }
  }

  return { state: "closed", nextOpen: getNextOpening(location, day) };
}

/** The next opening after today, like "Tue 7 AM". null if an unknown day comes first. */
function getNextOpening(location: Location, today: DayKey): string | null {
  for (let offset = 1; offset <= 7; offset++) {
    const day = shiftDay(today, offset);
    const hours = location.hours[day];
    if (hours === null) return null;
    if (hours === "closed") continue;
    const label = offset === 1 ? "tomorrow" : SHORT_DAY_NAMES[day];
    return `${label} ${formatTime(hours.open)}`;
  }
  return null;
}

/** Short badge text for a status, like "Open until 9 PM" or "Closes in 45 min". */
export function describeStatus(status: OpenStatus): string {
  switch (status.state) {
    case "open":
      return status.minutesLeft <= CLOSING_SOON_MINUTES
        ? `Closes in ${status.minutesLeft} min`
        : `Open until ${status.closesAt}`;
    case "closed":
      return status.nextOpen ? `Closed now · opens ${status.nextOpen}` : "Closed now";
    case "unknown":
      return "Hours unknown, check before you go";
  }
}
