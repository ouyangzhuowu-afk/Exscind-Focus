import { StrictMode, useCallback, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../ui/extension.css";
import type { CommandReply, ExtRequest } from "../../shared/messages";
import { extensionCopyFor } from "../../shared/i18n";
import { detectBrowserLocale, resolveLocale } from "../../shared/locale";
import { Wordmark } from "../../ui/BladeMark";
import { resolveTheme } from "../../ui/theme";
import { OptionsApp } from "./OptionsApp";

async function send(command: ExtRequest): Promise<CommandReply | null> {
  if (typeof chrome === "undefined" || !chrome.runtime?.sendMessage) return null;
  try {
    return (await chrome.runtime.sendMessage(command)) as CommandReply;
  } catch {
    return null;
  }
}

function Root() {
  const [snapshot, setSnapshot] = useState<CommandReply["snapshot"]>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [error, setError] = useState("");
  const locale = snapshot ? resolveLocale(snapshot.settings.locale) : detectBrowserLocale();
  const t = extensionCopyFor(locale);

  const loadSnapshot = useCallback(async () => {
    setLoadFailed(false);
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
  }, [loadSnapshot]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = t.options.documentTitle;
  }, [locale, t.options.documentTitle]);

  useEffect(() => {
    const fallback = localStorage.getItem("aegis.theme");
    const mode = snapshot?.settings.themeMode ?? (fallback === "light" || fallback === "dark" || fallback === "auto" ? fallback : "dark");
    const tz = snapshot?.focus.timeZone ?? (Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
    document.documentElement.dataset.theme = resolveTheme(mode, snapshot?.nowMs ?? Date.now(), tz);
  }, [snapshot]);

  async function dispatch(command: ExtRequest): Promise<{ exportText: string; error: string }> {
    const reply = await send(command);
    if (reply?.snapshot) setSnapshot(reply.snapshot);
    const nextError = reply ? reply.error : t.options.failedTitle;
    setError(nextError);
    return { exportText: reply?.exportText ?? "", error: nextError };
  }

  if (!snapshot) {
    return (
      <main className="options-shell">
        <div className="options-main" style={{ gridColumn: "1 / -1", maxWidth: 460 }}>
          <Wordmark locale={locale} />
          <section className="card">
            <h2>{loadFailed ? t.options.failedTitle : t.options.loadingTitle}</h2>
            <p className="muted">
              {loadFailed ? t.options.failedBody : t.options.loadingBody}
            </p>
            {loadFailed ? (
              <button type="button" className="btn-primary" onClick={() => void loadSnapshot()}>
                {t.common.retry}
              </button>
            ) : null}
          </section>
        </div>
      </main>
    );
  }
  return <OptionsApp snapshot={snapshot} error={error} dispatch={dispatch} />;
}

const root = document.getElementById("root");
if (root && import.meta.env.MODE !== "test") {
  createRoot(root).render(
    <StrictMode>
      <Root />
    </StrictMode>,
  );
}
