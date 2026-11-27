import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../ui/extension.css";
import type { CopyLocale, SiteId } from "@aegis/core";
import type { CommandReply } from "../../shared/messages";
import { detectBrowserLocale, resolveLocale } from "../../shared/locale";
import { OnboardingApp, useIncognitoAccess } from "./OnboardingApp";

function Root() {
  const incognito = useIncognitoAccess();
  const [locale, setLocale] = useState<CopyLocale>(() => detectBrowserLocale());

  useEffect(() => {
    if (typeof chrome === "undefined" || !chrome.runtime?.sendMessage) return;
    void (chrome.runtime.sendMessage({ type: "get-snapshot" }) as Promise<CommandReply | undefined>)
      .then((reply) => {
        if (reply?.snapshot) {
          setLocale(resolveLocale(reply.snapshot.settings.locale));
        }
      })
      .catch(() => undefined);
  }, []);

  return (
    <OnboardingApp
      incognito={incognito}
      locale={locale}
      onLocaleChange={(next) => {
        setLocale(next);
        if (typeof chrome !== "undefined" && chrome.runtime?.sendMessage) {
          void chrome.runtime.sendMessage({ type: "set-locale", locale: next });
        }
      }}
      onOpenIncognito={() => {
        const id = chrome.runtime.id;
        void chrome.tabs.create({ url: `chrome://extensions/?id=${id}` });
      }}
      onFinish={(sites: SiteId[], tonight: boolean) => {
        void chrome.runtime.sendMessage({ type: "save-sites", sites });
        void chrome.runtime.sendMessage({ type: "set-tonight", enabled: tonight });
        window.close();
      }}
    />
  );
}

const root = document.getElementById("root");
if (root && import.meta.env.MODE !== "test") {
  createRoot(root).render(
    <StrictMode>
      <Root />
    </StrictMode>,
  );
}
