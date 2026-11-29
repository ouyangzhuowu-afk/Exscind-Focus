import { lazy, Suspense, useCallback, useEffect, useState, type ComponentType } from "react";
import type { CopyLocale, LicenseRegion } from "@aegis/core";
import { FaqSection } from "./components/FaqSection";
import { FocusShowcase } from "./components/FocusShowcase";
import { Footer } from "./components/Footer";
import { Hero } from "./components/Hero";
import { Navbar } from "./components/Navbar";
import { PricingSection } from "./components/PricingSection";
import { PrivacySection } from "./components/PrivacySection";
import { loadLandingCopy, loadModalsCopy, type LandingCopy, type ModalsCopy } from "./copy/landing";
import { zhCN } from "./copy/zh";
import { detectClientDevice, type ClientDevice } from "./lib/device";
import { isPublicBeta, isRedeemPath } from "./lib/release";
import type { SubpageInitialData, SubpageViewProps } from "./pages/SubpageView";

const LazySubpageView = lazy(() =>
  import("./pages/SubpageView").then((m) => ({ default: m.SubpageView })),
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

function isHomeOrRedeem(pathname: string): boolean {
  const norm = normalizePathname(pathname);
  return norm === "/" || norm === "/en" || isRedeemPath(stripEnPrefix(pathname));
}

const PAIRED_BASE_RE = /^\/(?:youtube|compare(?:\/website-blockers)?|docs|changelog|privacy|terms)?$/;

function switchLocalePath(pathname: string, targetLocale: CopyLocale): string {
  const base = stripEnPrefix(pathname);
  if (isRedeemPath(base)) return pathname;
  if (PAIRED_BASE_RE.test(base)) {
    const tail = base === "/" ? "/" : `${base}/`;
    return targetLocale === "en-US" ? (tail === "/" ? "/en/" : `/en${tail}`) : tail;
  }
  return targetLocale === "en-US" ? "/en/" : "/";
}

function readInitialLocale(initialPathname?: string): CopyLocale {
  if (initialPathname) {
    if (isEnRoute(initialPathname)) return "en-US";
    if (!isHomeOrRedeem(initialPathname)) return "zh-CN";
  }
  if (typeof window !== "undefined") {
    const p = window.location.pathname;
    if (isEnRoute(p)) return "en-US";
    if (!isHomeOrRedeem(p)) return "zh-CN";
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
  readonly initialSubpage?: SubpageInitialData | undefined;
  readonly subpageView?: ComponentType<SubpageViewProps> | undefined;
}

export function App({
  initialLocale,
  initialPathname,
  initialCopy,
  initialModalsCopy,
  initialSubpage,
  subpageView,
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

  const [device, setDevice] = useState<ClientDevice>("desktop");
  const [activeModal, setActiveModal] = useState<
    "install" | "feedback" | "redeem" | "unbind" | null
  >(() => (shouldOpenRedeemFromLocation() ? "redeem" : null));
  const [initialOrderId] = useState<string>(readInitialOrderId);
  const [initialCheckoutId] = useState<string>(readInitialCheckoutId);

  const beta = isPublicBeta();
  const copy = copyCache[locale] ?? zhCN;
  const modals = modalsCache[locale];
  const isSubpage = !isHomeOrRedeem(pathname);
  const needsModalsCopy =
    activeModal === "install" || activeModal === "redeem" || (!beta && activeModal === "unbind");

  const applyLocale = useCallback((next: CopyLocale) => {
    setLocaleState(next);
    setRegion(next === "en-US" ? "global" : "cn");
  }, []);

  useEffect(() => {
    setDevice(detectClientDevice());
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

  const handleLocale = useCallback(
    (next: CopyLocale) => {
      applyLocale(next);
      const nextPath = switchLocalePath(pathname, next);
      if (nextPath !== pathname) {
        setPathname(nextPath);
        if (typeof window !== "undefined") {
          window.history.pushState({}, "", nextPath);
        }
      }
    },
    [pathname, applyLocale],
  );

  const navigate = useCallback(
    (nextPath: string) => {
      setPathname(nextPath);
      if (!isHomeOrRedeem(nextPath) || isEnRoute(nextPath) || nextPath === "/") {
        applyLocale(isEnRoute(nextPath) ? "en-US" : "zh-CN");
      }
      if (typeof window !== "undefined") {
        window.history.pushState({}, "", nextPath);
        window.scrollTo?.(0, 0);
      }
    },
    [applyLocale],
  );

  const openInstall = useCallback(() => setActiveModal("install"), []);
  const openFeedback = useCallback(() => setActiveModal("feedback"), []);
  const openUnbind = useCallback(() => setActiveModal("unbind"), []);
  const openRedeem = useCallback(() => setActiveModal("redeem"), []);
  const closeModal = useCallback(() => setActiveModal(null), []);

  useEffect(() => {
    document.documentElement.lang = locale;
    if (!isSubpage) {
      document.title = copy.meta.homeTitle;
    }
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // Ignore storage access errors in restricted contexts.
    }
  }, [locale, isSubpage, copy.meta.homeTitle]);

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash.trim().toLowerCase() === "#redeem") {
        setActiveModal("redeem");
      }
    };
    const onPopState = () => {
      const nextPath = window.location.pathname;
      setPathname(nextPath);
      if (!isHomeOrRedeem(nextPath) || isEnRoute(nextPath) || nextPath === "/") {
        applyLocale(isEnRoute(nextPath) ? "en-US" : "zh-CN");
      }
    };
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("popstate", onPopState);
    };
  }, [applyLocale]);

  const drawers = (
    <Suspense fallback={null}>
      {activeModal === "install" && modals ? (
        <InstallDrawer open copy={modals} device={device} onClose={closeModal} />
      ) : null}
      {activeModal === "feedback" ? (
        <FeedbackDrawer open locale={locale} onClose={closeModal} />
      ) : null}
      {activeModal === "redeem" && modals ? (
        <RedeemDrawer
          open
          copy={modals}
          locale={locale}
          initialOrderId={initialOrderId}
          initialCheckoutId={initialCheckoutId}
          defaultChannel={locale === "en-US" || initialCheckoutId.length > 0 ? "creem" : "mbd"}
          onClose={closeModal}
        />
      ) : null}
      {!beta && activeModal === "unbind" && modals ? (
        <UnbindDrawer open copy={modals} region={region} onClose={closeModal} />
      ) : null}
    </Suspense>
  );

  if (isSubpage) {
    const SubpageComponent = subpageView ?? LazySubpageView;
    return (
      <>
        <Suspense fallback={null}>
          <SubpageComponent
            pathname={pathname}
            locale={locale}
            copy={copy}
            device={device}
            showUnbind={!beta}
            initialModalsCopy={initialModalsCopy}
            initialSubpage={initialSubpage}
            onLocale={handleLocale}
            onOpenInstall={openInstall}
            onOpenFeedback={openFeedback}
            onUnbind={openUnbind}
            onRedeem={openRedeem}
            onNavigate={navigate}
          />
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
          onOpenPrivacyPage={() => navigate(locale === "en-US" ? "/en/privacy/" : "/privacy/")}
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
        <FaqSection
          copy={copy}
          locale={locale}
          onOpenInstall={openInstall}
          onOpenFeedback={openFeedback}
          onNavigate={navigate}
        />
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
