// Turns API values into what the checker shows. Pure functions, no React.
import type { HistoryEntry } from "./types";

export type Tone = "safe" | "caution" | "danger" | "neutral";

// The ONE place that maps a safety rating phrase to a visual state.
// Matched after trim, ignoring case. Anything else is neutral grey with the
// raw text, so an unexpected value is never shown as safe.
const PHRASE_TO_TONE: Record<string, Exclude<Tone, "neutral">> = {
  "safe to open": "safe",
  "proceed with caution": "caution",
  "do not open": "danger",
};

// How each rating is shown: always in capitals.
const TONE_LABEL = {
  safe: "SAFE TO OPEN",
  caution: "PROCEED WITH CAUTION",
  danger: "DO NOT OPEN",
} as const;

export function ratingState(value: unknown): { tone: Tone; label: string } {
  const raw = String(value ?? "").trim();
  const tone = PHRASE_TO_TONE[raw.toLowerCase()];
  return tone ? { tone, label: TONE_LABEL[tone] } : { tone: "neutral", label: raw || "Unknown" };
}

// Full class names, so Tailwind can see them.
export const TONE_CLASS: Record<Tone, string> = {
  safe: "bg-safe-bg text-safe-fg",
  caution: "bg-caution-bg text-caution-fg",
  danger: "bg-danger-bg text-danger-fg",
  neutral: "bg-neutral-bg text-neutral-fg",
};

const SEVERITY_CLASS: Record<string, string> = {
  HIGH: "bg-severity-high-bg text-severity-high-fg",
  MEDIUM: "bg-severity-medium-bg text-severity-medium-fg",
  LOW: "bg-severity-low-bg text-severity-low-fg",
  INFORMATIONAL: "bg-severity-info-bg text-severity-info-fg",
};

// Severity chips show the raw value (HIGH, MEDIUM, LOW, INFORMATIONAL).
export function severityStyle(value: unknown): { label: string; className: string } {
  const label = String(value ?? "").trim();
  return { label, className: SEVERITY_CLASS[label.toUpperCase()] ?? SEVERITY_CLASS.LOW };
}

// What a history row says about its result.
export function historyOutcome(item: HistoryEntry): { words: string; tone: Tone; verdict: string | null } {
  if (item.kind === "url") {
    return item.found === true
      ? { words: "FOUND", tone: "danger", verdict: null }
      : { words: "NOT FOUND", tone: "neutral", verdict: null };
  }
  const { tone, label } = ratingState(item.safetyRating);
  return { words: label, tone, verdict: item.verdict };
}

// What a history row shows for what was checked. For emails, `input` is the
// sender address, which can be empty.
export function historyInput(item: HistoryEntry): string {
  const input = (item.input ?? "").trim();
  return input || (item.kind === "email" ? "No sender address" : "");
}

export function formatWhen(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}
