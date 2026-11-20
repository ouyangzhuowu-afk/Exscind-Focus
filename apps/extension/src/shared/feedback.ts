import type { TempPauseFeedbackPayload } from "@aegis/core";

export function normalizeDomain(host: string): string {
  return host.toLowerCase().replace(/^www\./, "");
}

export function normalizePage(url: string): { host: string; path: string } | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    let path = parsed.pathname;
    if (path.length > 1 && path.endsWith("/")) path = path.replace(/\/+$/, "");
    return { host: parsed.hostname.toLowerCase(), path };
  } catch {
    return null;
  }
}

export interface PauseFeedbackInput {
  optIn: boolean;
  domain: string;
  pageType: string;
  ruleId: string;
  ruleVersion: string;
  dayBucket: string;
}

/**
 * Returns a payload only when the user explicitly opted in.
 * The default-unchecked box must pass `optIn: false` and produce no body.
 */
export function buildTempPauseFeedback(
  input: PauseFeedbackInput,
): TempPauseFeedbackPayload | null {
  if (!input.optIn) return null;
  return {
    domain: normalizeDomain(input.domain),
    pageType: input.pageType,
    ruleId: input.ruleId,
    ruleVersion: input.ruleVersion,
    event: "temp_pause",
    dayBucket: input.dayBucket,
  };
}
