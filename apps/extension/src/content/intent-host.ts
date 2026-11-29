import { extractSignificantTerms } from "@aegis/core";
import { mountDeviationBanner, unmountDeviationBanner } from "./banner";
import type { DeviationBanner } from "./banner";

interface PageFacts {
  url: string;
  title: string;
  metaDescription: string;
  firstScreenText: string;
}

function facts(doc: Document, href: string): PageFacts {
  const meta = doc.querySelector('meta[name="description"]')?.getAttribute("content") ?? "";
  const text = doc.body?.innerText ?? "";
  return {
    url: href,
    title: doc.title.slice(0, 300),
    metaDescription: meta.slice(0, 300),
    firstScreenText: text.slice(0, 500),
  };
}

function sendAction(
  api: typeof chrome.runtime,
  win: Window,
  action: "return" | "allow" | "end",
): void {
  let host = "";
  try {
    host = new URL(win.location.href).hostname;
  } catch {
    host = "";
  }
  const terms = action === "allow" ? extractSignificantTerms(win.document.title) : [];
  try {
    api.sendMessage(
      terms.length > 0 ? { type: "intent-action", action, host, terms } : { type: "intent-action", action, host },
      () => {
        void api.lastError;
      },
    );
  } catch {
    // Ignore disconnected extension context during page unload.
  }
}

function applyBanner(
  api: typeof chrome.runtime,
  win: Window,
  banner: DeviationBanner | null | undefined,
): void {
  if (banner) {
    mountDeviationBanner(win.document, banner, (action) => sendAction(api, win, action));
    return;
  }
  unmountDeviationBanner(win.document);
}

function report(win: Window): void {
  if (win.document.readyState === "loading") return;
  const api = (globalThis as { chrome?: typeof chrome }).chrome?.runtime;
  if (!api?.sendMessage) return;
  const page = facts(win.document, win.location.href);
  api.sendMessage(
    { type: "intent-check", ...page },
    (response: { banner?: DeviationBanner | null } | undefined) => {
      void api.lastError;
      applyBanner(api, win, response?.banner);
    },
  );
}

function watch(win: Window, onChange: () => void): void {
  const { history } = win;
  const push = history.pushState.bind(history);
  const replace = history.replaceState.bind(history);
  history.pushState = ((...args: Parameters<History["pushState"]>) => {
    const result = push(...args);
    onChange();
    return result;
  }) as History["pushState"];
  history.replaceState = ((...args: Parameters<History["replaceState"]>) => {
    const result = replace(...args);
    onChange();
    return result;
  }) as History["replaceState"];
  win.addEventListener("popstate", onChange);
  win.addEventListener("hashchange", onChange);
}

/** L1 on hosts outside preset matches, or mounted on demand when L1 detects deviation. */
export function startOptionalIntent(win: Window): void {
  const flagged = win as Window & {
    __exscindIntentHost?: boolean;
    __exscindBootstrap?: boolean;
  };
  if (flagged.__exscindIntentHost) return;
  flagged.__exscindIntentHost = true;

  const api = (globalThis as { chrome?: typeof chrome }).chrome?.runtime;
  api?.onMessage?.addListener(
    (
      message: { type?: string; banner?: DeviationBanner | null } | undefined,
      _sender,
      sendResponse,
    ) => {
      if (message?.type !== "intent-banner") return false;
      applyBanner(api, win, message.banner);
      sendResponse?.({ ok: true });
      return false;
    },
  );

  if (flagged.__exscindBootstrap) return;

  const run = () => {
    report(win);
  };
  run();
  watch(win, run);
  win.addEventListener("DOMContentLoaded", run);
}

if (typeof window !== "undefined" && import.meta.env.MODE !== "test") {
  startOptionalIntent(window);
}
