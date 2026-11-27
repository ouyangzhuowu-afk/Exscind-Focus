export {
  LICENSE_ACTIVATE_REQUEST_KEYS,
  LICENSE_UNBIND_REQUEST_KEYS,
  RULE_CATEGORIES,
} from "./contracts";

export type {
  AttentionLedgerSnapshot,
  ByokSanitizedPayload,
  CopyLocale,
  DailyLedgerEntry,
  DeclarativeRule,
  EssayTier,
  EssayValidationResult,
  FocusLockState,
  FocusSchedule,
  FocusUnlockMode,
  IntentEngine,
  IntentPageInput,
  IntentSession,
  IntentVerdict,
  IntentVerdictKind,
  LedgerRetention,
  LicenseActivateErrorCode,
  LicenseActivateRequest,
  LicenseActivateResponse,
  LicenseRegion,
  LicenseTier,
  LicenseUnbindErrorCode,
  LicenseUnbindRequest,
  LicenseUnbindResponse,
  MaskedDevice,
  PageRouteId,
  RuleCategory,
  RuleScope,
  RuleStatus,
  RulesManifest,
  SiteId,
  SiteRuleSet,
  TempPauseFeedbackPayload,
  Weekday,
} from "./contracts";

export type { CopyCatalog } from "./copy/catalog";
export { enUS } from "./copy/en-US";
export { copyFor } from "./copy/index";
export { zhCN } from "./copy/zh-CN";

export type {
  ActiveFocusClock,
  FocusCommand,
  FocusEffect,
  FocusMachineState,
  FocusPhase,
  FocusRejection,
  OfflineUnlockEvent,
  PassAvailability,
  PassBlockReason,
  ReduceResult,
  ScheduleWindow,
  UnlockTierDecision,
  UnlockTierInput,
  UnlockTierReason,
  ZonedParts,
} from "./focus/lockStateMachine";
export {
  ACTIVE_FOCUS_COOLDOWN_MS,
  FREE_COUNTDOWN_MS,
  FREE_MAX_LOCK_MS,
  PRO_MONTHLY_PASSES,
  PAGE_PAUSE_MS,
  TEMP_RELEASE_MS,
  activeFocusRemainingMs,
  activeWindows,
  advanceActiveFocus,
  applyOfflineCatchUp,
  cooldownRemainingMs,
  createFocusMachine,
  emergencyPassAvailability,
  formatLocalDate,
  formatMonth,
  isFocusLocked,
  isNightProtection,
  isProTier,
  monthlyPassAllowance,
  parseHm,
  previousWeekday,
  reduceFocus,
  resolveUnlockTier,
  zonedParts,
  zonedToEpoch,
} from "./focus/lockStateMachine";

export type { ByokSource, IntentQuota, IntentSessionPlan, L1ClassifyInput, L1Score } from "./intent/l1Classifier";
export {
  BYOK_PAYLOAD_KEYS,
  EXCERPT_CHAR_LIMIT,
  FREE_INTENT_DAILY_SESSIONS,
  FREE_INTENT_SESSION_MS,
  buildByokPayload,
  capExcerpt,
  classifyL1,
  emptyIntentQuota,
  hostAllowed,
  isIntentSessionActive,
  isProIntent,
  scoreIntent,
  sessionRemainingMs,
  startIntentSession,
  toIntentPageInput,
  tokenizeIntentText,
  verdictFromScore,
} from "./intent/l1Classifier";

export type { AttentionLedger, LedgerDelta, LedgerTotals } from "./ledger/attentionLedger";
export {
  assertLedgerDate,
  createLedger,
  exportLedgerCsv,
  exportLedgerJson,
  isStreakDay,
  projectStreak,
  recordLedger,
  retentionForTier,
  shiftLedgerDate,
  snapshotLedger,
  summarizeLedger,
} from "./ledger/attentionLedger";

export {
  CSS_FORBIDDEN_SNIPPETS,
  UnsafeRuleError,
  compileRulesToCss,
  declarativeRuleSchema,
  parseDeclarativeRule,
  parseRulesManifest,
  rulesManifestSchema,
  siteRuleSetSchema,
  unsafeSelectorReason,
} from "./rules/schema";

export type { EssayPreview, EssayToken, EssayTokenKind } from "./validator/essayValidator";
export {
  filterEssayTokens,
  markRepeatedWindows,
  numericCapForTier,
  previewEssay,
  preprocessEssay,
  requiredUniqueForTier,
  tokenizeEssay,
  validateEssay,
} from "./validator/essayValidator";
