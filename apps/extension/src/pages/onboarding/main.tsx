import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../ui/extension.css";
import type { CopyLocale, SiteId } from "@aegis/core";
import type { CommandReply } from "../../shared/messages";
import { detectBrowserLocale, resolveLocale } from "../../shared/locale";
import { OnboardingApp, type OnboardingLockMinutes, useIncognitoAccess } from "./OnboardingApp";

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
      onStartLock={async (sites: SiteId[], minutes: OnboardingLockMinutes, tonight: boolean) => {
        if (typeof chrome === "undefined" || !chrome.runtime?.sendMessage) return;
        await chrome.runtime.sendMessage({ type: "save-sites", sites });
        await chrome.runtime.sendMessage({ type: "set-tonight", enabled: tonight });
        await chrome.runtime.sendMessage({ type: "start-lock", minutes });
      }}
      onSkipLock={async (sites: SiteId[], tonight: boolean) => {
        if (typeof chrome === "undefined" || !chrome.runtime?.sendMessage) return;
        await chrome.runtime.sendMessage({ type: "save-sites", sites });
        await chrome.runtime.sendMessage({ type: "set-tonight", enabled: tonight });
      }}
      onOpenSite={(url: string) => {
        if (typeof chrome !== "undefined" && chrome.tabs?.create) {
          void chrome.tabs.create({ url });
        }
        window.close();
      }}
      onFinish={() => {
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
