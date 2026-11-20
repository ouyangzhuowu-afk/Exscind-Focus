import type { CopyLocale, EssayTier } from "../contracts";

/**
 * Calm copy shared by zh-CN and en-US.
 * Strings quoted in the implementation spec stay verbatim in zh-CN.
 */
export interface CopyCatalog {
  readonly locale: CopyLocale;
  /** User-facing product name. Not the internal package scope. */
  readonly productName: string;
  readonly deviation: {
    readonly body: (goal: string) => string;
    readonly primary: string;
    readonly secondary: string;
    readonly dismiss: string;
  };
  readonly unlock: {
    readonly midnightTitle: (time: string) => string;
    readonly midnightEssay: string;
    readonly dayEssay: (count: EssayTier) => string;
    readonly duplicateHint: string;
    readonly offlinePassDisabled: string;
    readonly focusPaused: string;
    readonly backToFocus: string;
    readonly confirmRelease: string;
    readonly enterCooldown: string;
    readonly pasteBlocked: string;
    readonly emergencyPass: (remaining: number) => string;
    readonly nightBadge: string;
    readonly tamperBadge: string;
    readonly wordCount: (effective: number, required: number) => string;
    readonly guardActive: string;
    readonly temporaryUnlock: string;
  };
  readonly intent: {
    readonly goalPlaceholder: string;
    readonly freeQuota: (remaining: number) => string;
  };
  readonly ledger: {
    readonly title: string;
  };
  readonly onboarding: {
    readonly incognitoClosed: string;
    readonly incognitoAllow: string;
    readonly tonightLock: string;
  };
  readonly pause: {
    readonly pausePage: string;
    readonly anonymousFeedback: string;
    readonly confirm: string;
  };
}
