import { useEffect, useState } from "react";
import type { CopyLocale } from "@aegis/core";
import type { ComparePageCopy } from "../copy/comparePages";
import type { DocsPageCopy } from "../copy/docsPages";
import type { PlatformSeoPageCopy } from "../copy/enSeoPages";
import { loadModalsCopy, type LandingCopy, type ModalsCopy } from "../copy/landing";
import type { ClientDevice } from "../lib/device";
import {
  matchRoute,
  type CompareSlug,
  type DocsKind,
  type EnSeoPlatform,
  type SeoPlatformSlug,
  type ZhSeoPlatform,
} from "../lib/routes";
import { ComparePage } from "./ComparePage";
import { DocsHubPage } from "./DocsHubPage";
import { LegalPage } from "./LegalPage";
import { PlatformLandingPage } from "./PlatformLandingPage";
import { UninstallPage } from "./UninstallPage";

export interface SubpageInitialData {
  readonly seoPage?: PlatformSeoPageCopy | undefined;
  readonly comparePage?: ComparePageCopy | undefined;
  readonly docsPage?: DocsPageCopy | undefined;
}

export interface SubpageViewProps {
  readonly pathname: string;
  readonly locale: CopyLocale;
  readonly copy: LandingCopy;
  readonly device: ClientDevice;
  readonly showUnbind: boolean;
  readonly initialModalsCopy?: ModalsCopy | undefined;
  readonly initialSubpage?: SubpageInitialData | undefined;
  readonly onLocale: (locale: CopyLocale) => void;
  readonly onOpenInstall: () => void;
  readonly onOpenFeedback: () => void;
  readonly onUnbind: () => void;
  readonly onRedeem: () => void;
  readonly onNavigate: (pathname: string) => void;
}

export function SubpageView({
  pathname,
  locale,
  copy,
  device,
  showUnbind,
  initialModalsCopy,
  initialSubpage,
  onLocale,
  onOpenInstall,
  onOpenFeedback,
  onUnbind,
  onRedeem,
  onNavigate,
}: SubpageViewProps) {
  const matched = matchRoute(pathname);
  const [modalsCache, setModalsCache] = useState<Partial<Record<CopyLocale, ModalsCopy>>>(() =>
    initialModalsCopy ? { [locale]: initialModalsCopy } : {},
  );
  const [seoPagesCache, setSeoPagesCache] = useState<
    Partial<Record<`${CopyLocale}:${SeoPlatformSlug}`, PlatformSeoPageCopy>>
  >(() =>
    initialSubpage?.seoPage
      ? { [`${initialSubpage.seoPage.locale}:${initialSubpage.seoPage.platform}`]: initialSubpage.seoPage }
      : {},
  );
  const [compareCache, setCompareCache] = useState<
    Partial<Record<`${CopyLocale}:${CompareSlug}`, ComparePageCopy>>
  >(() =>
    initialSubpage?.comparePage
      ? { [`${initialSubpage.comparePage.locale}:${initialSubpage.comparePage.compareKey}`]: initialSubpage.comparePage }
      : {},
  );
  const [docsCache, setDocsCache] = useState<
    Partial<Record<`${CopyLocale}:${DocsKind}`, DocsPageCopy>>
  >(() =>
    initialSubpage?.docsPage
      ? { [`${initialSubpage.docsPage.locale}:${initialSubpage.docsPage.docsKind}`]: initialSubpage.docsPage }
      : {},
  );

  const seoPlatform = matched?.kind === "platform" ? matched.platform : null;
  const seoLocale = matched?.kind === "platform" ? matched.locale : locale;
  const seoPage = seoPlatform ? seoPagesCache[`${seoLocale}:${seoPlatform}`] : undefined;

  const compareRoute = matched?.kind === "compare" ? matched : null;
  const currentComparePage = compareRoute
    ? compareCache[`${compareRoute.locale}:${compareRoute.slug}`]
    : undefined;

  const docsRoute = matched?.kind === "docs" ? matched : null;
  const currentDocsPage = docsRoute
    ? docsCache[`${docsRoute.locale}:${docsRoute.docsKind}`]
    : undefined;

  const legalKind = matched?.kind === "legal" ? matched.legalKind : null;
  const uninstallRoute = matched?.kind === "uninstall" ? matched : null;
  const modals = modalsCache[locale];

  useEffect(() => {
    if (legalKind === null || modalsCache[locale]) return;
    let active = true;
    void loadModalsCopy(locale).then((loaded) => {
      if (!active) return;
      setModalsCache((prev) => ({ ...prev, [locale]: loaded }));
    });
    return () => {
      active = false;
    };
  }, [legalKind, locale, modalsCache]);

  useEffect(() => {
    if (!seoPlatform) return;
    const key = `${seoLocale}:${seoPlatform}` as const;
    if (seoPagesCache[key]) return;
    let active = true;
    if (seoLocale === "en-US") {
      void import("../copy/enSeoPages").then((mod) => {
        if (!active) return;
        const next: Partial<Record<`${CopyLocale}:${SeoPlatformSlug}`, PlatformSeoPageCopy>> = {};
        for (const [k, v] of Object.entries(mod.EN_SEO_PAGES) as [
          EnSeoPlatform,
          PlatformSeoPageCopy,
        ][]) {
          next[`en-US:${k}`] = v;
        }
        setSeoPagesCache((prev) => ({ ...prev, ...next }));
      });
    } else {
      void import("../copy/zhSeoPages").then((mod) => {
        if (!active) return;
        const next: Partial<Record<`${CopyLocale}:${SeoPlatformSlug}`, PlatformSeoPageCopy>> = {};
        for (const [k, v] of Object.entries(mod.ZH_SEO_PAGES) as [
          ZhSeoPlatform,
          PlatformSeoPageCopy,
        ][]) {
          next[`zh-CN:${k}`] = v;
        }
        setSeoPagesCache((prev) => ({ ...prev, ...next }));
      });
    }
    return () => {
      active = false;
    };
  }, [seoPlatform, seoLocale, seoPagesCache]);

  useEffect(() => {
    if (!compareRoute) return;
    const key = `${compareRoute.locale}:${compareRoute.slug}` as const;
    if (compareCache[key]) return;
    let active = true;
    void import("../copy/comparePages").then((mod) => {
      if (!active) return;
      setCompareCache((prev) => ({
        ...prev,
        ...(mod.COMPARE_PAGES as Partial<Record<`${CopyLocale}:${CompareSlug}`, ComparePageCopy>>),
      }));
    });
    return () => {
      active = false;
    };
  }, [compareRoute, compareCache]);

  useEffect(() => {
    if (!docsRoute) return;
    const key = `${docsRoute.locale}:${docsRoute.docsKind}` as const;
    if (docsCache[key]) return;
    let active = true;
    void import("../copy/docsPages").then((mod) => {
      if (!active) return;
      setDocsCache((prev) => ({
        ...prev,
        ...(mod.DOCS_PAGES as Partial<Record<`${CopyLocale}:${DocsKind}`, DocsPageCopy>>),
      }));
    });
    return () => {
      active = false;
    };
  }, [docsRoute, docsCache]);

  useEffect(() => {
    if (seoPage) {
      document.title = seoPage.title;
    } else if (currentComparePage) {
      document.title = currentComparePage.title;
    } else if (currentDocsPage) {
      document.title = currentDocsPage.title;
    } else if (legalKind === "privacy") {
      document.title = copy.meta.privacyTitle;
    } else if (legalKind === "terms") {
      document.title = copy.meta.termsTitle;
    } else if (uninstallRoute) {
      document.title =
        uninstallRoute.locale === "en-US"
          ? "Exscind Focus — Quick Uninstall Feedback"
          : "Exscind Focus 剔刃 — 10 秒卸载反馈";
    }
  }, [seoPage, currentComparePage, currentDocsPage, legalKind, uninstallRoute, copy.meta]);

  if (seoPlatform !== null && seoPage) {
    return (
      <PlatformLandingPage
        page={seoPage}
        copy={copy}
        device={device}
        onLocale={onLocale}
        onOpenInstall={onOpenInstall}
        onOpenFeedback={onOpenFeedback}
        onUnbind={onUnbind}
        onRedeem={onRedeem}
        onNavigate={onNavigate}
        showUnbind={showUnbind}
      />
    );
  }

  if (compareRoute !== null && currentComparePage) {
    return (
      <ComparePage
        page={currentComparePage}
        copy={copy}
        device={device}
        onLocale={onLocale}
        onOpenInstall={onOpenInstall}
        onOpenFeedback={onOpenFeedback}
        onUnbind={onUnbind}
        onRedeem={onRedeem}
        onNavigate={onNavigate}
        showUnbind={showUnbind}
      />
    );
  }

  if (docsRoute !== null && currentDocsPage) {
    return (
      <DocsHubPage
        page={currentDocsPage}
        copy={copy}
        device={device}
        onLocale={onLocale}
        onOpenInstall={onOpenInstall}
        onOpenFeedback={onOpenFeedback}
        onUnbind={onUnbind}
        onRedeem={onRedeem}
        onNavigate={onNavigate}
        showUnbind={showUnbind}
      />
    );
  }

  if (legalKind !== null && modals) {
    return (
      <LegalPage
        kind={legalKind}
        copy={copy}
        modals={modals}
        locale={locale}
        device={device}
        onLocale={onLocale}
        onOpenInstall={onOpenInstall}
        onOpenFeedback={onOpenFeedback}
        onUnbind={onUnbind}
        onRedeem={onRedeem}
        onNavigate={onNavigate}
        showUnbind={showUnbind}
      />
    );
  }

  if (uninstallRoute !== null) {
    return (
      <UninstallPage
        locale={uninstallRoute.locale}
        copy={copy}
        device={device}
        onLocale={onLocale}
        onOpenInstall={onOpenInstall}
        onOpenFeedback={onOpenFeedback}
        onUnbind={onUnbind}
        onRedeem={onRedeem}
        onNavigate={onNavigate}
        showUnbind={showUnbind}
      />
    );
  }

  return null;
}

export async function preloadSubpageProps(pathname: string): Promise<SubpageInitialData> {
  const matched = matchRoute(pathname);
  if (!matched) return {};
  if (matched.kind === "platform") {
    if (matched.locale === "en-US") {
      const mod = await import("../copy/enSeoPages");
      return { seoPage: mod.EN_SEO_PAGES[matched.platform as EnSeoPlatform] };
    }
    const mod = await import("../copy/zhSeoPages");
    return { seoPage: mod.ZH_SEO_PAGES[matched.platform as ZhSeoPlatform] };
  }
  if (matched.kind === "compare") {
    const mod = await import("../copy/comparePages");
    return { comparePage: mod.COMPARE_PAGES[`${matched.locale}:${matched.slug}`] };
  }
  if (matched.kind === "docs") {
    const mod = await import("../copy/docsPages");
    return { docsPage: mod.DOCS_PAGES[`${matched.locale}:${matched.docsKind}`] };
  }
  return {};
}
