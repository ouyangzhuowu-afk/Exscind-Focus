import { mountDeviationBanner, unmountDeviationBanner } from "./banner";
import type { DeviationBanner } from "./banner";
import { commitNavigation, planNavigation, watchHistory } from "./navigate";
import { readMirror, writeMirror } from "../shared/mirror";
import type { SyncMirror } from "../shared/mirror";
import { MIRROR_STORAGE_KEY } from "../shared/mirror";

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

function browser(): typeof chrome | null {
  const root = globalThis as { chrome?: typeof chrome };
  return root.chrome ?? null;
}

export function startBootstrap(win: Window): void {
  let href = "";
  const sync = () => {
    const plan = planNavigation(win.location.href, {
      mirror: readMirror(win.localStorage),
      nowMs: Date.now(),
    });
    commitNavigation(win, plan);
    const next = win.location.href;
    const changed = next !== href;
    href = next;
    if (changed) report(win, plan.active);
  };
  sync();
  watchHistory(win, sync);
  win.addEventListener("DOMContentLoaded", () => {
    report(win, false);
  });
  const observer = new MutationObserver(() => {
    if (win.location.href !== href) sync();
  });
  observer.observe(win.document.documentElement, { childList: true, subtree: true });
  win.setInterval(() => {
    if (win.location.href !== href) sync();
  }, 500);

  const api = browser();
  api?.storage?.local.get(MIRROR_STORAGE_KEY, (stored) => {
    const raw = stored[MIRROR_STORAGE_KEY];
    if (typeof raw === "string") {
      win.localStorage.setItem(MIRROR_STORAGE_KEY, raw);
      sync();
    }
  });
  api?.runtime.onMessage.addListener((message: { type?: string; mirror?: SyncMirror; active?: boolean }, _sender, sendResponse) => {
    if (message?.type === "sync-mirror" && message.mirror) {
      writeMirror(win.localStorage, message.mirror);
      if (message.active === false) delete win.document.documentElement.dataset.aegisActive;
      if (message.active === true) win.document.documentElement.dataset.aegisActive = "1";
      sync();
    }
    sendResponse({ ok: true });
    return true;
  });
}

function report(win: Window, countView: boolean): void {
  const api = browser()?.runtime;
  if (!api?.sendMessage) return;
  const plan = planNavigation(win.location.href, {
    mirror: readMirror(win.localStorage),
    nowMs: Date.now(),
  });
  if (!plan.active || !plan.route) {
    unmountDeviationBanner(win.document);
    return;
  }
  const page = facts(win.document, win.location.href);
  api.sendMessage(
    { type: "intent-check", ...page },
    (response: { banner?: DeviationBanner | null } | undefined) => {
      if (response?.banner) {
        mountDeviationBanner(win.document, response.banner, (action) => {
          let host = "";
          try {
            host = new URL(win.location.href).hostname;
          } catch {
            host = "";
          }
          api.sendMessage({ type: "intent-action", action, host });
        });
      } else {
        unmountDeviationBanner(win.document);
      }
    },
  );
  if (countView) api.sendMessage({ type: "purified-view", route: plan.route });
}

if (typeof window !== "undefined" && import.meta.env.MODE !== "test") {
  startBootstrap(window);
}
