import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import type { CopyLocale, LicenseRegion } from "@aegis/core";
import { FaqSection } from "./components/FaqSection";
import { FocusShowcase } from "./components/FocusShowcase";
import { Footer } from "./components/Footer";
import { Hero } from "./components/Hero";
import { Navbar } from "./components/Navbar";
import { PricingSection } from "./components/PricingSection";
import { PrivacySection } from "./components/PrivacySection";
import { loadLandingCopy, loadModalsCopy, type LandingCopy, type ModalsCopy } from "./copy/landing";
import type { EnSeoPageCopy } from "./copy/enSeoPages";
import { zhCN } from "./copy/zh";
import { detectClientDevice, type ClientDevice } from "./lib/device";
import {
  enSeoPlatformFromPath,
  isPrivacyPath,
  isPublicBeta,
  isRedeemPath,
  isTermsPath,
  type EnSeoPlatform,
} from "./lib/release";
import type { LegalPageProps } from "./pages/LegalPage";
import type { PlatformLandingPageProps } from "./pages/PlatformLandingPage";

const LazyLegalPage = lazy(() =>
  import("./pages/LegalPage").then((m) => ({ default: m.LegalPage })),
);
const LazyPlatformLandingPage = lazy(() =>
  import("./pages/PlatformLandingPage").then((m) => ({ default: m.PlatformLandingPage })),
);

const InstallDrawer = lazy(() =>
  import("./components/InstallDrawer").then((m) => ({ default: m.InstallDrawer })),
);
const FeedbackDrawer = lazy(() =>
  import("./components/FeedbackDrawer").then((m) => ({ default: m.FeedbackDrawer })),
);
const RedeemDrawer = lazy(() =>
  import("./components/RedeemDrawer").then((m) => ({ default: m.RedeemDrawer })),
);
const UnbindDrawer = lazy(() =>
  import("./components/UnbindDrawer").then((m) => ({ default: m.UnbindDrawer })),
);

const LOCALE_STORAGE_KEY = "exscind.web.locale";

function normalizePathname(rawPath: string): string {
  const cleaned = rawPath.replace(/\/+$/, "");
  return cleaned.length === 0 ? "/" : cleaned;
}

function isEnRoute(pathname: string): boolean {
  const norm = normalizePathname(pathname);
  return norm === "/en" || norm.startsWith("/en/");
}

function stripEnPrefix(pathname: string): string {
  const norm = normalizePathname(pathname);
  if (norm === "/en") return "/";
  if (norm.startsWith("/en/")) return norm.slice(3);
  return norm;
}

function readInitialLocale(initialPathname?: string): CopyLocale {
  if (initialPathname && isEnRoute(initialPathname)) return "en-US";
  if (typeof window !== "undefined") {
    if (isEnRoute(window.location.pathname)) return "en-US";
    try {
      const lang = new URLSearchParams(window.location.search).get("lang")?.trim().toLowerCase();
      if (lang === "en" || lang === "en-us") return "en-US";
      if (lang === "zh" || lang === "zh-cn") return "zh-CN";
    } catch {
      // Ignore invalid URLSearchParams in restricted test environments.
    }
    try {
      const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (saved === "zh-CN" || saved === "en-US") return saved;
    } catch {
      // Ignore storage access errors in restricted contexts.
    }
  }
  return "zh-CN";
}

function readInitialOrderId(): string {
  if (typeof window === "undefined") return "";
  try {
    const params = new URLSearchParams(window.location.search);
    return (params.get("order_id") ?? params.get("out_trade_no") ?? "").trim();
  } catch {
    return "";
  }
}

function readInitialCheckoutId(): string {
  if (typeof window === "undefined") return "";
  try {
    const params = new URLSearchParams(window.location.search);
    return (params.get("checkout_id") ?? "").trim();
  } catch {
    return "";
  }
}

function shouldOpenRedeemFromLocation(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (isRedeemPath(stripEnPrefix(window.location.pathname))) return true;
    if (window.location.hash.trim().toLowerCase() === "#redeem") return true;
    const params = new URLSearchParams(window.location.search);
    if (params.get("redeem") === "1") return true;
    return readInitialOrderId().length > 0 || readInitialCheckoutId().length > 0;
  } catch {
    return false;
  }
}

export interface AppProps {
  readonly initialLocale?: CopyLocale | undefined;
  readonly initialPathname?: string | undefined;
  readonly initialCopy?: LandingCopy | undefined;
  readonly initialModalsCopy?: ModalsCopy | undefined;
  readonly legalPage?: ComponentType<LegalPageProps> | undefined;
  readonly initialSeoPage?: EnSeoPageCopy | undefined;
  readonly platformLandingPage?: ComponentType<PlatformLandingPageProps> | undefined;
}

export function App({
  initialLocale,
  initialPathname,
  initialCopy,
  initialModalsCopy,
  legalPage,
  initialSeoPage,
  platformLandingPage,
}: AppProps = {}) {
  const resolvedInitialLocale = initialLocale ?? readInitialLocale(initialPathname);
  const [pathname, setPathname] = useState<string>(() =>
    initialPathname ?? (typeof window !== "undefined" ? window.location.pathname : "/"),
  );
  const [locale, setLocaleState] = useState<CopyLocale>(resolvedInitialLocale);
  const [region, setRegion] = useState<LicenseRegion>(() =>
    resolvedInitialLocale === "en-US" ? "global" : "cn",
  );
  const [copyCache, setCopyCache] = useState<Partial<Record<CopyLocale, LandingCopy>>>(() => ({
    "zh-CN": zhCN,
    ...(initialCopy ? { [resolvedInitialLocale]: initialCopy } : {}),
  }));
  const [modalsCache, setModalsCache] = useState<Partial<Record<CopyLocale, ModalsCopy>>>(() =>
    initialModalsCopy ? { [resolvedInitialLocale]: initialModalsCopy } : {},
  );
  const [seoPagesCache, setSeoPagesCache] = useState<Partial<Record<EnSeoPlatform, EnSeoPageCopy>>>(
    () => (initialSeoPage ? { [initialSeoPage.platform]: initialSeoPage } : {}),
  );
  const [device, setDevice] = useState<ClientDevice>("desktop");
  const [unbindOpen, setUnbindOpen] = useState(false);
  const [initialOrderId] = useState<string>(readInitialOrderId);
  const [initialCheckoutId] = useState<string>(readInitialCheckoutId);
  const [redeemOpen, setRedeemOpen] = useState(shouldOpenRedeemFromLocation);
  const [installOpen, setInstallOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const beta = isPublicBeta();
  const copy = copyCache[locale] ?? zhCN;
  const modals = modalsCache[locale];
  const seoPlatform = enSeoPlatformFromPath(pathname);
  const seoPage = seoPlatform ? seoPagesCache[seoPlatform] : undefined;
  const routePath = stripEnPrefix(pathname);
  const legalKind: "privacy" | "terms" | null =
    seoPlatform !== null
      ? null
      : isPrivacyPath(routePath)
        ? "privacy"
        : isTermsPath(routePath)
          ? "terms"
          : null;
  const needsModalsCopy = legalKind !== null || installOpen || redeemOpen || (!beta && unbindOpen);

  const initialLocaleRef = useRef(locale);
  useEffect(() => {
    setDevice(detectClientDevice());
    try {
      const lang = new URLSearchParams(window.location.search).get("lang")?.trim().toLowerCase();
      if ((lang === "en" || lang === "en-us") && initialLocaleRef.current !== "en-US") {
        setLocaleState("en-US");
        setRegion("global");
      } else if ((lang === "zh" || lang === "zh-cn") && initialLocaleRef.current !== "zh-CN") {
        setLocaleState("zh-CN");
        setRegion("cn");
      }
    } catch {
      // Ignore invalid URLSearchParams in restricted test environments.
    }
  }, []);

  useEffect(() => {
    if (copyCache[locale]) return;
    let active = true;
    void loadLandingCopy(locale).then((loaded) => {
      if (!active) return;
      setCopyCache((prev) => ({ ...prev, [locale]: loaded }));
    });
    return () => {
      active = false;
    };
  }, [locale, copyCache]);

  useEffect(() => {
    if (!needsModalsCopy || modalsCache[locale]) return;
    let active = true;
    void loadModalsCopy(locale).then((loaded) => {
      if (!active) return;
      setModalsCache((prev) => ({ ...prev, [locale]: loaded }));
    });
    return () => {
      active = false;
    };
  }, [locale, needsModalsCopy, modalsCache]);

  useEffect(() => {
    if (!seoPlatform || seoPagesCache[seoPlatform]) return;
    let active = true;
    void import("./copy/enSeoPages").then((mod) => {
      if (!active) return;
      setSeoPagesCache((prev) => ({ ...prev, ...mod.EN_SEO_PAGES }));
    });
    return () => {
      active = false;
    };
  }, [seoPlatform, seoPagesCache]);

  const handleLocale = useCallback((next: CopyLocale) => {
    setLocaleState(next);
    setRegion(next === "en-US" ? "global" : "cn");
  }, []);

  const navigate = useCallback((nextPath: string) => {
    setPathname(nextPath);
    if (isEnRoute(nextPath)) {
      setLocaleState("en-US");
      setRegion("global");
    }
    if (typeof window !== "undefined") {
      window.history.pushState({}, "", nextPath);
      window.scrollTo?.(0, 0);
    }
  }, []);

  const openInstall = useCallback(() => setInstallOpen(true), []);
  const closeInstall = useCallback(() => setInstallOpen(false), []);
  const openFeedback = useCallback(() => setFeedbackOpen(true), []);
  const closeFeedback = useCallback(() => setFeedbackOpen(false), []);
  const openUnbind = useCallback(() => setUnbindOpen(true), []);
  const closeUnbind = useCallback(() => setUnbindOpen(false), []);
  const openRedeem = useCallback(() => setRedeemOpen(true), []);
  const closeRedeem = useCallback(() => setRedeemOpen(false), []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = seoPage
      ? seoPage.title
      : legalKind === "privacy"
        ? copy.meta.privacyTitle
        : legalKind === "terms"
          ? copy.meta.termsTitle
          : copy.meta.homeTitle;
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // Ignore storage access errors in restricted contexts.
    }
  }, [locale, legalKind, seoPage, copy.meta]);

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash.trim().toLowerCase() === "#redeem") {
        setRedeemOpen(true);
      }
    };
    const onPopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  const drawers = (
    <Suspense fallback={null}>
      {installOpen && modals ? (
        <InstallDrawer open={installOpen} copy={modals} device={device} onClose={closeInstall} />
      ) : null}
      {feedbackOpen ? (
        <FeedbackDrawer open={feedbackOpen} locale={locale} onClose={closeFeedback} />
      ) : null}
      {redeemOpen && modals ? (
        <RedeemDrawer
          open={redeemOpen}
          copy={modals}
          locale={locale}
          initialOrderId={initialOrderId}
          initialCheckoutId={initialCheckoutId}
          defaultChannel={locale === "en-US" || initialCheckoutId.length > 0 ? "creem" : "mbd"}
          onClose={closeRedeem}
        />
      ) : null}
      {!beta && unbindOpen && modals ? (
        <UnbindDrawer open={unbindOpen} copy={modals} region={region} onClose={closeUnbind} />
      ) : null}
    </Suspense>
  );

  if (seoPlatform !== null) {
    const PlatformPageComponent = platformLandingPage ?? LazyPlatformLandingPage;
    return (
      <>
        <Suspense fallback={null}>
          {seoPage ? (
            <PlatformPageComponent
              page={seoPage}
              copy={copy}
              device={device}
              onLocale={(next) => {
                handleLocale(next);
                if (next === "zh-CN") navigate("/");
              }}
              onOpenInstall={openInstall}
              onOpenFeedback={openFeedback}
              onUnbind={openUnbind}
              onRedeem={openRedeem}
              onNavigate={navigate}
              showUnbind={!beta}
            />
          ) : null}
        </Suspense>
        {drawers}
      </>
    );
  }

  if (legalKind !== null) {
    const LegalPageComponent = legalPage ?? LazyLegalPage;
    return (
      <>
        <Suspense fallback={null}>
          {modals ? (
            <LegalPageComponent
              kind={legalKind}
              copy={copy}
              modals={modals}
              locale={locale}
              device={device}
              onLocale={handleLocale}
              onOpenInstall={openInstall}
              onOpenFeedback={openFeedback}
              onUnbind={openUnbind}
              onRedeem={openRedeem}
              onNavigate={navigate}
              showUnbind={!beta}
            />
          ) : null}
        </Suspense>
        {drawers}
      </>
    );
  }

  return (
    <div
      translate="no"
      data-theme="dark"
      className="notranslate min-h-screen overflow-x-hidden bg-[#050506] text-[#F4F4F5] selection:bg-white/20 selection:text-white"
    >
      <Navbar
        copy={copy}
        locale={locale}
        device={device}
        onLocale={handleLocale}
        onOpenInstall={openInstall}
        onOpenFeedback={openFeedback}
      />
      <main>
        <Hero copy={copy} locale={locale} device={device} onOpenInstall={openInstall} />
        <FocusShowcase copy={copy} />
        <PrivacySection
          copy={copy}
          locale={locale}
          onOpenPrivacyPage={() => navigate(locale === "en-US" ? "/en/privacy" : "/privacy")}
        />
        <PricingSection
          copy={copy}
          locale={locale}
          region={region}
          device={device}
          onRegion={setRegion}
          showBeta={beta}
          onOpenInstall={openInstall}
        />
        <FaqSection copy={copy} onOpenInstall={openInstall} onOpenFeedback={openFeedback} />
      </main>
      <Footer
        copy={copy}
        locale={locale}
        onUnbind={openUnbind}
        onRedeem={openRedeem}
        onFeedback={openFeedback}
        onNavigate={navigate}
        showUnbind={!beta}
      />
      {drawers}
    </div>
  );
}
