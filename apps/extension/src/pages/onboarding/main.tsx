import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../../ui/extension.css";
import type { SiteId } from "@aegis/core";
import { OnboardingApp, useIncognitoAccess } from "./OnboardingApp";

function Root() {
  const incognito = useIncognitoAccess();
  return (
    <OnboardingApp
      incognito={incognito}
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
