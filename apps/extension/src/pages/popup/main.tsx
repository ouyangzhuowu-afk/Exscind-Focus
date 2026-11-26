import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../ui/extension.css";
import { isNightProtection, zonedParts } from "@aegis/core";
import type { ExtRequest } from "../../shared/messages";
import type { CommandReply } from "../../shared/messages";
import type { PublicSnapshot } from "../../shared/model";
import { PERSIST_KEY, snapshotFromStored } from "../../shared/model";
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
  const [tab, setTab] = useState<{ id: number; url: string }>({ id: -1, url: "" });
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [error, setError] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void readStoredSnapshot(Date.now()).then((stored) => {
      if (cancelled || !stored) return;
      setSnapshot((current) => current ?? stored);
    });
    void (async () => {
      for (let attempt = 0; attempt < 4; attempt += 1) {
        const reply = await send({ type: "get-snapshot" });
        if (cancelled) return;
        if (reply?.snapshot) {
          setSnapshot(reply.snapshot);
          setFailed(false);
          return;
        }
        await new Promise((resolve) => window.setTimeout(resolve, 120 * (attempt + 1)));
      }
      if (!cancelled) setFailed(true);
    })();
    if (typeof chrome !== "undefined" && chrome.tabs?.query) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const current = tabs[0];
        if (!current || current.id === undefined || !current.url) return;
        setTab({ id: current.id, url: current.url });
      });
    }
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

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
        <p className="muted" role="status">
          {failed ? "面板没有打开。请再点一次右上角的剔刃图标。" : "正在打开剔刃…"}
        </p>
      </div>
    );
  }

  function dispatch(command: ExtRequest) {
    void send(command).then((reply) => {
      if (reply?.snapshot) setSnapshot(reply.snapshot);
      if (!reply) return;
      setError(reply.ok ? "" : reply.error || "操作没有完成，请稍后再试。");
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
