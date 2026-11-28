import type { FocusLockState, LicenseTier } from "@aegis/core";
import { isFocusLocked } from "@aegis/core";

export function extensionsTamperTarget(url: string): boolean {
  const normalized = url.toLowerCase();
  return normalized.startsWith("chrome://extensions") || normalized.startsWith("edge://extensions");
}

export function tamperRedirect(input: {
  url: string;
  lock: FocusLockState;
  nowMs: number;
  guardUrl: string;
  tier?: LicenseTier;
}): string | null {
  if (input.tier === "free") return null;
  if (!extensionsTamperTarget(input.url)) return null;
  if (!isFocusLocked(input.lock, input.nowMs)) return null;
  return input.guardUrl;
}

export interface TamperChrome {
  tabs: {
    onUpdated: {
      addListener: (
        listener: (
          tabId: number,
          info: { url?: string },
          tab: { url?: string },
        ) => void,
      ) => void;
    };
    update: (tabId: number, props: { url: string }) => Promise<unknown> | void;
  };
  runtime: {
    getURL: (path: string) => string;
  };
}

/**
 * `tabs.onUpdated` sees chrome://extensions and edge://extensions with the tabs permission.
 * webNavigation is not required for that redirect, and is not declared.
 */
export function registerTamperGuards(
  api: TamperChrome,
  readLock: (nowMs: number) => Promise<FocusLockState | { lock: FocusLockState; tier?: LicenseTier }>,
  now: () => number = Date.now,
): void {
  const guardUrl = `${api.runtime.getURL("guard.html")}?reason=extensions_tamper`;
  const inspect = (tabId: number, url: string | undefined) => {
    if (!url) return;
    const at = now();
    void readLock(at).then((resolved) => {
      const lock = "lock" in resolved ? resolved.lock : resolved;
      const tier = "lock" in resolved ? resolved.tier : undefined;
      const target = tamperRedirect({
        url,
        lock,
        nowMs: at,
        guardUrl,
        ...(tier !== undefined ? { tier } : {}),
      });
      if (!target) return;
      void api.tabs.update(tabId, { url: target });
    });
  };
  api.tabs.onUpdated.addListener((tabId, info, tab) => {
    inspect(tabId, info.url ?? tab.url);
  });
}

/**
 * True on the commit that enters a lock: ad-hoc start, schedule projection,
 * or a stored release window whose expiry is applied on this commit.
 */
export function focusLockEngaged(
  before: FocusLockState,
  after: FocusLockState,
  nowMs: number,
): boolean {
  if (!isFocusLocked(after, nowMs)) return false;
  if (!isFocusLocked(before, nowMs)) return true;
  const releaseEnded = before.releaseUntilMs !== null && before.releaseUntilMs <= nowMs;
  return releaseEnded && after.releaseUntilMs === null;
}

export function extensionTabsToGuard(input: {
  tabs: readonly { id?: number | undefined; url?: string | undefined }[];
  lock: FocusLockState;
  nowMs: number;
  guardUrl: string;
  tier?: LicenseTier;
}): { tabId: number; url: string }[] {
  const updates: { tabId: number; url: string }[] = [];
  for (const tab of input.tabs) {
    if (tab.id === undefined) continue;
    const target = tamperRedirect({
      url: tab.url ?? "",
      lock: input.lock,
      nowMs: input.nowMs,
      guardUrl: input.guardUrl,
      ...(input.tier !== undefined ? { tier: input.tier } : {}),
    });
    if (!target) continue;
    updates.push({ tabId: tab.id, url: target });
  }
  return updates;
}
