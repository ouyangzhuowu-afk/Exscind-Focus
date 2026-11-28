import { useEffect, useState } from "react";
import type { CopyLocale, LicenseRegion } from "@aegis/core";
import { landingFor } from "./copy/landing";
import { FeatureBento } from "./components/FeatureBento";
import { FeedbackDrawer } from "./components/FeedbackDrawer";
import { FocusShowcase } from "./components/FocusShowcase";
import { Footer } from "./components/Footer";
import { GuideSection } from "./components/GuideSection";
import { Hero } from "./components/Hero";
import { InstallDrawer } from "./components/InstallDrawer";
import { Navbar } from "./components/Navbar";
import { PricingSection } from "./components/PricingSection";
import { PrivacySection } from "./components/PrivacySection";
import { RedeemDrawer } from "./components/RedeemDrawer";
import { TermsDrawer } from "./components/TermsDrawer";
import { UnbindDrawer } from "./components/UnbindDrawer";
import { isPrivacyPath, isPublicBeta, isRedeemPath, isTermsPath } from "./lib/release";

const LOCALE_STORAGE_KEY = "exscind.web.locale";

function readInitialLocale(): CopyLocale {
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
  return "zh-CN";
}

function readInitialOrderId(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    return (params.get("order_id") ?? params.get("out_trade_no") ?? "").trim();
  } catch {
    return "";
  }
}

function readInitialCheckoutId(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    return (params.get("checkout_id") ?? "").trim();
  } catch {
    return "";
  }
}

function shouldOpenRedeemFromLocation(): boolean {
  try {
    if (isRedeemPath(window.location.pathname)) return true;
    if (window.location.hash.trim().toLowerCase() === "#redeem") return true;
    const params = new URLSearchParams(window.location.search);
    if (params.get("redeem") === "1") return true;
    return readInitialOrderId().length > 0 || readInitialCheckoutId().length > 0;
  } catch {
    return false;
  }
}

export function App() {
  const [locale, setLocale] = useState<CopyLocale>(readInitialLocale);
  const [region, setRegion] = useState<LicenseRegion>(() =>
    readInitialLocale() === "en-US" ? "global" : "cn",
  );
  const [unbindOpen, setUnbindOpen] = useState(false);
  const [initialOrderId] = useState<string>(readInitialOrderId);
  const [initialCheckoutId] = useState<string>(readInitialCheckoutId);
  const [redeemOpen, setRedeemOpen] = useState(shouldOpenRedeemFromLocation);
  const [installOpen, setInstallOpen] = useState(false);
  const [installContextNote, setInstallContextNote] = useState<string | null>(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(() => isTermsPath(window.location.pathname));
  const copy = landingFor(locale);
  const beta = isPublicBeta();

  const openInstall = () => {
    setInstallContextNote(null);
    setInstallOpen(true);
  };
  const openInstallFromPricing = () => {
    setInstallContextNote(beta ? copy.installGuide.pricingBetaNotice : null);
    setInstallOpen(true);
  };
  const openFeedback = () => setFeedbackOpen(true);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title =
      locale === "zh-CN"
        ? "Exscind 剔刃 — 外科手术式信息流净化与注意力防御"
        : "Exscind — Surgical Feed Purifier & Focus Lock";
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // Ignore storage access errors in restricted contexts.
    }
  }, [locale]);

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash.trim().toLowerCase() === "#redeem") {
        setRedeemOpen(true);
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    if (!isPrivacyPath(window.location.pathname)) return;
    const node = document.getElementById("privacy");
    if (node && typeof node.scrollIntoView === "function") node.scrollIntoView();
  }, []);

  return (
    <div
      translate="no"
      data-theme="dark"
      className="notranslate min-h-screen overflow-x-hidden bg-[#050506] text-[#F4F4F5] selection:bg-white/20 selection:text-white"
    >
      <Navbar
        copy={copy}
        locale={locale}
        onLocale={setLocale}
        onOpenInstall={openInstall}
        onOpenFeedback={openFeedback}
      />
      <main>
        <Hero copy={copy} locale={locale} onOpenInstall={openInstall} />
        <FeatureBento locale={locale} />
        <FocusShowcase copy={copy} locale={locale} />
        <GuideSection locale={locale} onOpenInstall={openInstall} onOpenFeedback={openFeedback} />
        <PrivacySection copy={copy} />
        <PricingSection
          copy={copy}
          locale={locale}
          region={region}
          onRegion={setRegion}
          showBeta={beta}
          onOpenInstall={openInstall}
          onOpenInstallFromPricing={openInstallFromPricing}
        />
      </main>
      <Footer
        copy={copy}
        locale={locale}
        onUnbind={() => setUnbindOpen(true)}
        onRedeem={() => setRedeemOpen(true)}
        onFeedback={openFeedback}
        onOpenTerms={() => setTermsOpen(true)}
        showUnbind={!beta}
      />
      <InstallDrawer
        open={installOpen}
        copy={copy}
        contextNote={installContextNote}
        onClose={() => setInstallOpen(false)}
      />
      <FeedbackDrawer open={feedbackOpen} locale={locale} onClose={() => setFeedbackOpen(false)} />
      <TermsDrawer open={termsOpen} copy={copy} onClose={() => setTermsOpen(false)} />
      <RedeemDrawer
        open={redeemOpen}
        copy={copy}
        initialOrderId={initialOrderId}
        initialCheckoutId={initialCheckoutId}
        defaultChannel={initialCheckoutId.length > 0 ? "creem" : "mbd"}
        onClose={() => setRedeemOpen(false)}
      />
      {beta ? null : (
        <UnbindDrawer
          open={unbindOpen}
          copy={copy}
          region={region}
          onClose={() => setUnbindOpen(false)}
        />
      )}
    </div>
  );
}
