/**
 * Shared Stage 0 contracts. Product rules live in docs/implementation-spec.md.
 * This module stays free of browser and network APIs.
 */

/** Preset sites. Any other host stays silent until the user enables a rule. */
export type SiteId =
  | "bilibili"
  | "youtube"
  | "zhihu"
  | "x"
  | "xiaohongshu"
  | "douyin"
  | "reddit"
  | "instagram"
  | "linkedin"
  | "tiktok";

/**
 * Acceptance routes plus one section fallback per site.
 * A matched preset host never stays unclassified: unknown paths use `*.section`.
 * `zhihu.home` covers `/` and `/hot`.
 * `zhihu.question` covers numeric `/question/*` and `zhuanlan`.
 * `x.explore` covers `/explore` and `/search`.
 * `xiaohongshu.explore` covers `/` and `/explore`.
 * `douyin.home` covers `/`, `/jingxuan`, `/discover`, and `/hot` on main hosts.
 */
export type PageRouteId =
  | "bilibili.home"
  | "bilibili.video"
  | "bilibili.dynamic"
  | "bilibili.search"
  | "bilibili.section"
  | "youtube.home"
  | "youtube.watch"
  | "youtube.shorts"
  | "youtube.search"
  | "youtube.section"
  | "zhihu.home"
  | "zhihu.question"
  | "zhihu.search"
  | "zhihu.section"
  | "x.home"
  | "x.status"
  | "x.explore"
  | "x.section"
  | "xiaohongshu.explore"
  | "xiaohongshu.note"
  | "xiaohongshu.search"
  | "xiaohongshu.section"
  | "douyin.home"
  | "douyin.video"
  | "douyin.search"
  | "douyin.section"
  | "reddit.home"
  | "reddit.post"
  | "reddit.search"
  | "reddit.section"
  | "instagram.home"
  | "instagram.reels"
  | "instagram.explore"
  | "instagram.section"
  | "linkedin.home"
  | "linkedin.jobs"
  | "linkedin.search"
  | "linkedin.section"
  | "tiktok.home"
  | "tiktok.video"
  | "tiktok.search"
  | "tiktok.section";

/** Scene switch. Each declarative rule belongs to exactly one. */
export const RULE_CATEGORIES = ["home", "section", "sidebar", "search", "nav"] as const;

export type RuleCategory = (typeof RULE_CATEGORIES)[number];

export type RuleStatus = "active" | "degraded";

/** Default save scope is `similar_path` (`/video/*`). */
export type RuleScope = "similar_path" | "current_page" | "site";

/**
 * Declarative rule-pack entry. CSS selectors only:
 * no `@import`, `url()`, or executable code. Schema v1.
 */
export interface DeclarativeRule {
  id: string;
  selector: string;
  /** RegExp source matched against the pathname. */
  routePattern: string;
  version: string;
  status: RuleStatus;
  scope: RuleScope;
  category: RuleCategory;
  hides: readonly string[];
  preserves: readonly string[];
  page?: PageRouteId;
}

export interface SiteRuleSet {
  siteId: SiteId;
  /** Host matchers, including split hosts such as `t.bilibili.com`. */
  hostPatterns: readonly string[];
  rules: readonly DeclarativeRule[];
}

export interface RulesManifest {
  schemaVersion: 1;
  version: string;
  sites: readonly SiteRuleSet[];
}

export type EssayTier = 50 | 150;

export interface EssayValidationResult {
  tier: EssayTier;
  /** Count after the three realtime filters. */
  effectiveCount: number;
  requiredCount: EssayTier;
  uniqueCount: number;
  /** 25 at the 50-word tier, 55 at the 150-word tier. */
  requiredUniqueCount: number;
  /**
   * Share of positions covered by a repeated 6-gram.
   * Reject only when this is strictly greater than 0.2.
   */
  repetitionRatio: number;
  accepted: boolean;
  /** Set when repetition or diversity fails. */
  message?: string;
}

/** 0 is Sunday, 6 is Saturday. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface FocusSchedule {
  id: string;
  weekdays: readonly Weekday[];
  /** Local `HH:mm`. An earlier `end` than `start` crosses midnight. */
  start: string;
  end: string;
  enabled: boolean;
}

export interface FocusLockState {
  /** Absolute end of the merged lock. Overlaps keep the later instant. */
  lockUntilMs: number | null;
  /** 10-minute release, including an extensions-tamper allow window. */
  releaseUntilMs: number | null;
  schedules: readonly FocusSchedule[];
  /** Schedules holding the lock. Those rows cannot be edited or deleted. */
  activeScheduleIds: readonly string[];
  /** Pro shares 2 emergency passes per month. Free stays at 0. */
  passesRemaining: number;
  unlocksToday: number;
  unlocksThisSchedule: number;
}

export type FocusUnlockMode =
  | "free_countdown"
  | "regular"
  | "emergency_pass"
  | "extensions_tamper";

export type IntentEngine = "l1" | "byok" | "on_device";

export type IntentEnforcementMode = "gentle" | "strict";

export interface IntentProfile {
  readonly positiveTerms: readonly string[];
  readonly negativeTerms: readonly string[];
  readonly allowedTopics: readonly string[];
  readonly blockedTopics: readonly string[];
  readonly dismissedTerms?: readonly string[];
  readonly expandedBy: "l1_only" | "ollama" | "byok";
}

export interface IntentSession {
  id: string;
  goal: string;
  exclude?: string;
  mode?: IntentEnforcementMode;
  startedAtMs: number;
  /** Free sessions end at most 45 minutes after `startedAtMs`. `null` means manual end. */
  endsAtMs: number | null;
  engine: IntentEngine;
  profile?: IntentProfile;
}

export interface IntentPageInput {
  hostname: string;
  /** Path only. Query strings are stripped before classification or BYOK. */
  pathname: string;
  title: string;
  metaDescription: string;
  /** First-screen plain text, capped at 500 characters. */
  firstScreenText: string;
}

export type IntentVerdictKind = "on_task" | "drift" | "uncertain";

export interface IntentVerdict {
  kind: IntentVerdictKind;
  engine: IntentEngine;
  /** L1 abstained. A higher engine may run only when the session allows it. */
  needsHigherTier: boolean;
}

/**
 * The only fields a remote BYOK request may contain.
 * Cookie, query, form, history, and raw HTML are out of the type on purpose.
 */
export interface ByokSanitizedPayload {
  goal: string;
  hostname: string;
  pathname: string;
  title: string;
  metaDescription: string;
  /** Plain-text excerpt, at most 500 characters. */
  excerpt: string;
}

export interface DailyLedgerEntry {
  /** Local calendar day, `YYYY-MM-DD`. */
  date: string;
  purifiedVisits: number;
  elementsHidden: number;
  focusMinutes: number;
  /** Clicks on 「算了，回到专注」. */
  impulseResistedCount: number;
  tempReleases: number;
}

export type LedgerRetention = "7d" | "lifetime";

export interface AttentionLedgerSnapshot {
  days: readonly DailyLedgerEntry[];
  streakDays: number;
  /** 0 or 1. One streak exemption per calendar month. */
  monthlyStreakExemptUsed: number;
  retention: LedgerRetention;
}

export type LicenseTier = "free" | "pro" | "pro_ai";

export type LicenseRegion = "global" | "cn";

export type LicensePlanCode =
  | "pro_quarterly"
  | "pro_annual"
  | "pro_lifetime_early"
  | "pro_lifetime_regular";

export type LicenseLifecycleState = "active" | "grace_period" | "expired" | "revoked";

export const LICENSE_OFFLINE_GRACE_DAYS = 3;
export const LICENSE_OFFLINE_GRACE_MS = LICENSE_OFFLINE_GRACE_DAYS * 24 * 60 * 60 * 1000;

/**
 * Wire body for `POST /v1/license/activate`.
 * `deviceLabel` is optional on the server and always sent by the extension.
 */
export const LICENSE_ACTIVATE_REQUEST_KEYS = [
  "licenseKey",
  "anonymousDeviceHash",
  "deviceLabel",
  "region",
] as const;

/** Wire body for `POST /v1/license/unbind`. */
export const LICENSE_UNBIND_REQUEST_KEYS = ["licenseKey", "deviceId", "region"] as const;

/** Wire body for `POST /v1/license/status`. */
export const LICENSE_STATUS_REQUEST_KEYS = [
  "licenseKey",
  "anonymousDeviceHash",
  "region",
] as const;

export interface LicenseActivateRequest {
  licenseKey: string;
  /** 64 hex characters. Anonymous device hash. Never a raw fingerprint. */
  anonymousDeviceHash: string;
  /** Short display name, such as `Chrome · Windows`. Never a fingerprint. */
  deviceLabel?: string;
  region: LicenseRegion;
}

export interface MaskedDevice {
  deviceId: string;
  label: string;
  /** `YYYY-MM-DD`. */
  lastActiveDate: string;
}

export type LicenseActivateErrorCode =
  | "PAYLOAD_REJECTED"
  | "INVALID_LICENSE"
  | "REGION_MISMATCH"
  | "DEVICE_LIMIT_REACHED"
  | "LICENSE_REVOKED"
  | "LICENSE_EXPIRED";

export interface LicenseActivateResponse {
  ok: boolean;
  tier?: LicenseTier;
  region?: LicenseRegion;
  planCode?: LicensePlanCode;
  expiresAtMs?: number | null;
  /**
   * True for every valid `pro` or `pro_ai` buyout.
   * Those codes keep the Pro+ lifetime half-price.
   */
  proPlusDiscountEligible?: boolean;
  deviceId?: string;
  label?: string;
  /** `YYYY-MM-DD`. */
  lastActiveDate?: string;
  errorCode?: LicenseActivateErrorCode;
  /** Present when `errorCode` is `DEVICE_LIMIT_REACHED`. No raw fingerprints. */
  devices?: readonly MaskedDevice[];
  /** Self-service unbinds left in the current 30-day window. At most 3. */
  unbindsRemaining?: number;
  /** HTTP 503 while billing is dormant. Not an `errorCode`. */
  code?: "BILLING_NOT_ACTIVE";
}

export interface LicenseStatusRequest {
  licenseKey: string;
  anonymousDeviceHash: string;
  region: LicenseRegion;
}

export interface LicenseStatusResponse {
  ok: boolean;
  valid?: boolean;
  tier?: LicenseTier;
  region?: LicenseRegion;
  planCode?: LicensePlanCode;
  expiresAtMs?: number | null;
  revoked?: boolean;
  deviceActive?: boolean;
  errorCode?: LicenseActivateErrorCode;
  code?: "BILLING_NOT_ACTIVE";
}

export function resolveLicenseLifecycle(
  input: {
    readonly tier: LicenseTier;
    readonly expiresAtMs?: number | null;
    readonly revoked?: boolean;
  },
  nowMs: number,
): LicenseLifecycleState {
  if (input.revoked === true) return "revoked";
  if (input.tier === "free") return "expired";
  if (input.expiresAtMs === null || input.expiresAtMs === undefined) return "active";
  if (nowMs < input.expiresAtMs) return "active";
  if (nowMs < input.expiresAtMs + LICENSE_OFFLINE_GRACE_MS) return "grace_period";
  return "expired";
}

export function isPaidLicenseEntitled(
  input: {
    readonly tier: LicenseTier;
    readonly expiresAtMs?: number | null;
    readonly revoked?: boolean;
  },
  nowMs: number,
): boolean {
  if (input.tier === "free" || input.revoked === true) return false;
  const state = resolveLicenseLifecycle(input, nowMs);
  return state === "active" || state === "grace_period";
}

export interface LicenseUnbindRequest {
  licenseKey: string;
  deviceId: string;
  region: LicenseRegion;
}

export type LicenseUnbindErrorCode =
  | "INVALID_LICENSE"
  | "REGION_MISMATCH"
  | "UNKNOWN_DEVICE"
  | "UNBIND_QUOTA_EXCEEDED";

export interface LicenseUnbindResponse {
  ok: boolean;
  /** Present on success and when the 30-day quota is exhausted. */
  unbindsRemaining?: number;
  errorCode?: LicenseUnbindErrorCode;
}

export interface TempPauseFeedbackPayload {
  domain: string;
  pageType: string;
  ruleId: string;
  ruleVersion: string;
  event: "temp_pause";
  /** First 16 hex characters of SHA-256(localRandomSalt + YYYY-MM-DD). */
  dayBucket: string;
}

export type CopyLocale = "zh-CN" | "en-US";

/** Free tier allows choosing up to 2 preset sites with unlimited home-feed cleanup. */
export const FREE_MAX_SITES = 2;

/** Free tier cleans home feeds only; deep scenes belong to Pro. */
export const FREE_ALLOWED_CATEGORIES: readonly RuleCategory[] = ["home"];

/** New installs receive a 7-day no-card Pro trial before graceful downgrade. */
export const PRO_TRIAL_DAYS = 7;
export const PRO_TRIAL_MS = PRO_TRIAL_DAYS * 24 * 60 * 60 * 1000;

export function isTrialActive(trialEndsAtMs: number | null | undefined, nowMs: number): boolean {
  return typeof trialEndsAtMs === "number" && Number.isFinite(trialEndsAtMs) && nowMs < trialEndsAtMs;
}

export function trialDaysRemaining(trialEndsAtMs: number | null | undefined, nowMs: number): number {
  if (!isTrialActive(trialEndsAtMs, nowMs)) return 0;
  return Math.max(1, Math.ceil(((trialEndsAtMs as number) - nowMs) / (24 * 60 * 60 * 1000)));
}

export function effectiveSitesForTier(enabledSites: readonly SiteId[], tier: LicenseTier): SiteId[] {
  if (tier !== "free") return [...enabledSites];
  return enabledSites.slice(0, FREE_MAX_SITES);
}

export function effectiveCategoriesForTier(
  categories: readonly RuleCategory[],
  tier: LicenseTier,
): readonly RuleCategory[] {
  if (tier !== "free") return categories;
  return categories.filter((category) => category === "home");
}
