import { renderToString } from "react-dom/server";
import type { CopyLocale } from "@aegis/core";
import { App } from "./App";
import { enUS } from "./copy/en";
import { enModals } from "./copy/enModals";
import { EN_SEO_PAGES } from "./copy/enSeoPages";
import { zhCN } from "./copy/zh";
import { zhModals } from "./copy/zhModals";
import { APP_VERSION, enSeoPlatformFromPath } from "./lib/release";
import { LegalPage } from "./pages/LegalPage";
import { PlatformLandingPage } from "./pages/PlatformLandingPage";

export interface RenderedRoute {
  readonly html: string;
  readonly lang: CopyLocale;
  readonly title: string;
  readonly description: string;
  readonly canonicalPath: string;
  readonly altZhPath: string | null;
  readonly altEnPath: string;
  readonly jsonLd: readonly Record<string, unknown>[];
}

function softwareAppSchema(description: string, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Exscind",
    applicationCategory: "BrowserApplication",
    operatingSystem: "Windows, macOS, Linux",
    softwareVersion: APP_VERSION,
    url,
    description,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };
}

export function renderPage(pathname: string, locale: CopyLocale): RenderedRoute {
  const copy = locale === "en-US" ? enUS : zhCN;
  const modalsCopy = locale === "en-US" ? enModals : zhModals;
  const seoPlatform = enSeoPlatformFromPath(pathname);
  const seoPage = seoPlatform ? EN_SEO_PAGES[seoPlatform] : undefined;

  const html = renderToString(
    <App
      initialLocale={locale}
      initialPathname={pathname}
      initialCopy={copy}
      initialModalsCopy={modalsCopy}
      legalPage={LegalPage}
      initialSeoPage={seoPage}
      platformLandingPage={PlatformLandingPage}
    />,
  );

  if (seoPage) {
    const pageUrl = `https://exscind.app${seoPage.slug}`;
    const jsonLd = [
      softwareAppSchema(seoPage.description, pageUrl),
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: seoPage.faqs.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ];
    return {
      html,
      lang: "en-US",
      title: seoPage.title,
      description: seoPage.description,
      canonicalPath: seoPage.slug,
      altZhPath: null,
      altEnPath: seoPage.slug,
      jsonLd,
    };
  }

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
  const jsonLd =
    !isPrivacy && !isTerms
      ? [softwareAppSchema(description, `https://exscind.app${canonicalPath}`)]
      : [];

  return {
    html,
    lang: locale,
    title,
    description,
    canonicalPath,
    altZhPath,
    altEnPath,
    jsonLd,
  };
}
