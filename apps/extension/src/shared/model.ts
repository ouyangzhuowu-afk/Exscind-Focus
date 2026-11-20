import type {
  AttentionLedger,
  AttentionLedgerSnapshot,
  DailyLedgerEntry,
  FocusMachineState,
  IntentQuota,
  IntentSession,
  LedgerTotals,
  LicenseRegion,
  LicenseTier,
  SiteId,
} from "@aegis/core";
import {
  createFocusMachine,
  createLedger,
  emptyIntentQuota,
  formatLocalDate,
  isProIntent,
  monthlyPassAllowance,
  retentionForTier,
  snapshotLedger,
  summarizeLedger,
  zonedParts,
} from "@aegis/core";
import type { SyncMirror } from "./mirror";
import { ALL_SITES } from "./mirror";
import { capabilityTier } from "./release";

export type ThemeMode = "auto" | "light" | "dark";
export type ByokProvider = "off" | "openai" | "deepseek" | "ollama";

export interface Settings {
  purificationEnabled: boolean;
  enabledSites: SiteId[];
  themeMode: ThemeMode;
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
  alias: string;
  lastActiveDate: string;
  current: boolean;
}

export interface LicenseState {
  tier: LicenseTier;
  region: LicenseRegion;
  proPlusHalfPrice: boolean;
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
  focusAccrualFromMs: number | null;
}

export interface PublicSnapshot {
  nowMs: number;
  settings: Settings;
  focus: FocusMachineState;
  ledger: AttentionLedgerSnapshot;
  totals: LedgerTotals;
  license: LicenseState;
  intentGoal: string;
  intentActive: boolean;
  freeIntentRemaining: number;
  pauses: PagePause[];
  today: string;
}

export function defaultSettings(): Settings {
  return {
    purificationEnabled: true,
    enabledSites: [...ALL_SITES],
    themeMode: "auto",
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
      proPlusHalfPrice: false,
      proPlusSyncEnabled: false,
      devices: [{ alias: "本机", lastActiveDate: today, current: true }],
      unbindsRemaining: 3,
      lastError: "",
    },
    salt: "",
    deviceHash: "",
    remoteCss: "",
    remoteVersion: "",
    focusAccrualFromMs: null,
  };
}

/**
 * Public beta runs the local focus machine as Pro.
 * The license record stays free until a real activation writes it.
 * A later call does not refill passes that were already spent.
 */
export function withLocalCapabilities(
  state: Persisted,
  mode: string | undefined = import.meta.env.VITE_RELEASE_MODE,
): Persisted {
  if (mode !== "public_beta" || state.focus.tier !== "free") return state;
  return {
    ...state,
    focus: {
      ...state.focus,
      tier: "pro",
      lock: {
        ...state.focus.lock,
        passesRemaining: monthlyPassAllowance("pro"),
      },
    },
  };
}

export function toSnapshot(state: Persisted, nowMs: number): PublicSnapshot {
  const today = formatLocalDate(zonedParts(nowMs, state.focus.timeZone));
  const retention = retentionForTier(capabilityTier(state.license.tier));
  const ledger = snapshotLedger(state.ledger, { retention, today });
  const session = state.intentSession;
  const active = session !== null && nowMs < session.endsAtMs;
  return {
    nowMs,
    settings: state.settings,
    focus: state.focus,
    ledger,
    totals: summarizeLedger(ledger),
    license: state.license,
    intentGoal: active && session ? session.goal : "",
    intentActive: active,
    freeIntentRemaining: freeIntentRemaining(state, today),
    pauses: state.pauses,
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

export function freeIntentRemaining(state: Persisted, today: string): number {
  if (isProIntent(capabilityTier(state.license.tier))) return -1;
  const quota = state.intentQuota.date === today ? state.intentQuota : emptyIntentQuota(today);
  return Math.max(0, 1 - quota.used);
}

export function mirrorFromState(state: Persisted, nowMs: number): SyncMirror {
  return {
    purificationEnabled: state.settings.purificationEnabled,
    enabledSites: state.settings.enabledSites,
    pauses: state.pauses
      .filter((pause) => pause.untilMs > nowMs)
      .map((pause) => ({
        host: pause.host,
        path: pause.path,
        untilMs: pause.untilMs,
      })),
  };
}

export const PERSIST_KEY = "aegis.persisted";
