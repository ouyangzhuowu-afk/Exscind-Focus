import { useEffect, useState } from "react";
import type { CopyLocale, SiteId } from "@aegis/core";
import { copyFor } from "@aegis/core";
import { extensionCopyFor } from "../../shared/i18n";
import { detectBrowserLocale } from "../../shared/locale";
import { ExscindToggle } from "../../ui/Toggle";
import { Wordmark } from "../../ui/BladeMark";
import { SiteIcon } from "../../ui/SiteIcons";

interface OnboardingProps {
  incognito: boolean | null;
  locale?: CopyLocale;
  onLocaleChange?: (locale: CopyLocale) => void;
  onOpenIncognito: () => void;
  onFinish: (sites: SiteId[], tonight: boolean) => void;
}

export function OnboardingApp({
  incognito,
  locale: localeProp,
  onLocaleChange,
  onOpenIncognito,
  onFinish,
}: OnboardingProps) {
  const [localLocale, setLocalLocale] = useState<CopyLocale>(() => detectBrowserLocale());
  const locale = localeProp ?? localLocale;
  const ext = extensionCopyFor(locale);
  const t = ext.onboarding;
  const core = copyFor(locale);
  const [step, setStep] = useState(1);
  const [sites, setSites] = useState<SiteId[]>(() => t.sites.map((site) => site.id));
  const [dailyHours, setDailyHours] = useState(2);
  const [previewOn, setPreviewOn] = useState(false);
  const [tonight, setTonight] = useState(false);
  const annualHours = dailyHours * 365;
  const annualDays = (annualHours / 24).toFixed(1);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = t.documentTitle;
  }, [locale, t.documentTitle]);

  return (
    <main className="onboard">
      <div className="onboard-wrap">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <Wordmark locale={locale} />
          <button
            type="button"
            className="icon-btn"
            data-locale-control="true"
            style={{ width: "auto", minWidth: 28, height: 26, padding: "0 8px", borderRadius: 999, fontSize: 11, fontWeight: 600 }}
            aria-label={ext.common.switchToLocaleLabel}
            onClick={() => {
              const next: CopyLocale = locale === "zh-CN" ? "en-US" : "zh-CN";
              setLocalLocale(next);
              onLocaleChange?.(next);
            }}
          >
            {ext.common.switchButtonText}
          </button>
        </div>
        <p className="step-code mono" style={{ marginTop: 28 }}>
          {String(step).padStart(2, "0")} / 03
        </p>
        <div className="progress" aria-hidden="true">
          <span style={{ width: `${(step / 3) * 100}%` }} />
        </div>
        {step === 1 ? (
          <>
            <h1 className="section-title" style={{ marginTop: 28, fontSize: 22 }}>
              {t.pickSitesHeading}
            </h1>
            <p className="subline" style={{ marginTop: 8 }}>{t.pickSitesHint}</p>
            <div className="site-list">
              {t.sites.map((site) => {
                const on = sites.includes(site.id);
                return (
                  <button
                    key={site.id}
                    type="button"
                    className="site-card"
                    data-site={site.id}
                    aria-pressed={on}
                    onClick={() => {
                      setSites((current) =>
                        current.includes(site.id)
                          ? current.filter((item) => item !== site.id)
                          : [...current, site.id],
                      );
                    }}
                  >
                    <span className="site-card-head">
                      <span className="site-card-brand">
                        <SiteIcon site={site.id} className="icon-sm" />
                        <strong>{site.name}</strong>
                      </span>
                      <span className="site-card-dot" aria-hidden="true" />
                    </span>
                    <span className="site-card-keeps">{site.keeps}</span>
                  </button>
                );
              })}
            </div>
            <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--aegis-border)" }}>
              <p className="subline" style={{ margin: "0 0 10px" }}>
                {t.dailyHoursPrompt}
              </p>
              <div className="chip-row">
                {([1, 2, 4, 6, 8] as const).map((hrs) => (
                  <button
                    key={hrs}
                    type="button"
                    className="chip"
                    aria-pressed={dailyHours === hrs}
                    onClick={() => setDailyHours(hrs)}
                  >
                    {hrs}h
                  </button>
                ))}
              </div>
              <p className="subline mono" style={{ marginTop: 10 }}>
                {t.annualLostSummary(annualHours, annualDays)}
              </p>
            </div>
          </>
        ) : null}
        {step === 2 ? (
          <>
            <h1 className="section-title" style={{ marginTop: 28, fontSize: 22 }}>
              {t.previewHeading}
            </h1>
            <p className="subline" style={{ marginTop: 8 }}>{t.previewHint}</p>
            <div className="preview">
              <div className="card-row">
                <p className="subline" style={{ margin: 0 }}>
                  {t.previewKeepText}
                </p>
                <ExscindToggle pressed={previewOn} label={t.previewToggleAria} onChange={setPreviewOn} />
              </div>
              <div className="noise-row" style={{ marginTop: 16 }}>
                {t.previewChips.map((label) => (
                  <div key={label} className={previewOn ? "noise is-gone" : "noise"} aria-hidden="true" />
                ))}
              </div>
              <p className="quiet-line mono">
                {previewOn ? t.previewOnLine : t.previewOffLine}
              </p>
            </div>
          </>
        ) : null}
        {step === 3 ? (
          <>
            <h1 className="section-title" style={{ marginTop: 28, fontSize: 22 }}>
              {t.step3Heading}
            </h1>
            <p className="subline" style={{ marginTop: 8 }}>{t.step3Hint}</p>
            <div className={incognito ? "incognito" : "incognito warn"}>
              {incognito ? (
                <span className="badge">{core.onboarding.incognitoClosed}</span>
              ) : (
                <button type="button" className="btn-line" onClick={onOpenIncognito}>
                  {core.onboarding.incognitoAllow}
                </button>
              )}
            </div>
            <div className="card-row" style={{ marginTop: 20 }}>
              <p style={{ margin: 0, fontSize: 14 }}>{core.onboarding.tonightLock}</p>
              <ExscindToggle
                pressed={tonight}
                label={core.onboarding.tonightLock}
                onChange={setTonight}
              />
            </div>
          </>
        ) : null}
        <div className="nav-row">
          <button
            type="button"
            className="ghost"
            onClick={() => setStep((current) => Math.max(1, current - 1))}
            disabled={step === 1}
          >
            {t.prevStep}
          </button>
          {step < 3 ? (
            <button type="button" className="btn-line" onClick={() => setStep((current) => current + 1)}>
              {t.nextStep}
            </button>
          ) : (
            <button type="button" className="btn-primary" style={{ width: "auto", padding: "0 18px" }} onClick={() => onFinish(sites, tonight)}>
              {t.finishStep}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

export function useIncognitoAccess(): boolean | null {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  useEffect(() => {
    const read = () => {
      if (typeof chrome === "undefined" || !chrome.extension?.isAllowedIncognitoAccess) {
        setAllowed(false);
        return;
      }
      chrome.extension.isAllowedIncognitoAccess((isAllowed) => setAllowed(isAllowed));
    };
    read();
    window.addEventListener("focus", read);
    return () => window.removeEventListener("focus", read);
  }, []);
  return allowed;
}
