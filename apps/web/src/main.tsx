import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import type { CopyLocale } from "@aegis/core";
import { App } from "./App";
import "./styles.css";

async function bootstrap() {
  const root = document.getElementById("root");
  if (root === null) {
    throw new Error("Missing #root");
  }

  const prerendered = root.hasChildNodes();
  const docLang = document.documentElement.lang === "en-US" ? "en-US" : "zh-CN";
  const pathname = window.location.pathname;
  const isEnRoute = pathname === "/en" || pathname.startsWith("/en/");
  const initialLocale: CopyLocale | undefined = prerendered
    ? docLang
    : isEnRoute
      ? "en-US"
      : undefined;

  const strippedPath =
    pathname.replace(/\/+$/, "").replace(/^\/en(?=\/|$)/, "") || "/";
  const isHomeRoute = strippedPath === "/";
  const isLegalRoute = strippedPath === "/privacy" || strippedPath === "/terms";

  const [initialCopy, initialModalsCopy, subpageBundle] = await Promise.all([
    initialLocale === "en-US"
      ? import("./copy/en").then((m) => m.enUS)
      : Promise.resolve(undefined),
    isLegalRoute
      ? (initialLocale === "en-US"
          ? import("./copy/enModals").then((m) => m.enModals)
          : import("./copy/zhModals").then((m) => m.zhModals))
      : Promise.resolve(undefined),
    !isHomeRoute && strippedPath !== "/redeem"
      ? import("./pages/SubpageView").then(async (m) => ({
          SubpageView: m.SubpageView,
          initialSubpage: await m.preloadSubpageProps(pathname),
        }))
      : Promise.resolve(undefined),
  ]);

  const tree = (
    <StrictMode>
      <App
        initialLocale={initialLocale}
        initialCopy={initialCopy}
        initialModalsCopy={initialModalsCopy}
        subpageView={subpageBundle?.SubpageView}
        initialSubpage={subpageBundle?.initialSubpage}
      />
    </StrictMode>
  );

  if (prerendered) {
    hydrateRoot(root, tree);
  } else {
    createRoot(root).render(tree);
  }
}

void bootstrap();
