import type { FocusLockState } from "@aegis/core";
import { isFocusLocked } from "@aegis/core";

export function extensionsTamperTarget(url: string): boolean {
  return url.startsWith("chrome://extensions") || url.startsWith("edge://extensions");
}

export function tamperRedirect(input: {
  url: string;
  lock: FocusLockState;
  nowMs: number;
  guardUrl: string;
}): string | null {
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
  webNavigation: {
    onBeforeNavigate: {
      addListener: (
        listener: (details: { tabId: number; url: string; frameId: number }) => void,
      ) => void;
    };
  };
  runtime: {
    getURL: (path: string) => string;
  };
}

export function registerTamperGuards(
  api: TamperChrome,
  readLock: (nowMs: number) => Promise<FocusLockState>,
  now: () => number = Date.now,
): void {
  const guardUrl = `${api.runtime.getURL("guard.html")}?reason=extensions_tamper`;
  const inspect = (tabId: number, url: string | undefined) => {
    if (!url) return;
    const at = now();
    void readLock(at).then((lock) => {
      const target = tamperRedirect({ url, lock, nowMs: at, guardUrl });
      if (!target) return;
      void api.tabs.update(tabId, { url: target });
    });
  };
  api.tabs.onUpdated.addListener((tabId, info, tab) => {
    inspect(tabId, info.url ?? tab.url);
  });
  api.webNavigation.onBeforeNavigate.addListener((details) => {
    if (details.frameId !== 0) return;
    inspect(details.tabId, details.url);
  });
}
