import { useEffect, useState } from "react";
import type { CopyLocale, SiteId } from "@aegis/core";
import { copyFor } from "@aegis/core";
import { Lock, ShieldCheck } from "lucide-react";
import { formatHms } from "../../shared/format";
import { extensionCopyFor } from "../../shared/i18n";
import { detectBrowserLocale } from "../../shared/locale";
import { Wordmark } from "../../ui/BladeMark";
import { SiteIcon } from "../../ui/SiteIcons";
import { ExscindToggle } from "../../ui/Toggle";

export type OnboardingLockMinutes = 15 | 25 | 45;

export const DEFAULT_ONBOARDING_SITES: Record<CopyLocale, readonly SiteId[]> = {
  "zh-CN": ["bilibili", "zhihu"],
  "en-US": ["youtube", "reddit"],
};

export const SITE_HOME_URL: Record<SiteId, string> = {
  bilibili: "https://www.bilibili.com/",
  youtube: "https://www.youtube.com/",
  zhihu: "https://www.zhihu.com/",
  x: "https://x.com/home",
  xiaohongshu: "https://www.xiaohongshu.com/explore",
  douyin: "https://www.douyin.com/",
  reddit: "https://www.reddit.com/",
  instagram: "https://www.instagram.com/",
  linkedin: "https://www.linkedin.com/feed/",
  tiktok: "https://www.tiktok.com/",
};

export interface OnboardingProps {
  incognito: boolean | null;
  locale?: CopyLocale;
  onLocaleChange?: (locale: CopyLocale) => void;
  onOpenIncognito: () => void;
  onStartLock?: (
    sites: SiteId[],
    minutes: OnboardingLockMinutes,
    tonight: boolean,
  ) => void | Promise<void>;
  onSkipLock?: (sites: SiteId[], tonight: boolean) => void | Promise<void>;
  onOpenSite?: (url: string) => void;
  onFinish?: (sites: SiteId[], tonight: boolean) => void;
}

export function OnboardingApp({
  incognito,
  locale: localeProp,
  onLocaleChange,
  onOpenIncognito,
  onStartLock,
  onSkipLock,
  onOpenSite,
  onFinish,
}: OnboardingProps) {
  const [localLocale, setLocalLocale] = useState<CopyLocale>(() => detectBrowserLocale());
  const locale = localeProp ?? localLocale;
  const ext = extensionCopyFor(locale);
  const t = ext.onboarding;
  const core = copyFor(locale);
  const [step, setStep] = useState(1);
  const [touchedSites, setTouchedSites] = useState(false);
  const [sites, setSites] = useState<SiteId[]>(() => [...DEFAULT_ONBOARDING_SITES[locale]]);
  const [lockMinutes, setLockMinutes] = useState<OnboardingLockMinutes>(15);
  const [tonight, setTonight] = useState(false);
  const [busy, setBusy] = useState(false);
  const [lockedActive, setLockedActive] = useState(false);
  const [lockUntilMs, setLockUntilMs] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = t.documentTitle;
  }, [locale, t.documentTitle]);

  useEffect(() => {
    if (!touchedSites && step === 1) {
      setSites([...DEFAULT_ONBOARDING_SITES[locale]]);
    }
  }, [locale, step, touchedSites]);

  useEffect(() => {
    if (!lockedActive || lockUntilMs === null) return;
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockedActive, lockUntilMs]);

  const selectedSites = t.sites.filter((item) => sites.includes(item.id));
  const remainingMs = lockUntilMs === null ? 0 : Math.max(0, lockUntilMs - nowMs);

  async function handleStartLock() {
    if (busy || sites.length === 0) return;
    setBusy(true);
    try {
      if (onStartLock) {
        await onStartLock(sites, lockMinutes, tonight);
      } else {
        onFinish?.(sites, tonight);
      }
      const startedAt = Date.now();
      setNowMs(startedAt);
      setLockUntilMs(startedAt + lockMinutes * 60_000);
      setLockedActive(true);
      setStep(3);
    } finally {
      setBusy(false);
    }
  }

  async function handleSkipLock() {
    if (busy || sites.length === 0) return;
    setBusy(true);
    try {
      if (onSkipLock) {
        await onSkipLock(sites, tonight);
      } else {
        onFinish?.(sites, tonight);
      }
      setLockedActive(false);
      setLockUntilMs(null);
      setStep(3);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="onboard">
      <div className="onboard-wrap">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <Wordmark locale={locale} />
          <button
            type="button"
            className="icon-btn"
            data-locale-control="true"
            translate="no"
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

        <p className="step-code mono" style={{ marginTop: 24 }}>
          {String(step).padStart(2, "0")} / 03
        </p>
        <div className="progress" aria-hidden="true">
          <span style={{ width: `${(step / 3) * 100}%` }} />
        </div>

        {step === 1 ? (
          <>
            <h1 className="section-title" style={{ marginTop: 24, fontSize: 22 }}>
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
                      setTouchedSites(true);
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
            <p className={sites.length === 0 ? "onboard-error" : "onboard-note"}>
              {sites.length === 0 ? t.pickAtLeastOne : t.selectionSummary(sites.length)}
            </p>
            <div className="nav-row">
              <span />
              <button
                type="button"
                className="btn-primary"
                style={{ width: "auto", padding: "0 18px" }}
                disabled={sites.length === 0}
                onClick={() => setStep(2)}
              >
                {t.nextStep}
              </button>
            </div>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <h1 className="section-title" style={{ marginTop: 24, fontSize: 22 }}>
              {t.lockHeading}
            </h1>
            <p className="subline" style={{ marginTop: 8 }}>{t.lockHint}</p>

            <div className="onboard-lock-box">
              <div className="onboard-lock-head">
                <span className="subline">{t.lockDurationLabel}</span>
              </div>
              <div className="durations" role="group" aria-label={t.lockDurationLabel}>
                {([15, 25, 45] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    className="duration"
                    aria-pressed={lockMinutes === value}
                    onClick={() => setLockMinutes(value)}
                  >
                    <span>{value}m</span>
                    {value === 15 ? <span className="duration-rec">{t.lockRecommendedTag}</span> : null}
                  </button>
                ))}
              </div>
              <div className="onboard-friction">
                {t.lockFrictionSteps.map((item) => (
                  <div key={item} className="onboard-friction-item">
                    <ShieldCheck className="icon-sm" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="onboard-tonight-row">
              <p style={{ margin: 0, fontSize: 13 }}>{t.tonightOption}</p>
              <ExscindToggle
                pressed={tonight}
                label={t.tonightOption}
                onChange={setTonight}
              />
            </div>

            <div className="onboard-actions">
              <button
                type="button"
                className="btn-primary"
                disabled={busy}
                onClick={() => void handleStartLock()}
              >
                <Lock className="icon-sm" />
                <span>{t.startLockCta(lockMinutes)}</span>
              </button>
              <button
                type="button"
                className="onboard-secondary-btn"
                disabled={busy}
                onClick={() => void handleSkipLock()}
              >
                {t.skipLockCta}
              </button>
            </div>

            <div className="nav-row">
              <button
                type="button"
                className="ghost"
                disabled={busy}
                onClick={() => setStep(1)}
              >
                {t.prevStep}
              </button>
              <span />
            </div>
          </>
        ) : null}

        {step === 3 ? (
          <>
            {lockedActive ? (
              <div className="onboard-lock-status" style={{ marginTop: 24 }}>
                <span className="status-dot" style={{ background: "var(--aegis-success)" }} aria-hidden="true" />
                <span className="mono">{t.doneLockedBadge(formatHms(remainingMs))}</span>
              </div>
            ) : null}
            <h1 className="section-title" style={{ marginTop: lockedActive ? 12 : 24, fontSize: 22 }}>
              {lockedActive ? t.doneLockedHeading : t.doneUnlockedHeading}
            </h1>
            <p className="subline" style={{ marginTop: 8 }}>{t.doneHint}</p>

            <div className="onboard-actions" style={{ marginTop: 20 }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => onFinish?.(sites, tonight)}
              >
                {t.closeStep}
              </button>
            </div>

            {selectedSites.length > 0 ? (
              <div className="onboard-preview-box">
                <p className="subline" style={{ margin: 0 }}>{t.previewSitesLabel}</p>
                <div className="onboard-preview-chips">
                  {selectedSites.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="btn-line onboard-preview-chip"
                      onClick={() => {
                        const targetUrl = SITE_HOME_URL[item.id];
                        if (onOpenSite) {
                          onOpenSite(targetUrl);
                        } else {
                          onFinish?.(sites, tonight);
                        }
                      }}
                    >
                      <SiteIcon site={item.id} className="icon-sm" />
                      <span>{t.openSiteCta(item.name)}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div className={incognito ? "incognito" : "incognito warn"}>
              <p className="subline" style={{ marginBottom: incognito ? 8 : 10 }}>
                {t.incognitoOptionalLabel}
              </p>
              {incognito ? (
                <span className="badge">{core.onboarding.incognitoClosed}</span>
              ) : (
                <button type="button" className="btn-line" onClick={onOpenIncognito}>
                  {core.onboarding.incognitoAllow}
                </button>
              )}
            </div>

            <div className="nav-row">
              {!lockedActive ? (
                <button
                  type="button"
                  className="ghost"
                  onClick={() => setStep(2)}
                >
                  {t.prevStep}
                </button>
              ) : (
                <span />
              )}
              <span />
            </div>
          </>
        ) : null}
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
