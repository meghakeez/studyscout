/**
 * Where to send someone after they log in. Only paths on this site are allowed
 * (no "//evil.com" or full URLs), and never back to /login itself.
 */
export function safeNext(value: unknown): string {
  if (typeof value !== "string") return "/";
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return "/";
  if (value === "/login" || value.startsWith("/login?") || value.startsWith("/login/")) return "/";
  return value;
}
