import { renderToString } from "react-dom/server";
import type { CopyLocale } from "@aegis/core";
import { App } from "./App";
import { COMPARE_PAGES } from "./copy/comparePages";
import { DOCS_PAGES } from "./copy/docsPages";
import { enUS } from "./copy/en";
import { enModals } from "./copy/enModals";
import { EN_SEO_PAGES } from "./copy/enSeoPages";
import { priceTable } from "./copy/types";
import { zhCN } from "./copy/zh";
import { zhModals } from "./copy/zhModals";
import { ZH_SEO_PAGES } from "./copy/zhSeoPages";
import { APP_VERSION, chromeStoreUrl, edgeStoreUrl } from "./lib/release";
import {
  PRERENDER_ROUTES,
  findRouteEntry,
  type PrerenderRouteEntry,
} from "./lib/prerenderRoutes";
import {
  matchRoute,
  type EnSeoPlatform,
  type ZhSeoPlatform,
} from "./lib/routes";
import {
  articleSchema,
  breadcrumbSchema,
  faqSchema,
  organizationSchema,
  softwareAppSchema,
  websiteSchema,
} from "./lib/schema";
import { SubpageView } from "./pages/SubpageView";

export { PRERENDER_ROUTES, type PrerenderRouteEntry };

export interface RenderedRoute {
  readonly html: string;
  readonly lang: CopyLocale;
  readonly title: string;
  readonly description: string;
  readonly canonicalPath: string;
  readonly altZhPath: string | null;
  readonly altEnPath: string | null;
  readonly ogImagePath: string;
  readonly ogSiteName: string;
  readonly ogLocale: "zh_CN" | "en_US";
  readonly jsonLd: readonly Record<string, unknown>[];
}

const ORIGIN = "https://exscind.app";

export function renderPage(
  pathname: string,
  locale: CopyLocale,
  lastMod = "2026-11-29",
): RenderedRoute {
  const copy = locale === "en-US" ? enUS : zhCN;
  const modalsCopy = locale === "en-US" ? enModals : zhModals;
  const matched = matchRoute(pathname);
  const routeEntry = findRouteEntry(pathname);
  const isEn = locale === "en-US";
  const homeCrumb = { name: isEn ? "Home" : "首页", path: isEn ? "/en/" : "/" };
  const ogImagePath = isEn ? "/og-card-en.png" : "/og-card.png";
  const ogSiteName = isEn ? "Exscind Focus" : "Exscind Focus 剔刃";
  const ogLocale = isEn ? "en_US" : "zh_CN";

  const seoPage =
    matched?.kind === "platform"
      ? matched.locale === "en-US"
        ? EN_SEO_PAGES[matched.platform as EnSeoPlatform]
        : ZH_SEO_PAGES[matched.platform as ZhSeoPlatform]
      : undefined;

  const comparePage =
    matched?.kind === "compare" ? COMPARE_PAGES[`${matched.locale}:${matched.slug}`] : undefined;

  const docsPage =
    matched?.kind === "docs" ? DOCS_PAGES[`${matched.locale}:${matched.docsKind}`] : undefined;

  const html = renderToString(
    <App
      initialLocale={locale}
      initialPathname={pathname}
      initialCopy={copy}
      initialModalsCopy={modalsCopy}
      initialSubpage={{ seoPage, comparePage, docsPage }}
      subpageView={SubpageView}
    />,
  );

  if (seoPage) {
    const pageUrl = `${ORIGIN}${seoPage.slug}`;
    return {
      html,
      lang: seoPage.locale,
      title: seoPage.title,
      description: seoPage.description,
      canonicalPath: seoPage.slug,
      altZhPath: routeEntry?.altZhPath ?? (seoPage.locale === "zh-CN" ? seoPage.slug : null),
      altEnPath: routeEntry?.altEnPath ?? (seoPage.locale === "en-US" ? seoPage.slug : null),
      ogImagePath,
      ogSiteName,
      ogLocale,
      jsonLd: [
        softwareAppSchema(ORIGIN, seoPage.description, pageUrl, seoPage.locale),
        faqSchema(seoPage.faqs),
        breadcrumbSchema(ORIGIN, [
          homeCrumb,
          { name: seoPage.platform, path: seoPage.slug },
        ]),
      ],
    };
  }

  if (comparePage) {
    const pageUrl = `${ORIGIN}${comparePage.slug}`;
    const crumbs =
      comparePage.compareKey === "hub"
        ? [homeCrumb, { name: isEn ? "Compare" : "方案对比", path: comparePage.slug }]
        : [
            homeCrumb,
            { name: isEn ? "Compare" : "方案对比", path: isEn ? "/en/compare/" : "/compare/" },
            { name: comparePage.compareKey, path: comparePage.slug },
          ];
    return {
      html,
      lang: comparePage.locale,
      title: comparePage.title,
      description: comparePage.description,
      canonicalPath: comparePage.slug,
      altZhPath: routeEntry?.altZhPath ?? null,
      altEnPath: routeEntry?.altEnPath ?? null,
      ogImagePath,
      ogSiteName,
      ogLocale,
      jsonLd: [
        articleSchema({
          origin: ORIGIN,
          headline: comparePage.h1,
          description: comparePage.description,
          url: pageUrl,
          inLanguage: comparePage.locale,
          dateModified: comparePage.updatedAt || lastMod,
          type: "Article",
        }),
        faqSchema(comparePage.faqs),
        breadcrumbSchema(ORIGIN, crumbs),
      ],
    };
  }

  if (docsPage) {
    const pageUrl = `${ORIGIN}${docsPage.slug}`;
    return {
      html,
      lang: docsPage.locale,
      title: docsPage.title,
      description: docsPage.description,
      canonicalPath: docsPage.slug,
      altZhPath: routeEntry?.altZhPath ?? null,
      altEnPath: routeEntry?.altEnPath ?? null,
      ogImagePath,
      ogSiteName,
      ogLocale,
      jsonLd: [
        articleSchema({
          origin: ORIGIN,
          headline: docsPage.h1,
          description: docsPage.description,
          url: pageUrl,
          inLanguage: docsPage.locale,
          dateModified: docsPage.updatedAt || lastMod,
          type: "TechArticle",
        }),
        breadcrumbSchema(ORIGIN, [
          homeCrumb,
          {
            name:
              docsPage.docsKind === "docs"
                ? isEn
                  ? "Docs"
                  : "使用手册"
                : isEn
                  ? "Changelog"
                  : "更新日志",
            path: docsPage.slug,
          },
        ]),
      ],
    };
  }

  const isPrivacy = matched?.kind === "legal" && matched.legalKind === "privacy";
  const isTerms = matched?.kind === "legal" && matched.legalKind === "terms";
  const isUninstall = matched?.kind === "uninstall";

  const title = isPrivacy
    ? copy.meta.privacyTitle
    : isTerms
      ? copy.meta.termsTitle
      : isUninstall
        ? isEn
          ? "Exscind Focus — Quick Uninstall Feedback"
          : "Exscind Focus 剔刃 — 10 秒卸载反馈"
        : copy.meta.homeTitle;
  const description = isPrivacy
    ? copy.meta.privacyDescription
    : isTerms
      ? copy.meta.termsDescription
      : isUninstall
        ? isEn
          ? "One-click anonymous uninstall feedback to help improve Exscind Focus."
          : "一题匿名卸载原因反馈，帮助我们改进 Exscind Focus 剔刃。"
        : copy.meta.homeDescription;

  const altZhPath = isPrivacy
    ? "/privacy/"
    : isTerms
      ? "/terms/"
      : isUninstall
        ? "/uninstall/"
        : "/";
  const altEnPath = isPrivacy
    ? "/en/privacy/"
    : isTerms
      ? "/en/terms/"
      : isUninstall
        ? "/en/uninstall/"
        : "/en/";
  const canonicalPath = isEn ? altEnPath : altZhPath;

  const jsonLd =
    isUninstall
      ? []
      : isPrivacy || isTerms
      ? [
          breadcrumbSchema(ORIGIN, [
            homeCrumb,
            {
              name: isPrivacy ? copy.footer.privacy : copy.footer.terms,
              path: canonicalPath,
            },
          ]),
        ]
      : [
          organizationSchema(ORIGIN, locale),
          websiteSchema(ORIGIN, locale),
          softwareAppSchema(ORIGIN, description, `${ORIGIN}${canonicalPath}`, locale),
          faqSchema(copy.faq.items),
        ];

  return {
    html,
    lang: locale,
    title,
    description,
    canonicalPath,
    altZhPath,
    altEnPath,
    ogImagePath,
    ogSiteName,
    ogLocale,
    jsonLd,
  };
}

export function getGeoBuildPayload() {
  return {
    version: APP_VERSION,
    origin: ORIGIN,
    edgeStoreUrl: edgeStoreUrl(),
    chromeStoreUrl: chromeStoreUrl(),
    priceTable,
    en: {
      homeTitle: enUS.meta.homeTitle,
      homeDescription: enUS.meta.homeDescription,
      allowedRows: enUS.privacy.allowedRows,
      forbiddenRows: enUS.privacy.forbiddenRows,
      faqs: enUS.faq.items,
      platforms: Object.values(EN_SEO_PAGES).map((p) => ({
        slug: p.slug,
        title: p.title,
        answerFirst: p.answerFirst,
      })),
    },
    zh: {
      homeTitle: zhCN.meta.homeTitle,
      homeDescription: zhCN.meta.homeDescription,
      allowedRows: zhCN.privacy.allowedRows,
      forbiddenRows: zhCN.privacy.forbiddenRows,
      faqs: zhCN.faq.items,
      platforms: Object.values(ZH_SEO_PAGES).map((p) => ({
        slug: p.slug,
        title: p.title,
        answerFirst: p.answerFirst,
      })),
    },
    compares: Object.values(COMPARE_PAGES).map((c) => ({
      locale: c.locale,
      slug: c.slug,
      title: c.title,
      answerFirst: c.answerFirst,
    })),
    docs: Object.values(DOCS_PAGES).map((d) => ({
      locale: d.locale,
      slug: d.slug,
      title: d.title,
      lead: d.lead,
    })),
  };
}
