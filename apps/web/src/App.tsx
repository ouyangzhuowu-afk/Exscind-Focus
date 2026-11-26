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
import { UnbindDrawer } from "./components/UnbindDrawer";
import { isPrivacyPath, isPublicBeta } from "./lib/release";

export function App() {
  const [locale, setLocale] = useState<CopyLocale>("zh-CN");
  const [region, setRegion] = useState<LicenseRegion>("cn");
  const [unbindOpen, setUnbindOpen] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const copy = landingFor(locale);
  const beta = isPublicBeta();
  const openInstall = () => setInstallOpen(true);
  const openFeedback = () => setFeedbackOpen(true);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    if (!isPrivacyPath(window.location.pathname)) return;
    const node = document.getElementById("privacy");
    if (node && typeof node.scrollIntoView === "function") node.scrollIntoView();
  }, []);

  return (
    <div
      data-theme="dark"
      className="min-h-screen overflow-x-hidden bg-[#050506] text-[#F4F4F5] selection:bg-white/20 selection:text-white"
    >
      <Navbar copy={copy} locale={locale} onLocale={setLocale} onOpenInstall={openInstall} />
      <main>
        <Hero copy={copy} onOpenInstall={openInstall} />
        <FeatureBento locale={locale} />
        <FocusShowcase copy={copy} locale={locale} />
        <GuideSection locale={locale} onOpenInstall={openInstall} onOpenFeedback={openFeedback} />
        <PrivacySection copy={copy} />
        <PricingSection copy={copy} region={region} onRegion={setRegion} showBeta={beta} onOpenInstall={openInstall} />
      </main>
      <Footer
        copy={copy}
        onUnbind={() => setUnbindOpen(true)}
        onFeedback={openFeedback}
        showUnbind={!beta}
      />
      <InstallDrawer open={installOpen} copy={copy} onClose={() => setInstallOpen(false)} />
      <FeedbackDrawer open={feedbackOpen} locale={locale} onClose={() => setFeedbackOpen(false)} />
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
