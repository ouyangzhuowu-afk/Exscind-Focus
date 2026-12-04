import { shiftLedgerDate, type CopyLocale, type DailyLedgerEntry, type LicenseTier } from "@aegis/core";
import { officialSiteUrl } from "./endpoints";

export type ReviewPromptStatus = "pending" | "rated" | "dismissed";

export const CHROME_STORE_REVIEW_URL =
  "https://chromewebstore.google.com/detail/exscind/jljohpnngjgchmabmaofcconaeppkhno/reviews";
export const EDGE_STORE_REVIEW_URL =
  "https://microsoftedge.microsoft.com/addons/detail/exscind-%E5%89%94%E5%88%83/hkdnibigpfifkodjpimdhiinnkgjjoim";

export const REVIEW_MIN_COMPLETED_LOCKS = 3;
export const REVIEW_MIN_ACTIVE_DAYS = 5;
export const TRIAL_REMINDER_MAX_DAYS = 2;

export function storeReviewUrl(userAgent?: string): string {
  const ua = userAgent ?? (typeof navigator !== "undefined" ? navigator.userAgent : "");
  return /Edg\//.test(ua) ? EDGE_STORE_REVIEW_URL : CHROME_STORE_REVIEW_URL;
}

export function buildUninstallUrl(locale: CopyLocale, version: string, siteBase?: string): string {
  const base = (siteBase ?? officialSiteUrl()).trim().replace(/\/+$/, "");
  const trimmedVersion = version.trim();
  const safeVersion = /^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$/.test(trimmedVersion)
    ? trimmedVersion
    : "1.9.0";
  const path = locale === "en-US" ? "/en/uninstall/" : "/uninstall/";
  return `${base}${path}?v=${encodeURIComponent(safeVersion)}`;
}

export function pricingPageUrl(locale: CopyLocale, siteBase?: string): string {
  const base = (siteBase ?? officialSiteUrl()).trim().replace(/\/+$/, "");
  return locale === "en-US" ? `${base}/en/#pricing` : `${base}/#pricing`;
}

export function countActiveDays(days: readonly DailyLedgerEntry[]): number {
  let count = 0;
  for (const day of days) {
    if (day.purifiedVisits > 0 || day.focusMinutes > 0 || day.impulseResistedCount > 0) {
      count += 1;
    }
  }
  return count;
}

export function sumRecentHidden(
  days: readonly DailyLedgerEntry[],
  today: string,
  windowDays = 7,
): number {
  const start = shiftLedgerDate(today, -(Math.max(1, windowDays) - 1));
  let total = 0;
  for (const day of days) {
    if (day.date >= start && day.date <= today) {
      total += day.elementsHidden;
    }
  }
  return total;
}

export function shouldShowTrialEndingBanner(input: {
  readonly publicBeta: boolean;
  readonly licenseTier: LicenseTier;
  readonly trialActive: boolean;
  readonly trialDaysRemaining: number;
  readonly dismissed: boolean;
}): boolean {
  if (input.publicBeta) return false;
  if (input.licenseTier !== "free") return false;
  if (!input.trialActive) return false;
  if (input.dismissed) return false;
  return input.trialDaysRemaining > 0 && input.trialDaysRemaining <= TRIAL_REMINDER_MAX_DAYS;
}

export function shouldShowReviewNudge(input: {
  readonly locked: boolean;
  readonly reviewPromptStatus: ReviewPromptStatus;
  readonly completedFocusLocks: number;
  readonly activeDaysCount: number;
  readonly streakDays: number;
  readonly suppressForHigherPriority: boolean;
}): boolean {
  if (input.locked || input.suppressForHigherPriority) return false;
  if (input.reviewPromptStatus !== "pending") return false;
  return (
    input.completedFocusLocks >= REVIEW_MIN_COMPLETED_LOCKS ||
    input.activeDaysCount >= REVIEW_MIN_ACTIVE_DAYS ||
    input.streakDays >= REVIEW_MIN_ACTIVE_DAYS
  );
}
