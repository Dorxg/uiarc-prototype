/** Tiny className joiner — Rare UI / shadcn `cn` without extra deps. */
export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}
