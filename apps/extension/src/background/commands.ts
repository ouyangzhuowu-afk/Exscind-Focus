import type { FocusRejection, LicenseActivateResponse, LicenseTier, ReduceResult } from "@aegis/core";
import {
  BUNDLED_RULES_MANIFEST,
  classifyUrl,
} from "@aegis/rules";
import {
  classifyL1,
  createFocusMachine,
  exportLedgerCsv,
  exportLedgerJson,
  formatLocalDate,
  isFocusLocked,
  isProIntent,
  isProTier,
  monthlyPassAllowance,
  recordLedger,
  reduceFocus,
  retentionForTier,
  snapshotLedger,
  startIntentSession,
  TEMP_RELEASE_MS,
  toIntentPageInput,
  validateEssay,
  zhCN,
  zonedParts,
} from "@aegis/core";
import { askByok } from "./byok";
import type { DeviationBanner, ExtRequest } from "../shared/messages";
import { withLocalCapabilities, type LicenseDevice, type Persisted } from "../shared/model";
import { capabilityTier } from "../shared/release";
import { buildTempPauseFeedback, normalizePage } from "../shared/feedback";
import { ACTIVATE_URL, FEEDBACK_URL, UNBIND_URL } from "../shared/endpoints";
import { dayBucket } from "../shared/hash";
import { TONIGHT_SCHEDULE_ID, tonightSchedule } from "../shared/scheduleTime";

export interface CommandContext {
  nowMs: number;
  online: boolean;
  fetchImpl: typeof fetch;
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

function explain(error: FocusRejection): string {
  switch (error.code) {
    case "pro_required":
      return "周期排期属于 Pro。免费版单次专注锁最长 60 分钟。";
    case "schedule_active":
      return "当前排期正在生效，不能直接修改或删除。";
    case "invalid_schedule":
      return "排期时间无效。";
    case "invalid_duration":
      return "专注时长无效。";
    case "not_found":
      return "没有找到这条排期。";
    case "duplicate_schedule":
      return "这条排期已经存在。";
    case "pass_unavailable":
      if (error.reason === "offline_synced") return zhCN.unlock.offlinePassDisabled;
      if (error.reason === "free_tier") return "紧急通行证属于 Pro。";
      return "本月紧急通行证已经用完。";
    case "not_ready":
      return "当前没有生效中的专注锁。";
    case "essay_rejected":
      return zhCN.unlock.duplicateHint;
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
  if (next.intentSession && ctx.nowMs >= next.intentSession.endsAtMs) {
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

function readDevices(value: unknown): LicenseDevice[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!isRecord(item)) return [];
    if (typeof item.alias !== "string" || typeof item.lastActiveDate !== "string") return [];
    return [{ alias: item.alias, lastActiveDate: item.lastActiveDate, current: false }];
  });
}

function deviation(goal: string): DeviationBanner {
  return {
    body: zhCN.deviation.body(goal),
    primary: zhCN.deviation.primary,
    secondary: zhCN.deviation.secondary,
    dismiss: zhCN.deviation.dismiss,
  };
}

export async function handleCommand(
  incoming: Persisted,
  command: ExtRequest,
  ctx: CommandContext,
): Promise<CommandOutcome> {
  const state = project(withLocalCapabilities(incoming), ctx);
  const nowMs = ctx.nowMs;

  switch (command.type) {
    case "get-snapshot":
      return ok(state);
    case "set-purification":
      return ok({
        ...state,
        settings: { ...state.settings, purificationEnabled: command.enabled },
      });
    case "set-theme":
      return ok({
        ...state,
        settings: { ...state.settings, themeMode: command.themeMode },
      });
    case "save-sites":
      return ok({
        ...state,
        settings: { ...state.settings, enabledSites: [...command.sites] },
      });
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
      if (reduced.error) return fail(state, explain(reduced.error));
      return ok({ ...applyEffects(state, reduced, nowMs), focusAccrualFromMs: nowMs });
    }
    case "pause-page": {
      const page = normalizePage(command.url);
      if (!page) return fail(state, "无法识别当前页面");
      const pauses = [
        ...state.pauses.filter((pause) => !(pause.host === page.host && pause.path === page.path)),
        {
          id: `p-${nowMs}`,
          host: page.host,
          path: page.path,
          untilMs: nowMs + TEMP_RELEASE_MS,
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
          ruleVersion: BUNDLED_RULES_MANIFEST.version,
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
      if (!goal) return fail(state, "先写下一件要完成的事。");
      const plan = startIntentSession({
        tier: capabilityTier(state.license.tier),
        goal,
        nowMs,
        today: todayOf(state, nowMs),
        quota: state.intentQuota,
        id: `intent-${nowMs}`,
      });
      if (!plan.ok) return fail(state, zhCN.intent.freeQuota(0));
      return ok({ ...state, intentSession: plan.session, intentQuota: plan.quota });
    }
    case "intent-check": {
      const session = state.intentSession;
      if (!session || nowMs >= session.endsAtMs) return ok(state);
      const page = toIntentPageInput({
        goal: session.goal,
        url: command.url,
        title: command.title,
        metaDescription: command.metaDescription,
        firstScreenText: command.firstScreenText,
      });
      const allowlist = state.hostAllows.map((allow) => allow.host);
      let verdict = classifyL1({ goal: session.goal, page, allowlist });
      if (
        verdict.needsHigherTier &&
        state.settings.byokEnabled &&
        state.settings.byokConsent &&
        state.settings.byokProvider !== "off"
      ) {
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
      return ok(state, deviation(session.goal));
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
      if (reduced.error) return fail(state, explain(reduced.error));
      return ok(applyEffects(state, reduced, nowMs));
    }
    case "guard-submit": {
      if (state.focus.phase.kind !== "writing") return fail(state, explain({ code: "not_ready" }));
      const essay = validateEssay(command.text, state.focus.phase.essayTier);
      const reduced = reduceFocus(state.focus, {
        type: "submit_essay",
        nowMs,
        accepted: essay.accepted,
      });
      if (reduced.error) return fail(state, explain(reduced.error));
      return ok(applyEffects(state, reduced, nowMs));
    }
    case "guard-tick": {
      const reduced = reduceFocus(state.focus, {
        type: "focus_tick",
        nowMs,
        deltaMs: command.deltaMs,
        tabVisible: command.tabVisible,
        windowFocused: command.windowFocused,
      });
      return ok(applyEffects(state, reduced, nowMs));
    }
    case "guard-return": {
      const reduced = reduceFocus(state.focus, { type: "return_to_focus", nowMs });
      if (reduced.error) return fail(state, explain(reduced.error));
      return ok(applyEffects(state, reduced, nowMs));
    }
    case "guard-confirm": {
      const reduced = reduceFocus(state.focus, { type: "confirm_release", nowMs });
      if (reduced.error) return fail(state, explain(reduced.error));
      return ok(applyEffects(state, reduced, nowMs));
    }
    case "guard-pass": {
      const reduced = reduceFocus(state.focus, { type: "use_pass", nowMs });
      if (reduced.error) return fail(state, explain(reduced.error));
      return ok(applyEffects(state, reduced, nowMs));
    }
    case "set-tonight": {
      let next: Persisted = {
        ...state,
        settings: { ...state.settings, tonightLock: command.enabled },
      };
      if (isProTier(capabilityTier(next.license.tier))) {
        const exists = next.focus.lock.schedules.some((item) => item.id === TONIGHT_SCHEDULE_ID);
        if (command.enabled && !exists) {
          const reduced = reduceFocus(next.focus, {
            type: "add_schedule",
            nowMs,
            schedule: tonightSchedule(TONIGHT_SCHEDULE_ID),
          });
          if (reduced.error) return fail(state, explain(reduced.error));
          next = applyEffects(next, reduced, nowMs);
        }
        if (!command.enabled && exists) {
          const reduced = reduceFocus(next.focus, {
            type: "delete_schedule",
            nowMs,
            scheduleId: TONIGHT_SCHEDULE_ID,
          });
          if (reduced.error) return fail(state, explain(reduced.error));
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
      if (reduced.error) return fail(state, explain(reduced.error));
      return ok(applyEffects(state, reduced, nowMs));
    }
    case "update-schedule": {
      const reduced = reduceFocus(state.focus, {
        type: "update_schedule",
        nowMs,
        schedule: command.schedule,
      });
      if (reduced.error) return fail(state, explain(reduced.error));
      return ok(applyEffects(state, reduced, nowMs));
    }
    case "delete-schedule": {
      const reduced = reduceFocus(state.focus, {
        type: "delete_schedule",
        nowMs,
        scheduleId: command.scheduleId,
      });
      if (reduced.error) return fail(state, explain(reduced.error));
      return ok(applyEffects(state, reduced, nowMs));
    }
    case "set-byok": {
      if (command.enabled && !command.consent) {
        return fail(state, "开启远程 BYOK 前，需要确认外发字段边界。");
      }
      if (command.enabled && !isProIntent(capabilityTier(state.license.tier))) {
        return fail(state, "远程 BYOK 属于 Pro。免费版只运行 L1。");
      }
      return ok({
        ...state,
        settings: {
          ...state.settings,
          byokEnabled: command.enabled && command.consent,
          byokConsent: command.consent,
          byokEndpoint: command.endpoint.trim(),
          byokApiKey: command.apiKey,
          byokProvider: command.enabled ? command.provider : "off",
        },
      });
    }
    case "activate-license": {
      const json = await postJson(ctx.fetchImpl, ACTIVATE_URL, {
        code: command.code.trim(),
        deviceHash: state.deviceHash,
        region: command.region,
      });
      if (!isRecord(json)) {
        return fail(
          { ...state, license: { ...state.license, region: command.region, lastError: "激活服务暂时不可达" } },
          "激活服务暂时不可达",
        );
      }
      const response = json as Partial<LicenseActivateResponse>;
      if (response.ok !== true) {
        const devices = readDevices(response.devices);
        const current = state.license.devices.find((device) => device.current);
        const merged = current ? [current, ...devices] : devices;
        const message =
          response.errorCode === "DEVICE_LIMIT_REACHED"
            ? "已达到 3 台设备上限"
            : response.errorCode === "REGION_MISMATCH"
              ? "授权码与所选地区不一致"
              : response.errorCode === "ALREADY_REDEEMED"
                ? "这枚补差码已经核销"
                : "激活码无效";
        return fail(
          {
            ...state,
            license: {
              ...state.license,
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
      const half = response.proPlusHalfPrice === true || isProTier(tier);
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
      return ok({
        ...state,
        focus: machine,
        license: {
          tier,
          region: command.region,
          proPlusHalfPrice: half,
          proPlusSyncEnabled: state.license.proPlusSyncEnabled,
          devices: [{ alias: "本机", lastActiveDate: today, current: true }],
          unbindsRemaining: response.unbindsRemaining ?? state.license.unbindsRemaining,
          lastError: "",
        },
      });
    }
    case "unbind-device": {
      const json = await postJson(ctx.fetchImpl, UNBIND_URL, {
        code: state.deviceHash,
        deviceAlias: command.alias,
      });
      if (!isRecord(json) || json.ok !== true) {
        const message =
          isRecord(json) && json.errorCode === "UNBIND_QUOTA_EXCEEDED"
            ? "30 天内的自助解绑次数已用完"
            : "解绑服务暂时不可达";
        return fail(
          { ...state, license: { ...state.license, lastError: message } },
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
          devices: state.license.devices.filter((device) => device.alias !== command.alias || device.current),
        },
      });
    }
    case "export-ledger": {
      const exportTier = capabilityTier(state.license.tier);
      if (!isProTier(exportTier)) return fail(state, "终身导出属于 Pro。");
      const snap = snapshotLedger(state.ledger, {
        retention: retentionForTier(exportTier),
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
      return fail(state, `未知指令 ${JSON.stringify(unexpected)}`);
    }
  }
}
