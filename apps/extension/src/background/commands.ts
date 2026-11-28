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
    ? "Emergency passes cannot be used on the tamper guard page. Write 150 words and wait through the 60s cooldown."
    : "防篡改保护页不支持使用通行证，请完成 150 字说明与 60 秒冷静期";
}

function cmdText(locale: CopyLocale) {
  return locale === "en-US"
    ? {
        invalidCategories: "Could not save rule categories for this site.",
        freeSiteLimit: `Free allows up to ${FREE_MAX_SITES} platforms with unlimited home cleanup. Upgrade to Pro for all 6.`,
        freeSceneLimit:
          "Deep scenes and Douyin scroll-lock belong to Pro. Free keeps unlimited home-feed cleanup.",
        unrecognizedPage: "Could not identify the current page.",
        emptyGoal: "Write down one thing you want to finish first.",
        byokNeedConsent: "Confirm what fields are sent out before enabling remote BYOK.",
        byokNeedPro: "Remote BYOK is included in Pro. Free keeps detection local (L1).",
        byokOkOllama: "Connected. Local Ollama responded.",
        byokOkRemote: "Connected. Remote endpoint responded.",
        exportNeedPro: "Lifetime export is included in Pro.",
        deviceUnboundNote: "This device was unbound from your license. Re-activate here to restore Pro.",
        focusLockProtected:
          "Focus lock is active. Disabling purification, sites, scenes, or pausing pages is blocked until you unlock.",
        unknownCommand: "Unknown command",
      }
    : {
        invalidCategories: "无法保存这个站点的净化项。",
        freeSiteLimit: `免费版支持自选 ${FREE_MAX_SITES} 个平台（无限次首页净化），升级 Pro 解锁全部 6 站。`,
        freeSceneLimit: "专题/侧栏/搜索/导航深度净化与抖音防滑切属于 Pro，免费版永久保留首页净化。",
        unrecognizedPage: "无法识别当前页面",
        emptyGoal: "先写下一件要完成的事。",
        byokNeedConsent: "开启远程 BYOK 前，需要确认外发字段边界。",
        byokNeedPro: "远程 BYOK 属于 Pro。免费版只运行 L1。",
        byokOkOllama: "连接正常，本地 Ollama 可以响应。",
        byokOkRemote: "连接正常，远程端点可以响应。",
        exportNeedPro: "终身导出属于 Pro。",
        deviceUnboundNote: "这台设备已被解绑，请重新激活授权以恢复 Pro。",
        focusLockProtected: "专注锁生效中，不可关闭净化、停用平台或临时放行。如需调整请先完成临时解锁。",
        unknownCommand: "未知指令",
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
}

function ok(
  state: Persisted,
  banner: DeviationBanner | null = null,
  exportText = "",
  closeTab = false,
): CommandOutcome {
  return { state, error: "", exportText, banner, closeTab };
}

function fail(state: Persisted, error: string): CommandOutcome {
  return { state, error, exportText: "", banner: null, closeTab: false };
}

function explain(error: FocusRejection, locale: CopyLocale): string {
  const en = locale === "en-US";
  switch (error.code) {
    case "pro_required":
      return en
        ? "Recurring schedules are included in Pro. Free ad-hoc locks support up to 60 minutes."
        : "周期排期属于 Pro。免费版单次专注锁最长 60 分钟。";
    case "schedule_active":
      return en
        ? "This schedule is currently active and cannot be edited or deleted."
        : "当前排期正在生效，不能直接修改或删除。";
    case "invalid_schedule":
      return en ? "Schedule time range is invalid." : "排期时间无效。";
    case "invalid_duration":
      return en ? "Focus lock duration is invalid." : "专注时长无效。";
    case "not_found":
      return en ? "Schedule not found." : "没有找到这条排期。";
    case "duplicate_schedule":
      return en ? "This schedule already exists." : "这条排期已经存在。";
    case "pass_unavailable":
      if (error.reason === "offline_synced") return copyFor(locale).unlock.offlinePassDisabled;
      if (error.reason === "free_tier") {
        return en ? "Emergency passes are included in Pro." : "紧急通行证属于 Pro。";
      }
      return en
        ? "You have used all emergency passes for this month."
        : "本月紧急通行证已经用完。";
    case "not_ready":
      return en ? "No active focus lock right now." : "当前没有生效中的专注锁。";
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
    next = { ...next, focusAccrualFromMs: null };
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
        ? "This license key already has 3 bound devices. Unbind one first to activate here."
        : "这枚授权码已绑定 3 台设备，请先解绑一台旧设备再激活。";
    case "REGION_MISMATCH":
      return en
        ? "This license key does not match the selected region. Switch region and retry."
        : "这枚授权码与所选地区不一致，请切换地区后再试。";
    case "INVALID_LICENSE":
      return en
        ? "License key not found. Check it and try again."
        : "没有找到这枚授权码，请核对后重试。";
    case "LICENSE_REVOKED":
      return en
        ? "This license key has been disabled following a refund or dispute."
        : "该激活码因退款或争议已被停用，如需继续使用请重新获取授权。";
    case "LICENSE_EXPIRED":
      return en
        ? "This subscription has ended. Your local preferences and ledger are preserved — renew to restore Pro."
        : "该订阅已到期，你的规则偏好与专注账本已完整保留，续费后即可恢复 Pro。";
    case "PAYLOAD_REJECTED":
      return en
        ? "Invalid license key format. Check for extra spaces."
        : "授权码格式不对，请检查是否多复制了空格。";
    case "BILLING_NOT_ACTIVE":
      return en
        ? "License activation is paused during public beta — all local features are already unlocked."
        : "公开测试期间暂未开放激活，全部本地功能已免费开启。";
    case "unreachable":
      return en ? "Activation service is temporarily unreachable." : "激活服务暂时不可达";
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
        ? "License key not found. Check your entry and try again."
        : "没有找到这枚授权码，请检查是否输入正确。";
    case "UNKNOWN_DEVICE":
      return en
        ? "That device binding was not found. It may already be unbound."
        : "没有找到这台已绑定设备，可能已被解绑。";
    case "REGION_MISMATCH":
      return en
        ? "Selected region does not match this license key. Switch region and retry."
        : "授权码地区与当前选择不一致，请切换后重试。";
    case "UNBIND_QUOTA_EXCEEDED":
      return en
        ? "All 3 self-service unbinds for this 30-day window have been used."
        : "30 天内最多自助解绑 3 次，本月额度已用完。";
    case "unreachable":
      return en ? "Unbind service is temporarily unreachable." : "解绑服务暂时不可达";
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
      const plan = startIntentSession({
        tier: effectiveTier,
        goal,
        nowMs,
        today: todayOf(state, nowMs),
        quota: state.intentQuota,
        id: `intent-${nowMs}`,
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
      let verdict = classifyL1({ goal: session.goal, page, allowlist });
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
      return ok(state, deviation(session.goal, locale));
    }
    case "intent-action": {
      if (command.action === "end") return ok({ ...state, intentSession: null });
      if (command.action === "allow") {
        return ok({
          ...state,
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
      return ok(applyEffects(state, reduced, nowMs));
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
    default: {
      const unexpected: never = command;
      return fail(state, `${msg.unknownCommand} ${JSON.stringify(unexpected)}`);
    }
  }
}
