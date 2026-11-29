import { StrictMode, useCallback, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../ui/extension.css";
import { isNightProtection, zonedParts } from "@aegis/core";
import { classifyUrl } from "@aegis/rules";
import type { CommandReply, ExtRequest } from "../../shared/messages";
import type { PublicSnapshot } from "../../shared/model";
import { PERSIST_KEY, snapshotFromStored } from "../../shared/model";
import { extensionCopyFor } from "../../shared/i18n";
import { detectBrowserLocale, resolveLocale } from "../../shared/locale";
import { Wordmark } from "../../ui/BladeMark";
import { resolveTheme } from "../../ui/theme";
import { PopupView } from "./PopupView";

async function send(command: ExtRequest): Promise<CommandReply | null> {
  if (typeof chrome === "undefined" || !chrome.runtime?.sendMessage) return null;
  try {
    return (await chrome.runtime.sendMessage(command)) as CommandReply;
  } catch {
    return null;
  }
}

function readStoredSnapshot(nowMs: number): Promise<PublicSnapshot | null> {
  const storage = globalThis.chrome?.storage?.local;
  if (!storage?.get) return Promise.resolve(null);
  return new Promise((resolve) => {
    storage.get(PERSIST_KEY, (stored) => {
      resolve(snapshotFromStored(stored[PERSIST_KEY], nowMs));
    });
  });
}

export function PopupRoot() {
  const [snapshot, setSnapshot] = useState<PublicSnapshot | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [tab, setTab] = useState<{ id: number; url: string }>({ id: -1, url: "" });
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [error, setError] = useState("");
  const locale = snapshot ? resolveLocale(snapshot.settings.locale) : detectBrowserLocale();
  const t = extensionCopyFor(locale);

  const loadSnapshot = useCallback(async () => {
    setLoadFailed(false);
    const stored = await readStoredSnapshot(Date.now());
    if (stored) setSnapshot((current) => current ?? stored);
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const reply = await send({ type: "get-snapshot" });
      if (reply?.snapshot) {
        setSnapshot(reply.snapshot);
        setLoadFailed(false);
        return;
      }
      if (attempt < 2) {
        await new Promise((resolve) => window.setTimeout(resolve, 250));
      }
    }
    setLoadFailed(true);
  }, []);

  useEffect(() => {
    void loadSnapshot();
    if (typeof chrome !== "undefined" && chrome.tabs?.query) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const current = tabs[0];
        if (!current || current.id === undefined || !current.url) return;
        setTab({ id: current.id, url: current.url });
      });
    }
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [loadSnapshot]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = t.popup.documentTitle;
  }, [locale, t.popup.documentTitle]);

  useEffect(() => {
    if (!snapshot) return;
    const theme = resolveTheme(snapshot.settings.themeMode, nowMs, snapshot.focus.timeZone);
    const night = isNightProtection(zonedParts(nowMs, snapshot.focus.timeZone));
    document.documentElement.dataset.theme =
      snapshot.settings.themeMode === "auto" ? (night ? "dark" : "light") : theme;
    localStorage.setItem("aegis.theme", snapshot.settings.themeMode);
  }, [nowMs, snapshot]);

  if (!snapshot) {
    return (
      <div className="popup">
        <header className="topbar">
          <Wordmark locale={locale} />
        </header>
        <section className="card">
          <h2>{loadFailed ? t.popup.failedTitle : t.popup.loadingTitle}</h2>
          <p className="muted">
            {loadFailed ? t.popup.failedBody : t.popup.loadingBody}
          </p>
          {loadFailed ? (
            <button type="button" className="btn-primary" onClick={() => void loadSnapshot()}>
              {t.common.retry}
            </button>
          ) : null}
        </section>
      </div>
    );
  }

  function dispatch(command: ExtRequest) {
    void send(command).then((reply) => {
      if (reply?.snapshot) setSnapshot(reply.snapshot);
      if (!reply) return;
      setError(reply.ok ? "" : reply.error || t.common.fallbackError);
    });
  }

  return (
    <PopupView
      snapshot={snapshot}
      tabUrl={tab.url}
      tabId={tab.id}
      nowMs={nowMs}
      error={error}
      dispatch={dispatch}
      onLedger={() => {
        void chrome.tabs.create({ url: chrome.runtime.getURL("options.html#ledger") });
      }}
      onSettings={() => {
        if (chrome.runtime.openOptionsPage) void chrome.runtime.openOptionsPage();
      }}
      onSites={() => {
        void chrome.tabs.create({ url: chrome.runtime.getURL("options.html#sites") });
      }}
      onSchedule={() => {
        void chrome.tabs.create({ url: chrome.runtime.getURL("options.html#schedule") });
      }}
      onLicense={() => {
        void chrome.tabs.create({ url: chrome.runtime.getURL("options.html#license") });
      }}
      onOpenUrl={(url) => {
        void chrome.tabs.create({ url });
      }}
      onFeedback={() => {
        const hit = classifyUrl(tab.url);
        const query = hit
          ? `?site=${encodeURIComponent(hit.site)}&route=${encodeURIComponent(hit.route)}`
          : "";
        void chrome.tabs.create({ url: chrome.runtime.getURL(`options.html${query}#feedback`) });
      }}
      onUnlock={() => {
        void chrome.tabs.create({ url: chrome.runtime.getURL("guard.html") });
      }}
    />
  );
}

const root = document.getElementById("root");
if (root && import.meta.env.MODE !== "test") {
  createRoot(root).render(
    <StrictMode>
      <PopupRoot />
    </StrictMode>,
  );
}
