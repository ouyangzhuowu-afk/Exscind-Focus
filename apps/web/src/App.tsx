import { useEffect, useState } from "react";
import type { CopyLocale, LicenseRegion } from "@aegis/core";
import { landingFor } from "./copy/landing";
import { FeatureBento } from "./components/FeatureBento";
import { FocusShowcase } from "./components/FocusShowcase";
import { Footer } from "./components/Footer";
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
  const copy = landingFor(locale);
  const beta = isPublicBeta();
  const openInstall = () => setInstallOpen(true);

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
      data-theme="light"
      className="min-h-screen overflow-x-hidden bg-[#F6F4EE] text-[#141413] selection:bg-[#141413] selection:text-[#F6F4EE]"
    >
      <Navbar copy={copy} locale={locale} onLocale={setLocale} beta={beta} onOpenInstall={openInstall} />
      <main>
        <Hero copy={copy} onOpenInstall={openInstall} />
        <FeatureBento locale={locale} />
        <FocusShowcase copy={copy} locale={locale} />
        <PrivacySection copy={copy} />
        <PricingSection copy={copy} region={region} onRegion={setRegion} showBeta={beta} />
      </main>
      <Footer copy={copy} onUnbind={() => setUnbindOpen(true)} showUnbind={!beta} />
      <InstallDrawer open={installOpen} copy={copy} onClose={() => setInstallOpen(false)} />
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
