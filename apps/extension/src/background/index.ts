import {
  FREE_MAX_LOCK_MS,
  isProTier,
  reduceFocus,
  type PageRouteId,
} from "@aegis/core";
import { BUNDLED_RULES_MANIFEST } from "@aegis/rules";
import { scheduleAlarms } from "./alarms";
import { handleCommand } from "./commands";
import { syncOptionalIntentFromChrome } from "./optionalIntent";
import { fetchRemoteRules } from "./remoteRules";
import { registerTamperGuards } from "./tamper";
import type { TamperChrome } from "./tamper";
import type { ExtRequest } from "../shared/messages";
import type { Persisted } from "../shared/model";
import { createPersisted, mirrorFromState, PERSIST_KEY, toSnapshot, withLocalCapabilities } from "../shared/model";
import { capabilityTier } from "../shared/release";
import { MIRROR_STORAGE_KEY } from "../shared/mirror";
import { FIVE_SITE_HOSTS } from "../shared/hosts";
import { randomHex, sha256Hex } from "../shared/hash";
import { localTimeZone } from "../shared/scheduleTime";

async function readPersisted(): Promise<Persisted> {
  const stored = await chrome.storage.local.get(PERSIST_KEY);
  const raw = stored[PERSIST_KEY];
  const nowMs = Date.now();
  const timeZone = localTimeZone();
  if (typeof raw !== "object" || raw === null || (raw as { version?: number }).version !== 1) {
    return withLocalCapabilities(createPersisted(nowMs, timeZone));
  }
  const state = raw as Persisted;
  let next = state;
  if (next.salt.length < 16) next = { ...next, salt: randomHex(32) };
  if (next.deviceHash.length < 16) {
    next = { ...next, deviceHash: await sha256Hex(randomHex(32)) };
  }
  if (!Array.isArray(next.degradedRoutes)) next = { ...next, degradedRoutes: [] };
  return withLocalCapabilities(next);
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
  const tabs = await chrome.tabs.query({});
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
  const tabs = await queryTabs({ url: [...FIVE_SITE_HOSTS] });
  await Promise.all(
    tabs.map(async (tab) => {
      if (tab.id === undefined) return;
      const target = { tabId: tab.id };
      if (prevCss) await scripting.removeCSS({ target, css: prevCss }).catch(() => undefined);
      if (nextCss) await scripting.insertCSS({ target, css: nextCss }).catch(() => undefined);
    }),
  );
}

async function onAlarm(name: string): Promise<void> {
  const nowMs = Date.now();
  let state = await readPersisted();
  if (name === "tonight" && state.settings.tonightLock && !isProTier(capabilityTier(state.license.tier))) {
    const reduced = reduceFocus(state.focus, {
      type: "start_ad_hoc",
      nowMs,
      durationMs: FREE_MAX_LOCK_MS,
    });
    if (!reduced.error) state = { ...state, focus: reduced.state, focusAccrualFromMs: nowMs };
  }
  if (name === "rules-refresh" || name === "startup") {
    const remote = await fetchRemoteRules(fetch);
    if (remote) {
      const planned = planRemoteUpdate(state, remote);
      state = planned.state;
      if (planned.paint) {
        await paintRemote(
          (queryInfo) => chrome.tabs.query(queryInfo),
          {
            removeCSS: (details) => chrome.scripting.removeCSS(details),
            insertCSS: (details) => chrome.scripting.insertCSS(details),
          },
          planned.paint.prevCss,
          planned.paint.nextCss,
        );
      }
    }
  }
  const projected = await handleCommand(state, { type: "get-snapshot" }, {
    nowMs,
    online: navigator.onLine,
    fetchImpl: fetch,
  });
  await writePersisted(projected.state, nowMs);
  await scheduleAlarms(projected.state, nowMs);
  await broadcast(projected.state, nowMs);
  if (name === "startup") {
    await syncOptionalIntentFromChrome(projected.state.settings.allSitesOptIn);
  }
}

function install(): void {
  chrome.runtime.onInstalled.addListener((details) => {
    void (async () => {
      const nowMs = Date.now();
      const state = await readPersisted();
      await writePersisted(state, nowMs);
      await scheduleAlarms(state, nowMs);
      if (details.reason === "install") {
        await chrome.tabs.create({ url: chrome.runtime.getURL("onboarding.html") });
      }
    })();
  });

  chrome.runtime.onStartup.addListener(() => {
    void onAlarm("startup");
  });

  chrome.alarms.onAlarm.addListener((alarm) => {
    void onAlarm(alarm.name);
  });

  chrome.runtime.onMessage.addListener((message: ExtRequest, sender, sendResponse) => {
    void (async () => {
      const nowMs = Date.now();
      const state = await readPersisted();
      const outcome = await handleCommand(state, message, {
        nowMs,
        online: navigator.onLine,
        fetchImpl: fetch,
      });
      await writePersisted(outcome.state, nowMs);
      await scheduleAlarms(outcome.state, nowMs);
      await broadcast(outcome.state, nowMs);
      if (message.type === "set-all-sites") {
        await syncOptionalIntentFromChrome(outcome.state.settings.allSitesOptIn);
      }
      if (outcome.closeTab && sender.tab?.id !== undefined) {
        await chrome.tabs.remove(sender.tab.id);
      }
      if (message.type === "guard-confirm" || message.type === "guard-pass") {
        const release = outcome.state.focus.lock.releaseUntilMs;
        if (release !== null) await scheduleAlarms(outcome.state, nowMs);
      }
      sendResponse({
        ok: outcome.error.length === 0,
        error: outcome.error,
        snapshot: toSnapshot(outcome.state, nowMs),
        exportText: outcome.exportText,
        banner: outcome.banner,
      });
    })();
    return true;
  });

  registerTamperGuards(chrome as unknown as TamperChrome, async (nowMs) => {
    const state = await readPersisted();
    return reduceFocus(state.focus, { type: "tick", nowMs }).state.lock;
  });

  void onAlarm("startup");
}

if (typeof chrome !== "undefined" && chrome.runtime?.id) {
  install();
}
