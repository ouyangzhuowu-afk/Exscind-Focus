import type {
  CopyLocale,
  FocusSchedule,
  IntentEnforcementMode,
  LicenseRegion,
  RuleCategory,
  SiteId,
} from "@aegis/core";
import type { LocalePreference } from "./locale";
import type { ByokProvider, PublicSnapshot, ThemeMode } from "./model";

export interface DeviationBanner {
  body: string;
  primary: string;
  secondary: string;
  dismiss: string;
  locale?: CopyLocale;
}

export type ExtRequest =
  | { type: "get-snapshot" }
  | { type: "set-purification"; enabled: boolean }
  | { type: "set-theme"; themeMode: ThemeMode }
  | { type: "set-locale"; locale: LocalePreference }
  | { type: "start-lock"; minutes: 15 | 25 | 45 | 60 }
  | { type: "pause-page"; feedback: boolean; url: string; tabId: number }
  | { type: "start-intent"; goal: string; exclude?: string; mode?: IntentEnforcementMode }
  | {
      type: "intent-check";
      url: string;
      title: string;
      metaDescription: string;
      firstScreenText: string;
    }
  | { type: "intent-action"; action: "return" | "allow" | "end"; host: string; terms?: readonly string[] }
  | { type: "guard-open"; tamper: boolean }
  | { type: "guard-submit"; text: string }
  | {
      type: "guard-tick";
      deltaMs: number;
      tabVisible: boolean;
      windowFocused: boolean;
    }
  | { type: "guard-return" }
  | { type: "guard-confirm" }
  | { type: "guard-pass" }
  | { type: "save-sites"; sites: SiteId[] }
  | { type: "save-site-categories"; site: SiteId; categories: RuleCategory[] }
  | { type: "set-tonight"; enabled: boolean }
  | { type: "add-schedule"; schedule: FocusSchedule }
  | { type: "update-schedule"; schedule: FocusSchedule }
  | { type: "delete-schedule"; scheduleId: string }
  | {
      type: "set-byok";
      enabled: boolean;
      consent: boolean;
      endpoint: string;
      apiKey: string;
      provider: ByokProvider;
    }
  | {
      type: "test-byok";
      endpoint: string;
      apiKey: string;
      provider: ByokProvider;
    }
  | { type: "activate-license"; code: string; region: LicenseRegion }
  | { type: "refresh-license" }
  | { type: "unbind-device"; deviceId: string }
  | { type: "set-sync"; enabled: boolean }
  | { type: "set-all-sites"; enabled: boolean }
  | { type: "export-ledger"; format: "json" | "csv" }
  | { type: "purified-view"; route: string }
  | { type: "set-review-prompt"; status: "rated" | "dismissed" }
  | { type: "dismiss-trial-reminder" };

export interface CommandReply {
  ok: boolean;
  error: string;
  snapshot: PublicSnapshot | null;
  exportText: string;
  banner: DeviationBanner | null;
}
