import type {
  CopyLocale,
  FocusRejection,
  LicenseActivateErrorCode,
  LicenseActivateRequest,
  LicenseActivateResponse,
  LicensePlanCode,
  LicenseRegion,
  LicenseStatusRequest,
  LicenseStatusResponse,
  LicenseTier,
  LicenseUnbindErrorCode,
  LicenseUnbindRequest,
  ReduceResult,
} from "@aegis/core";
import {
  BUNDLED_RULES_MANIFEST,
  classifyUrl,
} from "@aegis/rules";
import {
  FREE_MAX_SITES,
  classifyL1,
  copyFor,
  createFocusMachine,
  effectiveCategoriesForTier,
  effectiveSitesForTier,
  exportLedgerCsv,
  exportLedgerJson,
  formatLocalDate,
  isFocusLocked,
  isIntentSessionActive,
  isProIntent,
  isProTier,
  monthlyPassAllowance,
  recordLedger,
  reduceFocus,
  retentionForTier,
  sanitizeNegativeTerms,
  snapshotLedger,
  startIntentSession,
  PAGE_PAUSE_MS,
  toIntentPageInput,
  validateEssay,
  zonedParts,
} from "@aegis/core";
import { askByok, testByokConnection } from "./byok";
import type { DeviationBanner, ExtRequest } from "../shared/messages";
import { normalizeLocalePreference, resolveLocale } from "../shared/locale";
import {
  effectiveTierForState,
  withLocalCapabilities,
  type LicenseDevice,
  type Persisted,
} from "../shared/model";
import { ALL_SITES, categoriesFrom, normalizeSiteCategories } from "../shared/mirror";
import { buildTempPauseFeedback, normalizePage } from "../shared/feedback";
import { ACTIVATE_URL, FEEDBACK_URL, LICENSE_STATUS_URL, UNBIND_URL } from "../shared/endpoints";
import { dayBucket } from "../shared/hash";
import { TONIGHT_SCHEDULE_ID, tonightSchedule } from "../shared/scheduleTime";

export interface GuardAttention {
  tabVisible: boolean;
  windowFocused: boolean;
}

export interface CommandContext {
  nowMs: number;
  online: boolean;
  fetchImpl: typeof fetch;
  /** Service worker focus check. Cooldown ticks ignore the page's own flags. */
  guardAttention?: GuardAttention;
}

export const MAX_COOLDOWN_TICK_MS = 2_500;

function tamperPassBlockedMessage(locale: CopyLocale): string {
  return locale === "en-US"
    ? "Emergency passes are off on the browser extensions page. Write 50 characters and wait 60 seconds instead."
    : "扩展管理页不能用紧急通行证，请写 50 字说明并等待 60 秒。";
}

function cooldownNotFinishedMessage(locale: CopyLocale): string {
  return locale === "en-US"
    ? "A few seconds remain in the 60s pause — keep this tab active briefly and try again."
    : "60 秒冷静期还差几秒完成，请保持在当前页面稍等片刻再确认。";
}

function cmdText(locale: CopyLocale) {
  return locale === "en-US"
    ? {
        invalidCategories: "Could not save settings for this website.",
        freeSiteLimit:
          FREE_MAX_SITES === 1
            ? "Free includes 1 website with unlimited home-feed cleanup. Upgrade to Pro for all 10."
            : `Free includes up to ${FREE_MAX_SITES} websites with unlimited home-feed cleanup. Upgrade to Pro for all 10.`,
        freeSceneLimit:
          "Extra page areas and Douyin scroll-lock belong to Pro. Free always keeps home-feed cleanup.",
        unrecognizedPage: "Could not identify the current page.",
        emptyGoal: "Write down what you plan to do first.",
        byokNeedConsent: "Please check the consent box to confirm what gets sent before turning on your AI key.",
        byokNeedPro: "Connecting your own AI requires Pro. Free includes the built-in offline check.",
        byokOkOllama: "Connected! Local Ollama is working.",
        byokOkRemote: "Connected! Your AI service responded normally.",
        exportNeedPro: "Lifetime record export is included in Pro.",
        deviceUnboundNote: "This computer was removed from your license. Enter your key again to restore Pro.",
        focusLockProtected:
          "Focus Lock is on, so you can't turn off hiding, pause pages, or change websites until you unlock.",
        intentLockProtected:
          "Strict Focus Guard cannot be turned off while Focus Lock is active. Unlock temporarily first.",
        unknownCommand: "Unknown action",
      }
    : {
        invalidCategories: "无法保存这个网站的清理设置。",
        freeSiteLimit: `免费版可选任意 ${FREE_MAX_SITES} 个网站永久免费清理首页，升级 Pro 即可全部 10 个一起用。`,
        freeSceneLimit: "侧边栏、热搜与抖音防连续下滑属于 Pro 功能，免费版永久保留首页清理。",
        unrecognizedPage: "暂时认不出当前打开的页面",
        emptyGoal: "先写下你现在打算做什么。",
        byokNeedConsent: "开启云端 AI 帮手前，请先勾选下方确认只发送页面基础内容。",
        byokNeedPro: "接入外部 AI 帮手属于 Pro 功能，免费版已自带本地防走神识别。",
        byokOkOllama: "连接成功！本机 Ollama 可以正常回答。",
        byokOkRemote: "连接成功！你的 AI 接口响应正常。",
        exportNeedPro: "导出全部历史记录属于 Pro 功能。",
        deviceUnboundNote: "这台电脑的授权已经被移除了，如需继续用 Pro 请重新激活。",
        focusLockProtected: "专注锁正在保护中，暂时不能关掉清理、停用网站或临时暂停。需要先解锁才能调整。",
        intentLockProtected: "专注锁生效期间不可直接关闭强拦截防跑偏，请先完成临时解锁。",
        unknownCommand: "不支持的操作",
      };
}

export function clampCooldownDeltaMs(
  deltaMs: number,
  nowMs: number,
  lastTickAtMs: number | null,
): number {
  const requested =
    deltaMs === Number.POSITIVE_INFINITY
      ? Number.POSITIVE_INFINITY
      : Number.isFinite(deltaMs)
        ? Math.max(0, deltaMs)
        : 0;
  const wall =
    lastTickAtMs === null || !Number.isFinite(lastTickAtMs)
      ? MAX_COOLDOWN_TICK_MS
      : Math.min(MAX_COOLDOWN_TICK_MS, Math.max(0, nowMs - lastTickAtMs));
  return Math.min(requested, wall);
}

function cooldownAnchor(state: Persisted): number | null {
  const value = state.lastCooldownTickAtMs;
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  return value;
}

export interface CommandOutcome {
  state: Persisted;
  error: string;
  exportText: string;
  banner: DeviationBanner | null;
  closeTab: boolean;
  redirectUrl: string;
}

function ok(
  state: Persisted,
  banner: DeviationBanner | null = null,
  exportText = "",
  closeTab = false,
  redirectUrl = "",
): CommandOutcome {
  return { state, error: "", exportText, banner, closeTab, redirectUrl };
}

function fail(state: Persisted, error: string): CommandOutcome {
  return { state, error, exportText: "", banner: null, closeTab: false, redirectUrl: "" };
}

function explain(error: FocusRejection, locale: CopyLocale): string {
  const en = locale === "en-US";
  switch (error.code) {
    case "pro_required":
      return en
        ? "Daily focus schedules are part of Pro. Free lets you lock for up to 60 minutes at a time."
        : "定时自动专注属于 Pro 功能。免费版每次手动锁定最长 60 分钟。";
    case "schedule_active":
      return en
        ? "This schedule is running right now, so it can't be edited or deleted yet."
        : "这条定时计划正在运行中，暂时不能修改或删除。";
    case "invalid_schedule":
      return en ? "Time range isn't valid." : "时间段填得不太对。";
    case "invalid_duration":
      return en ? "Focus lock length isn't valid." : "锁定时长不太对。";
    case "not_found":
      return en ? "Could not find that schedule." : "没有找到这条定时计划。";
    case "duplicate_schedule":
      return en ? "That schedule already exists." : "已经有相同的定时计划了。";
    case "pass_unavailable":
      if (error.reason === "offline_synced") return copyFor(locale).unlock.offlinePassDisabled;
      if (error.reason === "free_tier") {
        return en ? "Emergency passes are included in Pro." : "紧急通行证属于 Pro 功能。";
      }
      return en
        ? "You have used all emergency passes for this month."
        : "本月紧急通行证已经用完啦。";
    case "not_ready":
      return en ? "No focus lock is running right now." : "现在没有开启专注锁。";
    case "essay_rejected":
      return copyFor(locale).unlock.duplicateHint;
    default: {
      const unexpected: never = error;
      return unexpected;
    }
  }
}

function todayOf(state: Persisted, nowMs: number): string {
  return formatLocalDate(zonedParts(nowMs, state.focus.timeZone));
}

function applyEffects(state: Persisted, result: ReduceResult, nowMs: number): Persisted {
  let ledger = state.ledger;
  const today = todayOf(state, nowMs);
  for (const effect of result.effects) {
    if (effect.type === "impulse_resisted") {
      ledger = recordLedger(ledger, today, { impulseResistedCount: 1 });
    }
    if (effect.type === "temp_release") {
      ledger = recordLedger(ledger, today, { tempReleases: 1 });
    }
  }
  return { ...state, focus: result.state, ledger };
}

function project(state: Persisted, ctx: CommandContext): Persisted {
  const connected = reduceFocus(state.focus, {
    type: "set_connectivity",
    offline: !ctx.online,
  });
  const ticked = reduceFocus(connected.state, { type: "tick", nowMs: ctx.nowMs });
  let next = applyEffects({ ...state, focus: ticked.state }, ticked, ctx.nowMs);
  const locked = isFocusLocked(next.focus.lock, ctx.nowMs);
  if (locked && next.focusAccrualFromMs === null) {
    next = { ...next, focusAccrualFromMs: ctx.nowMs };
  }
  if (!locked && next.focusAccrualFromMs !== null) {
    const minutes = Math.floor((ctx.nowMs - next.focusAccrualFromMs) / 60_000);
    if (minutes > 0) {
      next = {
        ...next,
        ledger: recordLedger(next.ledger, todayOf(next, ctx.nowMs), { focusMinutes: minutes }),
      };
    }
    const completedNaturally = next.focus.lock.releaseUntilMs === null && minutes >= 1;
    next = {
      ...next,
      focusAccrualFromMs: null,
      ...(completedNaturally ? { completedFocusLocks: (next.completedFocusLocks ?? 0) + 1 } : {}),
    };
  }
  if (next.intentSession && !isIntentSessionActive(next.intentSession, ctx.nowMs)) {
    next = { ...next, intentSession: null };
  }
  return {
    ...next,
    pauses: next.pauses.filter((pause) => pause.untilMs > ctx.nowMs),
    hostAllows: next.hostAllows.filter((allow) => allow.untilMs > ctx.nowMs),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function postJson(
  fetchImpl: typeof fetch,
  url: string,
  body: unknown,
): Promise<unknown | null> {
  try {
    const response = await fetchImpl(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    return await response.json();
  } catch {
    return null;
  }
}

function readTier(value: unknown): LicenseTier | null {
  if (value === "free" || value === "pro" || value === "pro_ai") return value;
  return null;
}

function readPlanCode(value: unknown): LicensePlanCode | null {
  if (
    value === "pro_quarterly" ||
    value === "pro_annual" ||
    value === "pro_lifetime_early" ||
    value === "pro_lifetime_regular"
  ) {
    return value;
  }
  return null;
}

function readRegion(value: unknown, fallback: LicenseRegion): LicenseRegion {
  if (value === "cn" || value === "global") return value;
  return fallback;
}

export function browserDeviceLabel(os: string | undefined, userAgent: string): string {
  const browser = /Edg\//.test(userAgent) ? "Edge" : /Chrome\//.test(userAgent) ? "Chrome" : "Browser";
  const platform = platformLabel(os, userAgent);
  const label = `${browser} · ${platform}`;
  return isSafeDeviceLabel(label) ? label : "Device";
}

function platformLabel(os: string | undefined, userAgent: string): string {
  switch (os) {
    case "win":
      return "Windows";
    case "mac":
      return "macOS";
    case "android":
      return "Android";
    case "cros":
      return "ChromeOS";
    case "linux":
      return "Linux";
    case "openbsd":
      return "OpenBSD";
    case undefined:
      if (/Windows/.test(userAgent)) return "Windows";
      if (/Mac OS/.test(userAgent)) return "macOS";
      if (/Android/.test(userAgent)) return "Android";
      if (/Linux/.test(userAgent)) return "Linux";
      return "Device";
    default:
      return "Device";
  }
}

function isSafeDeviceLabel(value: string): boolean {
  if (value.length < 1 || value.length > 40) return false;
  if (value.includes("@") || value.includes("\\") || value.includes("/") || value.includes("://")) return false;
  if (/^[0-9a-f]{32,128}$/i.test(value)) return false;
  for (const char of value) {
    const code = char.charCodeAt(0);
    if (code <= 31 || code === 127) return false;
  }
  return true;
}

async function readPlatformOs(): Promise<string | undefined> {
  const runtime = (globalThis as { chrome?: { runtime?: { getPlatformInfo?: () => Promise<{ os?: string }> } } }).chrome
    ?.runtime;
  if (!runtime?.getPlatformInfo) return undefined;
  try {
    const info = await runtime.getPlatformInfo();
    return info.os;
  } catch {
    return undefined;
  }
}

export function licenseActivateBody(input: {
  licenseKey: string;
  anonymousDeviceHash: string;
  deviceLabel: string;
  region: LicenseRegion;
}): LicenseActivateRequest {
  return {
    licenseKey: input.licenseKey,
    anonymousDeviceHash: input.anonymousDeviceHash,
    deviceLabel: input.deviceLabel,
    region: input.region,
  };
}

export function licenseUnbindBody(input: {
  licenseKey: string;
  deviceId: string;
  region: LicenseRegion;
}): LicenseUnbindRequest {
  return {
    licenseKey: input.licenseKey,
    deviceId: input.deviceId,
    region: input.region,
  };
}

export function licenseStatusBody(input: {
  licenseKey: string;
  anonymousDeviceHash: string;
  region: LicenseRegion;
}): LicenseStatusRequest {
  return {
    licenseKey: input.licenseKey,
    anonymousDeviceHash: input.anonymousDeviceHash,
    region: input.region,
  };
}

function isActivateError(value: unknown): value is LicenseActivateErrorCode {
  return (
    value === "PAYLOAD_REJECTED" ||
    value === "INVALID_LICENSE" ||
    value === "REGION_MISMATCH" ||
    value === "DEVICE_LIMIT_REACHED" ||
    value === "LICENSE_REVOKED" ||
    value === "LICENSE_EXPIRED"
  );
}

function activateErrorMessage(
  code: LicenseActivateErrorCode | "BILLING_NOT_ACTIVE" | "unreachable",
  locale: CopyLocale,
): string {
  const en = locale === "en-US";
  switch (code) {
    case "DEVICE_LIMIT_REACHED":
      return en
        ? "This activation code is already used on 3 devices. Remove one old device first."
        : "这个激活码已经绑定 3 台设备了，请先移出一台旧设备再激活。";
    case "REGION_MISMATCH":
      return en
        ? "This code belongs to the other region. Please switch the region option and try again."
        : "这个激活码和当前选择的地区不匹配，请切换地区后再试。";
    case "INVALID_LICENSE":
      return en
        ? "We couldn't find that activation code. Please double-check and try again."
        : "没有找到这个激活码，请核对有没有输错。";
    case "LICENSE_REVOKED":
      return en
        ? "This activation code was turned off after a refund or dispute."
        : "这个激活码因为退款或争议已停用，如需继续使用请重新购买。";
    case "LICENSE_EXPIRED":
      return en
        ? "Your pass has ended. Your settings and focus history are still saved — renew anytime to turn Pro back on."
        : "会员已到期，你之前的设置和专注记录都完整保留着，续费后就会恢复 Pro。";
    case "PAYLOAD_REJECTED":
      return en
        ? "That code format doesn't look right. Check if any extra spaces got pasted in."
        : "激活码格式不太对，看看是不是前后多粘了空格。";
    case "BILLING_NOT_ACTIVE":
      return en
        ? "Code activation isn't open during this public preview — all local features are already unlocked."
        : "公测期间不需要输入激活码，所有本地功能都已为你免费开启。";
    case "unreachable":
      return en
        ? "Can't reach the activation server right now. Please try again later."
        : "暂时连不上激活服务器，请稍后再试。";
    default: {
      const unexpected: never = code;
      return unexpected;
    }
  }
}

function isUnbindError(value: unknown): value is LicenseUnbindErrorCode {
  return (
    value === "INVALID_LICENSE" ||
    value === "REGION_MISMATCH" ||
    value === "UNKNOWN_DEVICE" ||
    value === "UNBIND_QUOTA_EXCEEDED"
  );
}

function unbindErrorMessage(code: LicenseUnbindErrorCode | "unreachable", locale: CopyLocale): string {
  const en = locale === "en-US";
  switch (code) {
    case "INVALID_LICENSE":
      return en
        ? "We couldn't find that activation code. Please double-check and try again."
        : "没有找到这个激活码，请检查有没有输错。";
    case "UNKNOWN_DEVICE":
      return en
        ? "We couldn't find that device on your code. It may already be removed."
        : "没有找到这台已绑定设备，可能之前已经解绑过了。";
    case "REGION_MISMATCH":
      return en
        ? "This code belongs to the other region. Please switch the region option and try again."
        : "这个激活码与所选地区不一致，请切换地区后再试。";
    case "UNBIND_QUOTA_EXCEEDED":
      return en
        ? "You've used all 3 device switches allowed in a 30-day period."
        : "每 30 天最多可以换绑 3 台设备，本月次数已经用完了。";
    case "unreachable":
      return en ? "Could not reach the server. Please try again shortly." : "暂时连不上服务器，请稍后再试。";
    default: {
      const unexpected: never = code;
      return unexpected;
    }
  }
}

function readDevices(value: unknown): LicenseDevice[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!isRecord(item)) return [];
    if (
      typeof item.deviceId !== "string" ||
      typeof item.label !== "string" ||
      typeof item.lastActiveDate !== "string"
    ) {
      return [];
    }
    return [{
      deviceId: item.deviceId,
      label: item.label,
      lastActiveDate: item.lastActiveDate,
      current: false,
    }];
  });
}

function deviation(goal: string, locale: CopyLocale): DeviationBanner {
  const copy = copyFor(locale);
  return {
    body: copy.deviation.body(goal),
    primary: copy.deviation.primary,
    secondary: copy.deviation.secondary,
    dismiss: copy.deviation.dismiss,
    locale,
  };
}

export async function handleCommand(
  incoming: Persisted,
  command: ExtRequest,
  ctx: CommandContext,
): Promise<CommandOutcome> {
  const nowMs = ctx.nowMs;
  const state = project(withLocalCapabilities(incoming, undefined, nowMs), ctx);
  const effectiveTier = effectiveTierForState(state, nowMs);
  const locale = resolveLocale(state.settings.locale);
  const msg = cmdText(locale);
  const locked = isFocusLocked(state.focus.lock, nowMs);

  switch (command.type) {
    case "get-snapshot":
      return ok(state);
    case "set-purification":
      if (locked && !command.enabled) return fail(state, msg.focusLockProtected);
      return ok({
        ...state,
        settings: { ...state.settings, purificationEnabled: command.enabled },
      });
    case "set-theme":
      return ok({
        ...state,
        settings: { ...state.settings, themeMode: command.themeMode },
      });
    case "set-locale":
      return ok({
        ...state,
        settings: { ...state.settings, locale: normalizeLocalePreference(command.locale) },
      });
    case "save-sites": {
      const nextSites = Array.from(new Set(command.sites.filter((site) => ALL_SITES.includes(site))));
      const currentSites = isProTier(effectiveTier)
        ? state.settings.enabledSites
        : effectiveSitesForTier(state.settings.enabledSites, effectiveTier);
      if (locked && currentSites.some((site) => !nextSites.includes(site))) {
        return fail(state, msg.focusLockProtected);
      }
      if (!isProTier(effectiveTier) && nextSites.length > FREE_MAX_SITES) {
        return fail(state, msg.freeSiteLimit);
      }
      return ok({
        ...state,
        settings: { ...state.settings, enabledSites: nextSites },
      });
    }
    case "save-site-categories": {
      if (!ALL_SITES.includes(command.site) || !Array.isArray(command.categories)) {
        return fail(state, msg.invalidCategories);
      }
      const normalizedCats = categoriesFrom(command.categories);
      const rawCurrentCats = normalizeSiteCategories(state.settings.siteCategories)[command.site];
      const currentCats = isProTier(effectiveTier)
        ? rawCurrentCats
        : effectiveCategoriesForTier(rawCurrentCats, effectiveTier);
      if (locked && currentCats.some((category) => !normalizedCats.includes(category))) {
        return fail(state, msg.focusLockProtected);
      }
      if (!isProTier(effectiveTier) && normalizedCats.some((category) => category !== "home")) {
        return fail(state, msg.freeSceneLimit);
      }
      return ok({
        ...state,
        settings: {
          ...state.settings,
          siteCategories: {
            ...normalizeSiteCategories(state.settings.siteCategories),
            [command.site]: normalizedCats,
          },
        },
      });
    }
    case "set-all-sites":
      return ok({
        ...state,
        settings: { ...state.settings, allSitesOptIn: command.enabled },
      });
    case "set-sync":
      return ok({
        ...state,
        license: { ...state.license, proPlusSyncEnabled: command.enabled },
        focus: { ...state.focus, proPlusSyncEnabled: command.enabled },
      });
    case "start-lock": {
      const reduced = reduceFocus(state.focus, {
        type: "start_ad_hoc",
        nowMs,
        durationMs: command.minutes * 60 * 1000,
      });
      if (reduced.error) return fail(state, explain(reduced.error, locale));
      return ok({ ...applyEffects(state, reduced, nowMs), focusAccrualFromMs: nowMs });
    }
    case "pause-page": {
      if (locked) return fail(state, msg.focusLockProtected);
      const page = normalizePage(command.url);
      if (!page) return fail(state, msg.unrecognizedPage);
      const pauses = [
        ...state.pauses.filter((pause) => !(pause.host === page.host && pause.path === page.path)),
        {
          id: `p-${nowMs}`,
          host: page.host,
          path: page.path,
          untilMs: nowMs + PAGE_PAUSE_MS,
          tabId: command.tabId,
        },
      ];
      if (command.feedback) {
        const classified = classifyUrl(command.url);
        const bucket = await dayBucket(state.salt || "local", todayOf(state, nowMs));
        const payload = buildTempPauseFeedback({
          optIn: true,
          domain: page.host,
          pageType: classified?.route ?? "unknown",
          ruleId: classified?.route ?? "none",
          ruleVersion: state.remoteVersion || BUNDLED_RULES_MANIFEST.version,
          dayBucket: bucket,
        });
        if (payload) {
          await ctx.fetchImpl(FEEDBACK_URL, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(payload),
          }).catch(() => undefined);
        }
      }
      return ok({ ...state, pauses });
    }
    case "start-intent": {
      const goal = command.goal.trim();
      if (!goal) return fail(state, msg.emptyGoal);
      const exclude = command.exclude?.trim();
      const mode = command.mode === "strict" ? "strict" : "gentle";
      const plan = startIntentSession({
        tier: effectiveTier,
        goal,
        nowMs,
        today: todayOf(state, nowMs),
        quota: state.intentQuota,
        id: `intent-${nowMs}`,
        ...(exclude ? { exclude } : {}),
        mode,
        ...(state.intentDismissedTerms ? { dismissedTerms: state.intentDismissedTerms } : {}),
      });
      if (!plan.ok) return fail(state, copyFor(locale).intent.freeQuota(0));
      return ok({ ...state, intentSession: plan.session, intentQuota: plan.quota });
    }
    case "intent-check": {
      const session = state.intentSession;
      if (!session || !isIntentSessionActive(session, nowMs)) return ok(state);
      const page = toIntentPageInput({
        goal: session.goal,
        url: command.url,
        title: command.title,
        metaDescription: command.metaDescription,
        firstScreenText: command.firstScreenText,
      });
      const allowlist = state.hostAllows.map((allow) => allow.host);
      let verdict = classifyL1({
        goal: session.goal,
        page,
        allowlist,
        ...(session.exclude ? { exclude: session.exclude } : {}),
        ...(session.profile ? { profile: session.profile } : {}),
      });
      const byokReady =
        state.settings.byokEnabled &&
        state.settings.byokProvider !== "off" &&
        (state.settings.byokProvider === "ollama" || state.settings.byokConsent);
      if (verdict.needsHigherTier && byokReady) {
        const remote = await askByok({
          provider: state.settings.byokProvider,
          endpoint: state.settings.byokEndpoint,
          apiKey: state.settings.byokApiKey,
          source: {
            goal: session.goal,
            url: command.url,
            title: command.title,
            metaDescription: command.metaDescription,
            firstScreenText: command.firstScreenText,
          },
          fetchImpl: ctx.fetchImpl,
        }).catch(() => null);
        if (remote) {
          const engine = state.settings.byokProvider === "ollama" ? "on_device" : "byok";
          verdict = { kind: remote, engine, needsHigherTier: false };
        }
      }
      if (verdict.kind !== "drift") return ok(state);
      if (session.mode === "strict") {
        const goalParam = encodeURIComponent(session.goal.slice(0, 60));
        const fromParam = encodeURIComponent(page.hostname);
        return ok(
          state,
          null,
          "",
          false,
          `guard.html?reason=intent_drift&goal=${goalParam}&from=${fromParam}`,
        );
      }
      return ok(state, deviation(session.goal, locale));
    }
    case "intent-action": {
      if (
        locked &&
        state.intentSession?.mode === "strict" &&
        (command.action === "end" || command.action === "allow")
      ) {
        return fail(state, msg.intentLockProtected);
      }
      if (command.action === "end") return ok({ ...state, intentSession: null });
      if (command.action === "allow") {
        const nextDismissed = Array.from(
          new Set([
            ...(state.intentDismissedTerms ?? []),
            ...(command.terms ?? [])
              .map((term) => term.normalize("NFKC").toLowerCase().trim())
              .filter(Boolean),
          ]),
        ).slice(-64);
        const session = state.intentSession;
        const nextSession =
          session && session.profile
            ? {
                ...session,
                profile: {
                  ...session.profile,
                  dismissedTerms: nextDismissed.slice(0, 32),
                  negativeTerms: sanitizeNegativeTerms(session.profile.negativeTerms, {
                    goal: session.goal,
                    positiveTerms: session.profile.positiveTerms,
                    allowedTopics: session.profile.allowedTopics,
                    dismissedTerms: nextDismissed,
                  }),
                  blockedTopics: sanitizeNegativeTerms(session.profile.blockedTopics, {
                    goal: session.goal,
                    positiveTerms: session.profile.positiveTerms,
                    allowedTopics: session.profile.allowedTopics,
                    dismissedTerms: nextDismissed,
                  }),
                },
              }
            : session;
        return ok({
          ...state,
          intentSession: nextSession,
          intentDismissedTerms: nextDismissed,
          hostAllows: [
            ...state.hostAllows.filter((allow) => allow.host !== command.host),
            { host: command.host, untilMs: nowMs + 15 * 60 * 1000 },
          ],
        });
      }
      return ok(state, null, "", true);
    }
    case "guard-open": {
      const reduced = reduceFocus(state.focus, {
        type: "begin_unlock",
        nowMs,
        extensionsTamper: command.tamper,
      });
      if (reduced.error) return fail(state, explain(reduced.error, locale));
      return ok(applyEffects(state, reduced, nowMs));
    }
    case "guard-submit": {
      if (state.focus.phase.kind !== "writing") return fail(state, explain({ code: "not_ready" }, locale));
      const essay = validateEssay(command.text, state.focus.phase.essayTier);
      const reduced = reduceFocus(state.focus, {
        type: "submit_essay",
        nowMs,
        accepted: essay.accepted,
      });
      if (reduced.error) return fail(state, explain(reduced.error, locale));
      return ok({ ...applyEffects(state, reduced, nowMs), lastCooldownTickAtMs: nowMs });
    }
    case "guard-tick": {
      if (state.focus.phase.kind === "cooldown") {
        const attention = ctx.guardAttention ?? { tabVisible: false, windowFocused: false };
        const focused = attention.tabVisible === true && attention.windowFocused === true;
        const deltaMs = focused
          ? clampCooldownDeltaMs(command.deltaMs, nowMs, cooldownAnchor(state))
          : 0;
        const reduced = reduceFocus(state.focus, {
          type: "focus_tick",
          nowMs,
          deltaMs,
          tabVisible: focused,
          windowFocused: focused,
        });
        return ok({
          ...applyEffects(state, reduced, nowMs),
          lastCooldownTickAtMs: nowMs,
        });
      }
      const deltaMs = Number.isFinite(command.deltaMs) ? Math.max(0, command.deltaMs) : 0;
      const reduced = reduceFocus(state.focus, {
        type: "focus_tick",
        nowMs,
        deltaMs,
        tabVisible: command.tabVisible,
        windowFocused: command.windowFocused,
      });
      return ok(applyEffects(state, reduced, nowMs));
    }
    case "guard-return": {
      const reduced = reduceFocus(state.focus, { type: "return_to_focus", nowMs });
      if (reduced.error) return fail(state, explain(reduced.error, locale));
      return ok(applyEffects(state, reduced, nowMs));
    }
    case "guard-confirm": {
      if (state.focus.phase.kind === "cooldown") {
        return fail(state, cooldownNotFinishedMessage(locale));
      }
      const reduced = reduceFocus(state.focus, { type: "confirm_release", nowMs });
      if (reduced.error) return fail(state, explain(reduced.error, locale));
      return ok(applyEffects(state, reduced, nowMs));
    }
    case "guard-pass": {
      if (state.focus.extensionsTamper) return fail(state, tamperPassBlockedMessage(locale));
      const reduced = reduceFocus(state.focus, { type: "use_pass", nowMs });
      if (reduced.error) return fail(state, explain(reduced.error, locale));
      return ok(applyEffects(state, reduced, nowMs));
    }
    case "set-tonight": {
      let next: Persisted = {
        ...state,
        settings: { ...state.settings, tonightLock: command.enabled },
      };
      if (isProTier(effectiveTier)) {
        const exists = next.focus.lock.schedules.some((item) => item.id === TONIGHT_SCHEDULE_ID);
        if (command.enabled && !exists) {
          const reduced = reduceFocus(next.focus, {
            type: "add_schedule",
            nowMs,
            schedule: tonightSchedule(TONIGHT_SCHEDULE_ID),
          });
          if (reduced.error) return fail(state, explain(reduced.error, locale));
          next = applyEffects(next, reduced, nowMs);
        }
        if (!command.enabled && exists) {
          const reduced = reduceFocus(next.focus, {
            type: "delete_schedule",
            nowMs,
            scheduleId: TONIGHT_SCHEDULE_ID,
          });
          if (reduced.error) return fail(state, explain(reduced.error, locale));
          next = applyEffects(next, reduced, nowMs);
        }
      }
      return ok(next);
    }
    case "add-schedule": {
      const reduced = reduceFocus(state.focus, {
        type: "add_schedule",
        nowMs,
        schedule: command.schedule,
      });
      if (reduced.error) return fail(state, explain(reduced.error, locale));
      return ok(applyEffects(state, reduced, nowMs));
    }
    case "update-schedule": {
      const reduced = reduceFocus(state.focus, {
        type: "update_schedule",
        nowMs,
        schedule: command.schedule,
      });
      if (reduced.error) return fail(state, explain(reduced.error, locale));
      return ok(applyEffects(state, reduced, nowMs));
    }
    case "delete-schedule": {
      const reduced = reduceFocus(state.focus, {
        type: "delete_schedule",
        nowMs,
        scheduleId: command.scheduleId,
      });
      if (reduced.error) return fail(state, explain(reduced.error, locale));
      return ok(applyEffects(state, reduced, nowMs));
    }
    case "set-byok": {
      const localOllama = command.provider === "ollama";
      if (command.enabled && !localOllama && !command.consent) {
        return fail(state, msg.byokNeedConsent);
      }
      if (command.enabled && !isProIntent(effectiveTier)) {
        return fail(state, msg.byokNeedPro);
      }
      return ok({
        ...state,
        settings: {
          ...state.settings,
          byokEnabled: command.enabled && (localOllama || command.consent),
          byokConsent: localOllama ? false : command.consent,
          byokEndpoint: command.endpoint.trim(),
          byokApiKey: command.apiKey,
          byokProvider: command.enabled ? command.provider : "off",
        },
      });
    }
    case "test-byok": {
      const result = await testByokConnection({
        provider: command.provider,
        endpoint: command.endpoint,
        apiKey: command.apiKey,
        fetchImpl: ctx.fetchImpl,
        locale,
      });
      if (!result.ok) return fail(state, result.message);
      const note = command.provider === "ollama" ? msg.byokOkOllama : msg.byokOkRemote;
      return ok(state, null, note);
    }
    case "activate-license": {
      const licenseKey = command.code.trim();
      const deviceLabel = browserDeviceLabel(await readPlatformOs(), navigator.userAgent);
      const json = await postJson(
        ctx.fetchImpl,
        ACTIVATE_URL,
        licenseActivateBody({
          licenseKey,
          anonymousDeviceHash: state.deviceHash,
          deviceLabel,
          region: command.region,
        }),
      );
      if (!isRecord(json)) {
        const message = activateErrorMessage("unreachable", locale);
        return fail(
          { ...state, license: { ...state.license, lastError: message } },
          message,
        );
      }
      const response = json as Partial<LicenseActivateResponse>;
      if (response.code === "BILLING_NOT_ACTIVE") {
        const message = activateErrorMessage("BILLING_NOT_ACTIVE", locale);
        return fail(
          { ...state, license: { ...state.license, lastError: message } },
          message,
        );
      }
      if (response.ok !== true) {
        const code = isActivateError(response.errorCode) ? response.errorCode : "unreachable";
        const message = activateErrorMessage(code, locale);
        if (code !== "DEVICE_LIMIT_REACHED") {
          return fail(
            { ...state, license: { ...state.license, lastError: message } },
            message,
          );
        }
        const devices = readDevices(response.devices);
        const current = state.license.devices.find((device) => device.current);
        const merged = current
          ? [current, ...devices.filter((device) => device.deviceId !== current.deviceId)]
          : devices;
        return fail(
          {
            ...state,
            license: {
              ...state.license,
              licenseKey,
              region: command.region,
              devices: merged.length > 0 ? merged : state.license.devices,
              lastError: message,
              unbindsRemaining: response.unbindsRemaining ?? state.license.unbindsRemaining,
            },
          },
          message,
        );
      }
      const tier = readTier(response.tier) ?? state.license.tier;
      const planCode = readPlanCode(response.planCode) ?? state.license.planCode ?? null;
      const expiresAtMs =
        response.expiresAtMs === null || typeof response.expiresAtMs === "number"
          ? response.expiresAtMs
          : null;
      const seenNow = Math.max(nowMs, state.license.lastSeenNowMs ?? 0);
      const eligible = response.proPlusDiscountEligible === true || isProTier(tier);
      const machine = createFocusMachine({
        tier,
        timeZone: state.focus.timeZone,
        nowMs,
        proPlusSyncEnabled: state.focus.proPlusSyncEnabled,
        offline: !ctx.online,
        absoluteUntilMs: state.focus.absoluteUntilMs,
        lock: {
          lockUntilMs: state.focus.lock.lockUntilMs,
          releaseUntilMs: state.focus.lock.releaseUntilMs,
          schedules: state.focus.lock.schedules,
          passesRemaining: isProTier(state.license.tier)
            ? state.focus.lock.passesRemaining
            : monthlyPassAllowance(tier),
          unlocksToday: state.focus.lock.unlocksToday,
          unlocksThisSchedule: state.focus.lock.unlocksThisSchedule,
        },
      });
      const today = todayOf(state, nowMs);
      const deviceId = typeof response.deviceId === "string" ? response.deviceId : "";
      const label = typeof response.label === "string" ? response.label : deviceLabel;
      const lastActiveDate = typeof response.lastActiveDate === "string" ? response.lastActiveDate : today;
      return ok({
        ...state,
        focus: machine,
        license: {
          tier,
          region: readRegion(response.region, command.region),
          licenseKey,
          planCode,
          expiresAtMs,
          revoked: false,
          lastValidatedAtMs: nowMs,
          lastSeenNowMs: seenNow,
          proPlusDiscountEligible: eligible,
          proPlusSyncEnabled: state.license.proPlusSyncEnabled,
          devices: [{ deviceId, label, lastActiveDate, current: true }],
          unbindsRemaining: response.unbindsRemaining ?? state.license.unbindsRemaining,
          lastError: "",
        },
      });
    }
    case "refresh-license": {
      const seenNow = Math.max(nowMs, state.license.lastSeenNowMs ?? 0);
      if (state.license.tier === "free" || state.license.licenseKey.trim().length === 0) {
        return ok({
          ...state,
          license: { ...state.license, lastSeenNowMs: seenNow },
        });
      }
      const json = await postJson(
        ctx.fetchImpl,
        LICENSE_STATUS_URL,
        licenseStatusBody({
          licenseKey: state.license.licenseKey,
          anonymousDeviceHash: state.deviceHash,
          region: state.license.region,
        }),
      );
      if (!isRecord(json) || json.code === "BILLING_NOT_ACTIVE" || json.ok !== true) {
        return ok(
          withLocalCapabilities(
            {
              ...state,
              license: { ...state.license, lastSeenNowMs: seenNow },
            },
            undefined,
            nowMs,
          ),
        );
      }
      const resp = json as Partial<LicenseStatusResponse>;
      const revoked = resp.revoked === true;
      const deviceActive = resp.deviceActive !== false;
      const nextPlan = readPlanCode(resp.planCode) ?? state.license.planCode ?? null;
      const nextExpires =
        resp.expiresAtMs === null || typeof resp.expiresAtMs === "number"
          ? resp.expiresAtMs
          : (state.license.expiresAtMs ?? null);
      const nextTier =
        revoked || !deviceActive ? "free" : (readTier(resp.tier) ?? state.license.tier);
      const nextError = revoked
        ? activateErrorMessage("LICENSE_REVOKED", locale)
        : !deviceActive
          ? msg.deviceUnboundNote
          : "";
      const nextDevices = deviceActive ? state.license.devices : [];
      const updated = withLocalCapabilities(
        {
          ...state,
          license: {
            ...state.license,
            tier: nextTier,
            planCode: nextPlan,
            expiresAtMs: nextExpires,
            revoked,
            devices: nextDevices,
            lastValidatedAtMs: nowMs,
            lastSeenNowMs: seenNow,
            lastError: nextError,
          },
        },
        undefined,
        nowMs,
      );
      return ok(updated);
    }
    case "unbind-device": {
      const json = await postJson(
        ctx.fetchImpl,
        UNBIND_URL,
        licenseUnbindBody({
          licenseKey: state.license.licenseKey,
          deviceId: command.deviceId,
          region: state.license.region,
        }),
      );
      if (!isRecord(json) || json.ok !== true) {
        const code = isRecord(json) && isUnbindError(json.errorCode) ? json.errorCode : "unreachable";
        const message = unbindErrorMessage(code, locale);
        const remaining =
          isRecord(json) && typeof json.unbindsRemaining === "number"
            ? json.unbindsRemaining
            : code === "UNBIND_QUOTA_EXCEEDED"
              ? 0
              : state.license.unbindsRemaining;
        const devices =
          code === "UNKNOWN_DEVICE"
            ? state.license.devices.filter((device) => device.deviceId !== command.deviceId)
            : state.license.devices;
        return fail(
          {
            ...state,
            license: {
              ...state.license,
              lastError: message,
              unbindsRemaining: remaining,
              devices,
            },
          },
          message,
        );
      }
      const remaining = typeof json.unbindsRemaining === "number" ? json.unbindsRemaining : state.license.unbindsRemaining;
      return ok({
        ...state,
        license: {
          ...state.license,
          unbindsRemaining: remaining,
          lastError: "",
          devices: state.license.devices.filter((device) => device.deviceId !== command.deviceId || device.current),
        },
      });
    }
    case "export-ledger": {
      if (!isProTier(effectiveTier)) return fail(state, msg.exportNeedPro);
      const snap = snapshotLedger(state.ledger, {
        retention: retentionForTier(effectiveTier),
        today: todayOf(state, nowMs),
      });
      const text = command.format === "json" ? exportLedgerJson(snap) : exportLedgerCsv(snap);
      return ok(state, null, text);
    }
    case "purified-view": {
      const hidden = BUNDLED_RULES_MANIFEST.sites.reduce((sum, site) => {
        const page = site.rules.filter((rule) => rule.page === command.route && rule.status === "active");
        return sum + page.reduce((inner, rule) => inner + rule.hides.length, 0);
      }, 0);
      return ok({
        ...state,
        ledger: recordLedger(state.ledger, todayOf(state, nowMs), {
          purifiedVisits: 1,
          elementsHidden: hidden,
        }),
      });
    }
    case "set-review-prompt":
      return ok({ ...state, reviewPromptStatus: command.status });
    case "dismiss-trial-reminder":
      return ok({ ...state, trialReminderDismissedAtMs: nowMs });
    default: {
      const unexpected: never = command;
      return fail(state, `${msg.unknownCommand} ${JSON.stringify(unexpected)}`);
    }
  }
}
