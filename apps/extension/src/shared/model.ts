import type {
  AttentionLedger,
  AttentionLedgerSnapshot,
  DailyLedgerEntry,
  FocusMachineState,
  IntentEnforcementMode,
  IntentProfile,
  IntentQuota,
  IntentSession,
  LedgerTotals,
  LicenseLifecycleState,
  LicensePlanCode,
  LicenseRegion,
  LicenseTier,
  PageRouteId,
  RuleCategory,
  SiteId,
} from "@aegis/core";
import {
  PRO_TRIAL_MS,
  createFocusMachine,
  createLedger,
  effectiveCategoriesForTier,
  effectiveSitesForTier,
  emptyIntentQuota,
  formatLocalDate,
  isIntentSessionActive,
  isPaidLicenseEntitled,
  isProIntent,
  isTrialActive,
  monthlyPassAllowance,
  normalizeIntentSession,
  parseExcludeTerms,
  resolveLicenseLifecycle,
  retentionForTier,
  sanitizeNegativeTerms,
  snapshotLedger,
  summarizeLedger,
  trialDaysRemaining,
  zonedParts,
} from "@aegis/core";
import type { SyncMirror } from "./mirror";
import { ALL_SITES, normalizeSiteCategories } from "./mirror";
import { normalizeLocalePreference, resolveLocale, type LocalePreference } from "./locale";
import { capabilityTier } from "./release";
import { countActiveDays, sumRecentHidden, type ReviewPromptStatus } from "./growth";

export type { ReviewPromptStatus } from "./growth";

export type ThemeMode = "auto" | "light" | "dark";
export type ByokProvider = "off" | "openai" | "deepseek" | "ollama";

export interface Settings {
  purificationEnabled: boolean;
  enabledSites: SiteId[];
  /** Known preset sites at last migration; newly shipped preset sites auto-enable once. */
  knownSites?: SiteId[];
  /** Per-site scene switches. Missing on older installs; readers fill every scene on. */
  siteCategories: Record<SiteId, readonly RuleCategory[]>;
  themeMode: ThemeMode;
  locale?: LocalePreference;
  byokEnabled: boolean;
  byokConsent: boolean;
  byokEndpoint: string;
  byokApiKey: string;
  byokProvider: ByokProvider;
  tonightLock: boolean;
  allSitesOptIn: boolean;
}

export interface PagePause {
  id: string;
  host: string;
  path: string;
  untilMs: number;
  tabId: number;
}

export interface HostAllow {
  host: string;
  untilMs: number;
}

export interface LicenseDevice {
  deviceId: string;
  label: string;
  lastActiveDate: string;
  current: boolean;
}

export interface LicenseState {
  tier: LicenseTier;
  region: LicenseRegion;
  /** Stored only after the user submits an activation code. Never sent to web pages. */
  licenseKey: string;
  planCode?: LicensePlanCode | null;
  expiresAtMs?: number | null;
  revoked?: boolean;
  lastValidatedAtMs?: number | null;
  lastSeenNowMs?: number | null;
  proPlusDiscountEligible: boolean;
  proPlusSyncEnabled: boolean;
  devices: LicenseDevice[];
  unbindsRemaining: number;
  lastError: string;
}

export interface Persisted {
  version: 1;
  settings: Settings;
  focus: FocusMachineState;
  ledger: AttentionLedger;
  intentSession: IntentSession | null;
  intentQuota: IntentQuota;
  hostAllows: HostAllow[];
  pauses: PagePause[];
  license: LicenseState;
  salt: string;
  deviceHash: string;
  remoteCss: string;
  remoteVersion: string;
  /** Last remote manifest routes with status `degraded`. Empty until a manifest says otherwise. */
  degradedRoutes: PageRouteId[];
  focusAccrualFromMs: number | null;
  /** Wall clock of the last cooldown `guard-tick` accepted by the service worker. */
  lastCooldownTickAtMs: number | null;
  /** Epoch ms when the 7-day no-card Pro trial ends. */
  trialEndsAtMs?: number | null;
  /** Number of focus lock sessions that ran to natural completion. */
  completedFocusLocks?: number;
  /** Status of the one-time milestone store review prompt. */
  reviewPromptStatus?: ReviewPromptStatus;
  /** Epoch ms when the user dismissed the Day 6-7 trial ending reminder. */
  trialReminderDismissedAtMs?: number | null;
  /** Anti-overblocking memory: terms from user-allowed pages never get auto-blocked. */
  intentDismissedTerms?: string[];
}

export interface PublicSnapshot {
  nowMs: number;
  settings: Settings;
  focus: FocusMachineState;
  ledger: AttentionLedgerSnapshot;
  totals: LedgerTotals;
  license: LicenseState;
  effectiveTier: LicenseTier;
  licenseLifecycle: LicenseLifecycleState;
  trialActive: boolean;
  trialEndsAtMs: number | null;
  trialDaysRemaining: number;
  trialReminderDismissed: boolean;
  completedFocusLocks: number;
  activeDaysCount: number;
  weekElementsHidden: number;
  reviewPromptStatus: ReviewPromptStatus;
  effectiveSites: SiteId[];
  intentGoal: string;
  intentExclude: string;
  intentMode: IntentEnforcementMode;
  intentProfileExpandedBy: IntentProfile["expandedBy"] | null;
  intentActive: boolean;
  intentStartedAtMs: number | null;
  intentEndsAtMs: number | null;
  freeIntentRemaining: number;
  pauses: PagePause[];
  today: string;
}

export function defaultSettings(): Settings {
  return {
    purificationEnabled: true,
    enabledSites: [...ALL_SITES],
    knownSites: [...ALL_SITES],
    siteCategories: normalizeSiteCategories(undefined),
    themeMode: "dark",
    locale: "auto",
    byokEnabled: false,
    byokConsent: false,
    byokEndpoint: "",
    byokApiKey: "",
    byokProvider: "off",
    tonightLock: false,
    allSitesOptIn: false,
  };
}

export function createPersisted(nowMs: number, timeZone: string): Persisted {
  const today = formatLocalDate(zonedParts(nowMs, timeZone));
  return {
    version: 1,
    settings: defaultSettings(),
    focus: createFocusMachine({ tier: "free", timeZone, nowMs }),
    ledger: createLedger(),
    intentSession: null,
    intentQuota: emptyIntentQuota(today),
    hostAllows: [],
    pauses: [],
    license: {
      tier: "free",
      region: "global",
      licenseKey: "",
      planCode: null,
      expiresAtMs: null,
      revoked: false,
      lastValidatedAtMs: null,
      lastSeenNowMs: null,
      proPlusDiscountEligible: false,
      proPlusSyncEnabled: false,
      devices: [{ deviceId: "", label: "本机", lastActiveDate: today, current: true }],
      unbindsRemaining: 3,
      lastError: "",
    },
    salt: "",
    deviceHash: "",
    remoteCss: "",
    remoteVersion: "",
    degradedRoutes: [],
    focusAccrualFromMs: null,
    lastCooldownTickAtMs: null,
    trialEndsAtMs: nowMs + PRO_TRIAL_MS,
    completedFocusLocks: 0,
    reviewPromptStatus: "pending",
    trialReminderDismissedAtMs: null,
  };
}

/**
 * Public beta runs the local focus machine as Pro.
 * The license record stays free until a real activation writes it.
 * A later call does not refill passes that were already spent.
 */
interface LegacyLicenseDevice extends LicenseDevice {
  alias?: string;
}

interface LegacyLicenseState extends LicenseState {
  proPlusHalfPrice?: boolean;
  devices: LegacyLicenseDevice[];
}

function normalizeDevice(device: LegacyLicenseDevice): LicenseDevice {
  const alias = typeof device.alias === "string" ? device.alias : "";
  const label =
    typeof device.label === "string" && device.label.length > 0
      ? device.label
      : alias.length > 0
        ? alias
        : "本机";
  return {
    deviceId: typeof device.deviceId === "string" ? device.deviceId : "",
    label,
    lastActiveDate: typeof device.lastActiveDate === "string" ? device.lastActiveDate : "",
    current: device.current === true,
  };
}

/** Reads an older local license record into the current field names, then drops the old ones. */
export function normalizePersistedLicense(state: Persisted): Persisted {
  const raw = state.license as LegacyLicenseState;
  const licenseKey = typeof raw.licenseKey === "string" ? raw.licenseKey : "";
  const proPlusDiscountEligible =
    typeof raw.proPlusDiscountEligible === "boolean"
      ? raw.proPlusDiscountEligible
      : raw.proPlusHalfPrice === true;
  const devices = raw.devices.map((device) => normalizeDevice(device));
  const devicesSame =
    devices.length === raw.devices.length &&
    devices.every((device, index) => {
      const before = raw.devices[index];
      return (
        before !== undefined &&
        before.deviceId === device.deviceId &&
        before.label === device.label &&
        before.lastActiveDate === device.lastActiveDate &&
        before.current === device.current &&
        !("alias" in before)
      );
    });
  const planCode = raw.planCode ?? null;
  const expiresAtMs = raw.expiresAtMs ?? null;
  const revoked = raw.revoked === true;
  const lastValidatedAtMs = raw.lastValidatedAtMs ?? null;
  const lastSeenNowMs = raw.lastSeenNowMs ?? null;
  if (
    licenseKey === raw.licenseKey &&
    proPlusDiscountEligible === raw.proPlusDiscountEligible &&
    devicesSame &&
    !("proPlusHalfPrice" in raw) &&
    raw.planCode === planCode &&
    raw.expiresAtMs === expiresAtMs &&
    raw.revoked === revoked &&
    raw.lastValidatedAtMs === lastValidatedAtMs &&
    raw.lastSeenNowMs === lastSeenNowMs
  ) {
    return state;
  }
  return {
    ...state,
    license: {
      tier: raw.tier,
      region: raw.region,
      licenseKey,
      planCode,
      expiresAtMs,
      revoked,
      lastValidatedAtMs,
      lastSeenNowMs,
      proPlusDiscountEligible,
      proPlusSyncEnabled: raw.proPlusSyncEnabled,
      devices,
      unbindsRemaining: raw.unbindsRemaining,
      lastError: raw.lastError,
    },
  };
}

/** Older installs have no scene map or newer preset sites. Fill missing scenes and auto-enable newly added sites once. */
export function normalizeSettings(settings: Settings): Settings {
  const knownSet = new Set<SiteId>(
    Array.isArray(settings.knownSites)
      ? settings.knownSites
      : ["bilibili", "youtube", "zhihu", "x", "xiaohongshu"],
  );
  const enabledSet = new Set<SiteId>(settings.enabledSites);
  for (const site of ALL_SITES) {
    if (!knownSet.has(site)) enabledSet.add(site);
  }
  return {
    ...settings,
    locale: normalizeLocalePreference(settings.locale),
    enabledSites: ALL_SITES.filter((site) => enabledSet.has(site)),
    knownSites: [...ALL_SITES],
    siteCategories: normalizeSiteCategories(settings.siteCategories),
  };
}

export function licenseLifecycleForState(
  state: Pick<Persisted, "license">,
  nowMs: number = Date.now(),
): LicenseLifecycleState {
  const clockMs = Math.max(nowMs, state.license.lastSeenNowMs ?? 0);
  return resolveLicenseLifecycle(
    {
      tier: state.license.tier,
      expiresAtMs: state.license.expiresAtMs ?? null,
      revoked: state.license.revoked === true,
    },
    clockMs,
  );
}

export function effectiveTierForState(
  state: Pick<Persisted, "license" | "trialEndsAtMs">,
  nowMs: number = Date.now(),
  mode: string | undefined = import.meta.env.VITE_RELEASE_MODE,
): LicenseTier {
  const clockMs = Math.max(nowMs, state.license.lastSeenNowMs ?? 0);
  const entitled = isPaidLicenseEntitled(
    {
      tier: state.license.tier,
      expiresAtMs: state.license.expiresAtMs ?? null,
      revoked: state.license.revoked === true,
    },
    clockMs,
  );
  if (entitled) return state.license.tier;
  const trialOn = isTrialActive(state.trialEndsAtMs, clockMs);
  return capabilityTier("free", mode, trialOn);
}

function normalizeReviewStatus(value: unknown): ReviewPromptStatus {
  if (value === "rated" || value === "dismissed" || value === "pending") return value;
  return "pending";
}

export function withLocalCapabilities(
  state: Persisted,
  mode: string | undefined = import.meta.env.VITE_RELEASE_MODE,
  nowMs: number = Date.now(),
): Persisted {
  const normalized = normalizePersistedLicense(state);
  const normalizedIntent = normalizeIntentSession(normalized.intentSession);
  const withIntent =
    normalizedIntent === normalized.intentSession
      ? normalized
      : { ...normalized, intentSession: normalizedIntent };
  const trialEndsAtMs =
    withIntent.trialEndsAtMs === undefined ? nowMs + PRO_TRIAL_MS : withIntent.trialEndsAtMs;
  const completedFocusLocks =
    typeof withIntent.completedFocusLocks === "number" && Number.isFinite(withIntent.completedFocusLocks)
      ? Math.max(0, Math.floor(withIntent.completedFocusLocks))
      : 0;
  const reviewPromptStatus = normalizeReviewStatus(withIntent.reviewPromptStatus);
  const trialReminderDismissedAtMs =
    typeof withIntent.trialReminderDismissedAtMs === "number" &&
    Number.isFinite(withIntent.trialReminderDismissedAtMs)
      ? withIntent.trialReminderDismissedAtMs
      : null;
  const withTrial: Persisted =
    trialEndsAtMs === withIntent.trialEndsAtMs &&
    completedFocusLocks === withIntent.completedFocusLocks &&
    reviewPromptStatus === withIntent.reviewPromptStatus &&
    trialReminderDismissedAtMs === withIntent.trialReminderDismissedAtMs
      ? withIntent
      : {
          ...withIntent,
          trialEndsAtMs,
          completedFocusLocks,
          reviewPromptStatus,
          trialReminderDismissedAtMs,
        };
  const effective = effectiveTierForState(withTrial, nowMs, mode);

  if (effective !== "free" && withTrial.focus.tier === "free") {
    return {
      ...withTrial,
      focus: {
        ...withTrial.focus,
        tier: effective,
        lock: {
          ...withTrial.focus.lock,
          passesRemaining: monthlyPassAllowance(effective),
        },
      },
    };
  }
  if (effective === "free" && withTrial.focus.tier !== "free") {
    return {
      ...withTrial,
      focus: {
        ...withTrial.focus,
        tier: "free",
        lock: {
          ...withTrial.focus.lock,
          passesRemaining: 0,
        },
      },
    };
  }
  return withTrial;
}

/** Paint the popup from local storage before the service worker answers. */
export function snapshotFromStored(raw: unknown, nowMs: number): PublicSnapshot | null {
  if (typeof raw !== "object" || raw === null) return null;
  const state = raw as Persisted;
  if (state.version !== 1) return null;
  if (!state.settings || !state.focus || !state.ledger || !state.license || !state.intentQuota) {
    return null;
  }
  if (!Array.isArray(state.pauses)) return null;
  return toSnapshot(
    withLocalCapabilities(
      {
        ...state,
        settings: normalizeSettings(state.settings),
        degradedRoutes: Array.isArray(state.degradedRoutes) ? state.degradedRoutes : [],
      },
      undefined,
      nowMs,
    ),
    nowMs,
  );
}

export function toSnapshot(state: Persisted, nowMs: number): PublicSnapshot {
  const effectiveState = withLocalCapabilities(state, undefined, nowMs);
  const today = formatLocalDate(zonedParts(nowMs, effectiveState.focus.timeZone));
  const effectiveTier = effectiveTierForState(effectiveState, nowMs);
  const trialEndsAtMs = effectiveState.trialEndsAtMs ?? null;
  const trialActive = isTrialActive(trialEndsAtMs, nowMs);
  const retention = retentionForTier(effectiveTier);
  const ledger = snapshotLedger(effectiveState.ledger, { retention, today });
  const session = effectiveState.intentSession;
  const active = session !== null && isIntentSessionActive(session, nowMs);
  return {
    nowMs,
    settings: effectiveState.settings,
    focus: effectiveState.focus,
    ledger,
    totals: summarizeLedger(ledger),
    license: effectiveState.license,
    effectiveTier,
    licenseLifecycle: licenseLifecycleForState(effectiveState, nowMs),
    trialActive,
    trialEndsAtMs,
    trialDaysRemaining: trialDaysRemaining(trialEndsAtMs, nowMs),
    trialReminderDismissed: effectiveState.trialReminderDismissedAtMs !== null,
    completedFocusLocks: effectiveState.completedFocusLocks ?? 0,
    activeDaysCount: countActiveDays(effectiveState.ledger.days),
    weekElementsHidden: sumRecentHidden(effectiveState.ledger.days, today, 7),
    reviewPromptStatus: effectiveState.reviewPromptStatus ?? "pending",
    effectiveSites: effectiveSitesForTier(effectiveState.settings.enabledSites, effectiveTier),
    intentGoal: active && session ? session.goal : "",
    intentExclude: active && session?.exclude ? session.exclude : "",
    intentMode: active && session?.mode ? session.mode : "gentle",
    intentProfileExpandedBy: active && session?.profile ? session.profile.expandedBy : null,
    intentActive: active,
    intentStartedAtMs: active && session ? session.startedAtMs : null,
    intentEndsAtMs: active && session ? session.endsAtMs : null,
    freeIntentRemaining: freeIntentRemaining(effectiveState, today, nowMs),
    pauses: effectiveState.pauses,
    today,
  };
}

export function todayEntry(snapshot: AttentionLedgerSnapshot, today: string): DailyLedgerEntry {
  const found = snapshot.days.find((day) => day.date === today);
  if (found) return found;
  return {
    date: today,
    purifiedVisits: 0,
    elementsHidden: 0,
    focusMinutes: 0,
    impulseResistedCount: 0,
    tempReleases: 0,
  };
}

export function freeIntentRemaining(
  state: Persisted,
  today: string,
  nowMs: number = Date.now(),
): number {
  if (isProIntent(effectiveTierForState(state, nowMs))) return -1;
  const quota = state.intentQuota.date === today ? state.intentQuota : emptyIntentQuota(today);
  return Math.max(0, 1 - quota.used);
}

export function mirrorFromState(state: Persisted, nowMs: number): SyncMirror {
  const effective = effectiveTierForState(state, nowMs);
  const rawCategories = normalizeSiteCategories(state.settings.siteCategories);
  const siteCategories = {} as SyncMirror["siteCategories"];
  for (const site of ALL_SITES) {
    siteCategories[site] = effectiveCategoriesForTier(rawCategories[site], effective);
  }
  const session = state.intentSession;
  const intentActive = session !== null && isIntentSessionActive(session, nowMs);
  const rawExcludes = intentActive && session
    ? Array.from(
        new Set([
          ...(session.profile?.negativeTerms ?? []),
          ...(session.profile?.blockedTopics ?? []),
          ...parseExcludeTerms(session.exclude),
        ]),
      )
    : [];
  const intentExcludes = intentActive && session
    ? sanitizeNegativeTerms(rawExcludes, {
        goal: session.goal,
        ...(session.profile?.positiveTerms ? { positiveTerms: session.profile.positiveTerms } : {}),
        ...(session.profile?.allowedTopics ? { allowedTopics: session.profile.allowedTopics } : {}),
        dismissedTerms: [
          ...(state.intentDismissedTerms ?? []),
          ...(session.profile?.dismissedTerms ?? []),
        ],
      }).slice(0, 24)
    : [];
  return {
    purificationEnabled: state.settings.purificationEnabled,
    enabledSites: effectiveSitesForTier(state.settings.enabledSites, effective),
    siteCategories,
    pauses: state.pauses
      .filter((pause) => pause.untilMs > nowMs)
      .map((pause) => ({
        host: pause.host,
        path: pause.path,
        untilMs: pause.untilMs,
      })),
    degradedRoutes: Array.isArray(state.degradedRoutes) ? [...state.degradedRoutes] : [],
    locale: resolveLocale(state.settings.locale),
    ...(intentExcludes.length > 0 ? { intentExcludes } : {}),
  };
}

export const PERSIST_KEY = "aegis.persisted";
