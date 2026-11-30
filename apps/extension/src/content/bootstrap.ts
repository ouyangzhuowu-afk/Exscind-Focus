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
  (win as Window & { __exscindBootstrap?: boolean }).__exscindBootstrap = true;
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
  win.setInterval(() => {
    if (win.location.href !== href) sync();
  }, 1000);

  const api = browser();
  let sawSyncMessage = false;
  api?.storage?.local.get(MIRROR_STORAGE_KEY, (stored) => {
    if (sawSyncMessage) return;
    const raw = stored[MIRROR_STORAGE_KEY];
    if (typeof raw !== "string") return;
    writeMirror(win.localStorage, readMirror({ getItem: () => raw }));
    sync();
  });
  api?.runtime.onMessage.addListener((message: { type?: string; mirror?: SyncMirror }, _sender, sendResponse) => {
    if (message?.type === "sync-mirror" && message.mirror) {
      sawSyncMessage = true;
      writeMirror(win.localStorage, message.mirror);
      sync();
      sendResponse({ ok: true });
    }
    return false;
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
    win.document.getElementById("aegis-l1-host")?.remove();
    return;
  }
  if (countView) api.sendMessage({ type: "purified-view", route: plan.route });
  if (win.document.readyState === "loading") return;
  const page = facts(win.document, win.location.href);
  api.sendMessage(
    { type: "intent-check", ...page },
    (response: { banner?: unknown } | undefined) => {
      if (!response?.banner) {
        win.document.getElementById("aegis-l1-host")?.remove();
      }
    },
  );
}

if (typeof window !== "undefined" && import.meta.env.MODE !== "test") {
  startBootstrap(window);
}
