import {
  FREE_MAX_LOCK_MS,
  hostAllowed,
  isProTier,
  reduceFocus,
  sanitizeNegativeTerms,
  type FocusLockState,
  type PageRouteId,
} from "@aegis/core";
import { BUNDLED_RULES_MANIFEST, classifyUrl } from "@aegis/rules";
import { scheduleAlarms } from "./alarms";
import { expandIntentGoal } from "./byok";
import { handleCommand } from "./commands";
import type { CommandContext, CommandOutcome, GuardAttention } from "./commands";
import { syncOptionalIntentFromChrome } from "./optionalIntent";
import { fetchRemoteRules } from "./remoteRules";
import { extensionTabsToGuard, focusLockEngaged, registerTamperGuards } from "./tamper";
import type { TamperChrome } from "./tamper";
import type { ExtRequest } from "../shared/messages";
import type { Persisted } from "../shared/model";
import {
  createPersisted,
  effectiveTierForState,
  mirrorFromState,
  normalizeSettings,
  PERSIST_KEY,
  toSnapshot,
  withLocalCapabilities,
} from "../shared/model";
import { extensionCopyFor } from "../shared/i18n";
import { detectBrowserLocale, resolveLocale } from "../shared/locale";
import { buildUninstallUrl } from "../shared/growth";
import { MIRROR_STORAGE_KEY } from "../shared/mirror";
import { PRESET_SITE_HOSTS } from "../shared/hosts";
import { randomHex, sha256Hex } from "../shared/hash";
import { localTimeZone } from "../shared/scheduleTime";

async function readPersisted(nowMs: number = Date.now()): Promise<Persisted> {
  const stored = await chrome.storage.local.get(PERSIST_KEY);
  const raw = stored[PERSIST_KEY];
  const timeZone = localTimeZone();
  if (typeof raw !== "object" || raw === null || (raw as { version?: number }).version !== 1) {
    return withLocalCapabilities(createPersisted(nowMs, timeZone), undefined, nowMs);
  }
  const state = raw as Persisted;
  let next = state;
  next = { ...next, settings: normalizeSettings(next.settings) };
  if (next.salt.length < 16) next = { ...next, salt: randomHex(32) };
  if (next.deviceHash.length < 16) {
    next = { ...next, deviceHash: await sha256Hex(randomHex(32)) };
  }
  if (!Array.isArray(next.degradedRoutes)) next = { ...next, degradedRoutes: [] };
  if (typeof next.lastCooldownTickAtMs !== "number" || !Number.isFinite(next.lastCooldownTickAtMs)) {
    next = { ...next, lastCooldownTickAtMs: null };
  }
  return withLocalCapabilities(next, undefined, nowMs);
}

async function writePersisted(state: Persisted, nowMs: number): Promise<void> {
  const mirror = JSON.stringify(mirrorFromState(state, nowMs));
  await chrome.storage.local.set({
    [PERSIST_KEY]: state,
    [MIRROR_STORAGE_KEY]: mirror,
  });
}

async function broadcast(state: Persisted, nowMs: number): Promise<void> {
  const mirror = mirrorFromState(state, nowMs);
  const tabs = await chrome.tabs.query({}).catch(() => []);
  await Promise.all(
    tabs.map(async (tab) => {
      if (tab.id === undefined) return;
      await chrome.tabs.sendMessage(tab.id, { type: "sync-mirror", mirror }).catch(() => undefined);
    }),
  );
}

export interface RemotePaint {
  prevCss: string;
  nextCss: string;
}

export function planRemoteUpdate(
  state: Persisted,
  remote: { css: string; version: string; degradedRoutes: readonly PageRouteId[] },
): { state: Persisted; paint: RemotePaint | null } {
  const next: Persisted = {
    ...state,
    remoteCss: remote.css,
    remoteVersion: remote.version,
    degradedRoutes: [...remote.degradedRoutes],
  };
  if (remote.version === BUNDLED_RULES_MANIFEST.version) return { state: next, paint: null };
  if (state.remoteVersion === remote.version && state.remoteCss === remote.css) {
    return { state: next, paint: null };
  }
  return { state: next, paint: { prevCss: state.remoteCss, nextCss: remote.css } };
}

export async function paintRemote(
  queryTabs: (queryInfo: { url: string[] }) => Promise<readonly { id?: number | undefined }[]>,
  scripting: {
    removeCSS: (details: { target: { tabId: number }; css: string }) => Promise<unknown>;
    insertCSS: (details: { target: { tabId: number }; css: string }) => Promise<unknown>;
  },
  prevCss: string,
  nextCss: string,
): Promise<void> {
  const tabs = await queryTabs({ url: [...PRESET_SITE_HOSTS] });
  await Promise.all(
    tabs.map(async (tab) => {
      if (tab.id === undefined) return;
      const target = { tabId: tab.id };
      if (prevCss) await scripting.removeCSS({ target, css: prevCss }).catch(() => undefined);
      if (nextCss) await scripting.insertCSS({ target, css: nextCss }).catch(() => undefined);
    }),
  );
}

let stateQueue: Promise<void> = Promise.resolve();

export function enqueueStateOp<T>(operation: () => Promise<T>): Promise<T> {
  const run = stateQueue.then(operation);
  stateQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export interface StateIo {
  read: () => Promise<Persisted>;
  write: (state: Persisted, nowMs: number) => Promise<void>;
  schedule?: (state: Persisted, nowMs: number) => Promise<void>;
  broadcast?: (state: Persisted, nowMs: number) => Promise<void>;
  sweep?: (state: Persisted, nowMs: number) => Promise<void>;
}

export async function verifyGuardFocus(
  api: {
    tabs: { get: (tabId: number) => Promise<{ active?: boolean; windowId?: number }> };
    windows: { get: (windowId: number) => Promise<{ focused?: boolean }> };
  },
  tabId: number | undefined,
): Promise<GuardAttention> {
  if (tabId === undefined) return { tabVisible: false, windowFocused: false };
  try {
    const tab = await api.tabs.get(tabId);
    if (tab.active !== true || tab.windowId === undefined) {
      return { tabVisible: false, windowFocused: false };
    }
    const parent = await api.windows.get(tab.windowId);
    if (parent.focused !== true) return { tabVisible: false, windowFocused: false };
    return { tabVisible: true, windowFocused: true };
  } catch {
    return { tabVisible: false, windowFocused: false };
  }
}

export async function sweepOpenExtensionPages(
  api: {
    runtime: { getURL: (path: string) => string };
    tabs: {
      query: (
        queryInfo: chrome.tabs.QueryInfo,
      ) => Promise<ReadonlyArray<{ id?: number | undefined; url?: string | undefined }>>;
      update: (tabId: number, props: { url: string }) => Promise<unknown> | void;
    };
  },
  lock: FocusLockState,
  nowMs: number,
  tier?: "free" | "pro" | "pro_ai",
): Promise<void> {
  let tabs: readonly { id?: number | undefined; url?: string | undefined }[] = [];
  try {
    tabs = await api.tabs.query({});
  } catch {
    return;
  }
  const guardUrl = `${api.runtime.getURL("guard.html")}?reason=extensions_tamper`;
  const updates = extensionTabsToGuard({
    tabs,
    lock,
    nowMs,
    guardUrl,
    ...(tier !== undefined ? { tier } : {}),
  });
  await Promise.all(
    updates.map((item) => Promise.resolve(api.tabs.update(item.tabId, { url: item.url })).catch(() => undefined)),
  );
}

export async function applySerializedCommand(
  store: StateIo,
  command: ExtRequest,
  ctx: CommandContext,
  extras?: {
    prepare?: (state: Persisted, nowMs: number) => Promise<Persisted>;
    attention?: () => Promise<GuardAttention>;
    finalize?: (outcome: CommandOutcome, nowMs: number) => Promise<void>;
  },
): Promise<CommandOutcome> {
  return enqueueStateOp(async () => {
    const nowMs = ctx.nowMs;
    const loaded = await store.read();
    const prepared = extras?.prepare ? await extras.prepare(loaded, nowMs) : loaded;
    const prevMirror = store.broadcast ? JSON.stringify(mirrorFromState(prepared, nowMs)) : "";
    const guardAttention = extras?.attention ? await extras.attention() : ctx.guardAttention;
    const outcome = await handleCommand(prepared, command, {
      nowMs,
      online: ctx.online,
      fetchImpl: ctx.fetchImpl,
      ...(guardAttention ? { guardAttention } : {}),
    });
    await store.write(outcome.state, nowMs);
    if (store.schedule) await store.schedule(outcome.state, nowMs);
    if (store.broadcast && JSON.stringify(mirrorFromState(outcome.state, nowMs)) !== prevMirror) {
      await store.broadcast(outcome.state, nowMs);
    }
    if (store.sweep && focusLockEngaged(loaded.focus.lock, outcome.state.focus.lock, nowMs)) {
      await store.sweep(outcome.state, nowMs);
    }
    if (extras?.finalize) await extras.finalize(outcome, nowMs);
    return outcome;
  });
}

const extensionStore: StateIo = {
  read: () => readPersisted(),
  write: (state, nowMs) => writePersisted(state, nowMs),
  schedule: (state, nowMs) => scheduleAlarms(state, nowMs),
  broadcast: (state, nowMs) => broadcast(state, nowMs),
  sweep: (state, nowMs) =>
    sweepOpenExtensionPages(
      {
        runtime: { getURL: (path) => chrome.runtime.getURL(path) },
        tabs: {
          query: (queryInfo) => chrome.tabs.query(queryInfo),
          update: (tabId, props) => chrome.tabs.update(tabId, props),
        },
      },
      state.focus.lock,
      nowMs,
      effectiveTierForState(state, nowMs),
    ),
};

function liveContext(): CommandContext {
  return {
    get nowMs() {
      return Date.now();
    },
    get online() {
      return navigator.onLine;
    },
    fetchImpl: fetch,
  };
}

export async function refreshRemoteRulesInBackground(
  store: StateIo,
  fetchImpl: typeof fetch,
  paint?: (prevCss: string, nextCss: string) => Promise<void>,
): Promise<boolean> {
  const remote = await fetchRemoteRules(fetchImpl);
  if (!remote) return false;
  const paintTask = await enqueueStateOp(async () => {
    const nowMs = Date.now();
    const current = await store.read();
    const planned = planRemoteUpdate(current, remote);
    await store.write(planned.state, nowMs);
    return planned.paint;
  });
  if (paintTask && paint) {
    await paint(paintTask.prevCss, paintTask.nextCss).catch(() => undefined);
  }
  return true;
}

async function onAlarm(name: string): Promise<void> {
  await applySerializedCommand(extensionStore, { type: "get-snapshot" }, liveContext(), {
    prepare: async (state, nowMs) => {
      if (name === "tonight" && state.settings.tonightLock && !isProTier(effectiveTierForState(state, nowMs))) {
        const reduced = reduceFocus(state.focus, {
          type: "start_ad_hoc",
          nowMs,
          durationMs: FREE_MAX_LOCK_MS,
        });
        if (!reduced.error) return { ...state, focus: reduced.state, focusAccrualFromMs: nowMs };
      }
      return state;
    },
    finalize: async (outcome) => {
      if (name === "startup") {
        await syncOptionalIntentFromChrome(outcome.state.settings.allSitesOptIn);
        await syncUninstallUrl(outcome.state);
      }
    },
  });
  if (name === "license-refresh" || name === "startup") {
    void applySerializedCommand(extensionStore, { type: "refresh-license" }, liveContext());
  }
  if (name === "rules-refresh" || name === "startup") {
    void refreshRemoteRulesInBackground(extensionStore, fetch, (prevCss, nextCss) =>
      paintRemote(
        (queryInfo) => chrome.tabs.query(queryInfo),
        {
          removeCSS: (details) => chrome.scripting.removeCSS(details),
          insertCSS: (details) => chrome.scripting.insertCSS(details),
        },
        prevCss,
        nextCss,
      ),
    );
  }
}

const PORTAL_HOME_ROUTES = new Set([
  "bilibili.home",
  "youtube.home",
  "zhihu.home",
  "x.home",
  "xiaohongshu.explore",
  "xiaohongshu.section",
  "douyin.home",
  "douyin.video",
  "douyin.search",
  "douyin.section",
  "reddit.home",
  "instagram.home",
  "instagram.reels",
  "instagram.explore",
  "linkedin.home",
  "tiktok.home",
  "tiktok.video",
  "tiktok.section",
]);

function ensurePortalInjected(tabId: number | undefined, route: string | null | undefined): Promise<void> {
  if (tabId === undefined || !route || !PORTAL_HOME_ROUTES.has(route)) return Promise.resolve();
  return chrome.scripting
    .executeScript({ target: { tabId }, files: ["portal.js"] })
    .then(() => undefined)
    .catch(() => undefined);
}

function syncUninstallUrl(state: Persisted): Promise<void> {
  try {
    const runtime = chrome?.runtime;
    if (!runtime?.setUninstallURL) return Promise.resolve();
    const version = runtime.getManifest?.()?.version ?? "1.8.4";
    const url = buildUninstallUrl(resolveLocale(state.settings.locale), version);
    return Promise.resolve(runtime.setUninstallURL(url)).catch(() => undefined);
  } catch {
    return Promise.resolve();
  }
}

function install(): void {
  chrome.tabs?.onUpdated?.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status !== "complete" || !tab.url) return;
    const classified = classifyUrl(tab.url);
    if (classified) void ensurePortalInjected(tabId, classified.route);
  });
  chrome.runtime.onInstalled.addListener((details) => {
    void enqueueStateOp(async () => {
      const nowMs = Date.now();
      const state = await readPersisted();
      await writePersisted(state, nowMs);
      await scheduleAlarms(state, nowMs);
      await syncUninstallUrl(state);
      if (details.reason === "install") {
        await chrome.tabs.create({ url: chrome.runtime.getURL("onboarding.html") });
      }
    });
  });

  chrome.runtime.onStartup.addListener(() => {
    void onAlarm("startup");
  });

  chrome.alarms.onAlarm.addListener((alarm) => {
    void onAlarm(alarm.name);
  });

  chrome.runtime.onMessage.addListener((rawMessage: ExtRequest, sender, sendResponse) => {
    const message: ExtRequest =
      rawMessage.type === "pause-page" && rawMessage.tabId < 0 && sender.tab?.id !== undefined
        ? { ...rawMessage, tabId: sender.tab.id }
        : rawMessage;
    void applySerializedCommand(extensionStore, message, liveContext(), {
      ...(message.type === "guard-tick"
        ? {
            attention: () =>
              verifyGuardFocus(
                {
                  tabs: { get: (tabId) => chrome.tabs.get(tabId) },
                  windows: { get: (windowId) => chrome.windows.get(windowId) },
                },
                sender.tab?.id,
              ),
          }
        : {}),
      finalize: async (outcome, nowMs) => {
        if (message.type === "set-all-sites") {
          await syncOptionalIntentFromChrome(outcome.state.settings.allSitesOptIn);
        }
        if (message.type === "set-locale") {
          await syncUninstallUrl(outcome.state);
        }
        const portalRoute =
          message.type === "purified-view"
            ? message.route
            : message.type === "intent-check"
              ? classifyUrl(message.url)?.route
              : null;
        if (portalRoute) {
          await ensurePortalInjected(sender.tab?.id, portalRoute);
        }
        if (message.type === "start-intent" && outcome.error.length === 0 && outcome.state.intentSession) {
          const started = outcome.state.intentSession;
          const settings = outcome.state.settings;
          const byokReady =
            settings.byokEnabled &&
            settings.byokProvider !== "off" &&
            settings.byokEndpoint.trim().length > 0 &&
            (settings.byokProvider === "ollama" || settings.byokConsent);
          if (byokReady) {
            void (async () => {
              const expanded = await expandIntentGoal({
                provider: settings.byokProvider,
                endpoint: settings.byokEndpoint,
                apiKey: settings.byokApiKey,
                goal: started.goal,
                ...(started.exclude ? { exclude: started.exclude } : {}),
                ...(outcome.state.intentDismissedTerms?.length
                  ? { dismissedTerms: outcome.state.intentDismissedTerms }
                  : {}),
                fetchImpl: fetch,
              });
              if (!expanded) return;
              await enqueueStateOp(async () => {
                const stampMs = Date.now();
                const current = await extensionStore.read();
                const active = current.intentSession;
                if (!active || active.id !== started.id) return;
                const existing = active.profile;
                const mergedPositives = Array.from(
                  new Set([...(existing?.positiveTerms ?? []), ...expanded.positiveTerms]),
                ).slice(0, 48);
                const mergedAllowed = Array.from(
                  new Set([...(existing?.allowedTopics ?? []), ...expanded.allowedTopics]),
                ).slice(0, 16);
                const dismissed = current.intentDismissedTerms ?? [];
                const mergedProfile = {
                  positiveTerms: mergedPositives,
                  negativeTerms: sanitizeNegativeTerms(
                    [...(existing?.negativeTerms ?? []), ...expanded.negativeTerms],
                    {
                      goal: active.goal,
                      positiveTerms: mergedPositives,
                      allowedTopics: mergedAllowed,
                      dismissedTerms: dismissed,
                    },
                  ).slice(0, 32),
                  allowedTopics: mergedAllowed,
                  blockedTopics: sanitizeNegativeTerms(
                    [...(existing?.blockedTopics ?? []), ...expanded.blockedTopics],
                    {
                      goal: active.goal,
                      positiveTerms: mergedPositives,
                      allowedTopics: mergedAllowed,
                      dismissedTerms: dismissed,
                    },
                  ).slice(0, 32),
                  ...(dismissed.length > 0 ? { dismissedTerms: dismissed.slice(0, 32) } : {}),
                  expandedBy: expanded.expandedBy,
                };
                const updated: Persisted = {
                  ...current,
                  intentSession: {
                    ...active,
                    engine: expanded.expandedBy === "ollama" ? "on_device" : "byok",
                    profile: mergedProfile,
                  },
                };
                await extensionStore.write(updated, stampMs);
                if (extensionStore.broadcast) await extensionStore.broadcast(updated, stampMs);
              });
            })().catch(() => undefined);
          }
        }
        if (message.type === "intent-check" && outcome.redirectUrl && sender.tab?.id !== undefined) {
          await chrome.tabs
            .update(sender.tab.id, { url: chrome.runtime.getURL(outcome.redirectUrl) })
            .catch(() => undefined);
        }
        if (
          message.type === "intent-check" &&
          !outcome.redirectUrl &&
          outcome.banner &&
          sender.tab?.id !== undefined
        ) {
          const target =
            sender.frameId !== undefined
              ? { tabId: sender.tab.id, frameIds: [sender.frameId] }
              : { tabId: sender.tab.id };
          await chrome.scripting
            .executeScript({ target, files: ["intent-host.js"] })
            .catch(() => undefined);
          const bannerPayload = { type: "intent-banner", banner: outcome.banner };
          const sendBanner =
            sender.frameId !== undefined
              ? chrome.tabs.sendMessage(sender.tab.id, bannerPayload, { frameId: sender.frameId })
              : chrome.tabs.sendMessage(sender.tab.id, bannerPayload);
          await sendBanner.catch(() => undefined);
        }
        if (message.type === "intent-action" && (message.action === "end" || message.action === "allow")) {
          const openTabs = await chrome.tabs.query({}).catch(() => []);
          await Promise.all(
            openTabs.map(async (tab) => {
              if (tab.id === undefined) return;
              if (message.action === "allow") {
                let host = "";
                try {
                  host = tab.url ? new URL(tab.url).hostname : "";
                } catch {
                  host = "";
                }
                if (!host || !hostAllowed(host, [message.host])) return;
              }
              await chrome.tabs
                .sendMessage(tab.id, { type: "intent-banner", banner: null })
                .catch(() => undefined);
            }),
          );
        }
        if (outcome.closeTab && sender.tab?.id !== undefined) {
          await chrome.tabs.remove(sender.tab.id).catch(() => undefined);
        }
        if (
          (message.type === "guard-confirm" || message.type === "guard-pass") &&
          outcome.state.focus.lock.releaseUntilMs !== null
        ) {
          await scheduleAlarms(outcome.state, nowMs);
        }
        sendResponse({
          ok: outcome.error.length === 0,
          error: outcome.error,
          snapshot: toSnapshot(outcome.state, nowMs),
          exportText: outcome.exportText,
          banner: outcome.banner,
        });
      },
    }).catch((err: unknown) => {
      sendResponse({
        ok: false,
        error: err instanceof Error ? err.message : extensionCopyFor(detectBrowserLocale()).common.fallbackError,
        snapshot: null,
        exportText: "",
        banner: null,
      });
    });
    return true;
  });

  registerTamperGuards(chrome as unknown as TamperChrome, (nowMs) =>
    enqueueStateOp(async () => {
      const state = await readPersisted(nowMs);
      return {
        lock: reduceFocus(state.focus, { type: "tick", nowMs }).state.lock,
        tier: effectiveTierForState(state, nowMs),
      };
    }),
  );

  void onAlarm("startup");
}

if (typeof chrome !== "undefined" && chrome.runtime?.id) {
  install();
}
