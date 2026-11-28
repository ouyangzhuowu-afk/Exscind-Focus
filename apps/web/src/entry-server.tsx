import { renderToString } from "react-dom/server";
import type { CopyLocale } from "@aegis/core";
import { App } from "./App";
import { enUS } from "./copy/en";
import { enModals } from "./copy/enModals";
import { zhCN } from "./copy/zh";
import { zhModals } from "./copy/zhModals";
import { LegalPage } from "./pages/LegalPage";

export interface RenderedRoute {
  readonly html: string;
  readonly lang: CopyLocale;
  readonly title: string;
  readonly description: string;
  readonly canonicalPath: string;
  readonly altZhPath: string;
  readonly altEnPath: string;
}

export function renderPage(pathname: string, locale: CopyLocale): RenderedRoute {
  const copy = locale === "en-US" ? enUS : zhCN;
  const modalsCopy = locale === "en-US" ? enModals : zhModals;
  const html = renderToString(
    <App
      initialLocale={locale}
      initialPathname={pathname}
      initialCopy={copy}
      initialModalsCopy={modalsCopy}
      legalPage={LegalPage}
    />,
  );

  const normalized = pathname.replace(/\/+$/, "") || "/";
  const basePath = normalized.startsWith("/en")
    ? normalized.slice(3) || "/"
    : normalized;
  const isPrivacy = basePath === "/privacy";
  const isTerms = basePath === "/terms";

  const title = isPrivacy
    ? copy.meta.privacyTitle
    : isTerms
      ? copy.meta.termsTitle
      : copy.meta.homeTitle;
  const description = isPrivacy
    ? copy.meta.privacyDescription
    : isTerms
      ? copy.meta.termsDescription
      : copy.meta.homeDescription;

  const altZhPath = isPrivacy ? "/privacy/" : isTerms ? "/terms/" : "/";
  const altEnPath = isPrivacy ? "/en/privacy/" : isTerms ? "/en/terms/" : "/en/";
  const canonicalPath = locale === "en-US" ? altEnPath : altZhPath;

  return {
    html,
    lang: locale,
    title,
    description,
    canonicalPath,
    altZhPath,
    altEnPath,
  };
}
