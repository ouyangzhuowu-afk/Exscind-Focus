import { useState } from "react";
import type { CopyLocale, SiteId } from "@aegis/core";
import { FREE_MAX_SITES, copyFor, isFocusLocked, isProTier } from "@aegis/core";
import { classifyUrl, presetSiteOrder } from "@aegis/rules";
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  CalendarClock,
  Lock,
  MessageSquarePlus,
  Moon,
  Settings,
  ShieldCheck,
  ShieldOff,
  SlidersHorizontal,
  Sparkles,
  Star,
  Sun,
  X,
} from "lucide-react";
import type { ExtRequest } from "../../shared/messages";
import type { PublicSnapshot } from "../../shared/model";
import { todayEntry } from "../../shared/model";
import { normalizePage } from "../../shared/feedback";
import { formatHms } from "../../shared/format";
import {
  pricingPageUrl,
  shouldShowReviewNudge,
  shouldShowTrialEndingBanner,
  storeReviewUrl,
} from "../../shared/growth";
import { extensionCopyFor, localeSiteOrder, siteName } from "../../shared/i18n";
import { resolveLocale } from "../../shared/locale";
import { isPublicBeta } from "../../shared/release";
import { SiteIcon } from "../../ui/SiteIcons";
import { resolveTheme } from "../../ui/theme";
import { ExscindToggle } from "../../ui/Toggle";
import { UpgradePromptCard } from "../../ui/UpgradePromptCard";
import { Wordmark } from "../../ui/BladeMark";

export function PauseValve({
  visible,
  locale = "zh-CN",
  onConfirm,
}: {
  visible: boolean;
  locale?: CopyLocale;
  onConfirm: (feedback: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState(false);
  const core = copyFor(locale);
  if (!visible) return null;
  return (
    <div>
      {!open ? (
        <button
          type="button"
          className="ghost"
          onClick={() => {
            setFeedback(false);
            setOpen(true);
          }}
        >
          {core.pause.pausePage}
        </button>
      ) : (
        <div className="confirm-bar">
          <label>
            <input
              type="checkbox"
              checked={feedback}
              onChange={(event) => setFeedback(event.target.checked)}
            />
            {core.pause.anonymousFeedback}
          </label>
          <button
            type="button"
            className="btn-line"
            onClick={() => {
              onConfirm(feedback);
              setOpen(false);
              setFeedback(false);
            }}
          >
            {core.pause.confirm}
          </button>
        </div>
      )}
    </div>
  );
}

function toggleSite(sites: readonly SiteId[], site: SiteId): SiteId[] {
  if (sites.includes(site)) return sites.filter((item) => item !== site);
  return [...sites, site];
}

interface PopupViewProps {
  snapshot: PublicSnapshot;
  tabUrl: string;
  tabId: number;
  nowMs: number;
  error: string;
  dispatch: (command: ExtRequest) => void;
  onLedger: () => void;
  onSettings: () => void;
  onSites?: () => void;
  onSchedule?: () => void;
  onLicense?: () => void;
  onFeedback?: () => void;
  onOpenUrl?: (url: string) => void;
  onUnlock: () => void;
}

function popupRouteLabel(route: string, locale: CopyLocale): string {
  const kind = route.includes(".") ? route.slice(route.indexOf(".") + 1) : route;
  const zh: Record<string, string> = {
    home: "首页",
    explore: "发现页",
    dynamic: "动态页",
    section: "频道页",
    video: "视频页",
    watch: "观看页",
    shorts: "短视频",
    question: "问答页",
    status: "动态详情",
    note: "笔记页",
    post: "帖子页",
    reels: "Reels",
    jobs: "职位页",
    search: "搜索页",
  };
  const en: Record<string, string> = {
    home: "Home",
    explore: "Explore",
    dynamic: "Following",
    section: "Channel",
    video: "Video",
    watch: "Watch",
    shorts: "Shorts",
    question: "Question",
    status: "Post",
    note: "Post",
    post: "Post",
    reels: "Reels",
    jobs: "Jobs",
    search: "Search",
  };
  const table = locale === "zh-CN" ? zh : en;
  return table[kind] ?? (locale === "zh-CN" ? "当前页面" : "Current page");
}

export function PopupView({
  snapshot,
  tabUrl,
  tabId,
  nowMs,
  error,
  dispatch,
  onLedger,
  onSettings,
  onSites,
  onSchedule,
  onLicense,
  onFeedback,
  onOpenUrl,
  onUnlock,
}: PopupViewProps) {
  const [minutes, setMinutes] = useState<25 | 45 | 60>(25);
  const [goal, setGoal] = useState("");
  const [intentMode, setIntentMode] = useState<"gentle" | "strict">("gentle");
  const [showExclude, setShowExclude] = useState(false);
  const [exclude, setExclude] = useState("");
  const [upgradeReason, setUpgradeReason] = useState<"third_site" | "schedule" | null>(null);
  const locale = resolveLocale(snapshot.settings.locale);
  const t = extensionCopyFor(locale);
  const core = copyFor(locale);
  const classified = classifyUrl(tabUrl);
  const orderedSites = localeSiteOrder(locale);
  const primarySites = orderedSites.slice(0, 6);
  const secondarySites = orderedSites.slice(6);
  const [showMoreSites, setShowMoreSites] = useState(
    () => classified !== null && !primarySites.includes(classified.site),
  );
  const visibleSites = showMoreSites ? orderedSites : primarySites;
  const locked = isFocusLocked(snapshot.focus.lock, nowMs);
  const pro = isPublicBeta() || isProTier(snapshot.effectiveTier);
  const activeSites = pro ? snapshot.settings.enabledSites : snapshot.effectiveSites;
  const siteOn = classified !== null && activeSites.includes(classified.site);
  const page = normalizePage(tabUrl);
  const paused = page
    ? snapshot.pauses.some(
        (pause) => pause.host === page.host && pause.path === page.path && pause.untilMs > nowMs,
      )
    : false;
  const active = snapshot.settings.purificationEnabled && siteOn && !paused;
  const label = classified ? siteName(classified.site, locale) : "";
  const resolvedTheme = resolveTheme(snapshot.settings.themeMode, nowMs, snapshot.focus.timeZone);
  const inTrial = !isPublicBeta() && snapshot.trialActive && snapshot.license.tier === "free";
  const planLabel = isPublicBeta()
    ? t.popup.planBeta
    : inTrial
      ? t.popup.trialBadge(snapshot.trialDaysRemaining)
      : pro
        ? snapshot.license.planCode
          ? t.options.licensePlanName(snapshot.license.planCode)
          : snapshot.effectiveTier === "pro_ai"
            ? "Pro AI"
            : t.popup.planPro
        : t.popup.planFree;
  const planBadgeClass = inTrial
    ? "capsule plan-badge is-trial"
    : pro
      ? "capsule plan-badge is-pro"
      : "capsule plan-badge";
  const today = todayEntry(snapshot.ledger, snapshot.today);
  const remain =
    snapshot.focus.lock.lockUntilMs === null
      ? 0
      : Math.max(0, snapshot.focus.lock.lockUntilMs - nowMs);
  const intentTimed = snapshot.intentActive && snapshot.intentEndsAtMs !== null;
  const intentRemainMs =
    intentTimed && snapshot.intentEndsAtMs !== null
      ? Math.max(0, snapshot.intentEndsAtMs - nowMs)
      : 0;
  const intentRemainMinutes = intentRemainMs > 0 ? Math.max(1, Math.ceil(intentRemainMs / 60_000)) : 0;
  const intentElapsedMs =
    snapshot.intentActive && !intentTimed
      ? Math.max(0, nowMs - (snapshot.intentStartedAtMs ?? nowMs))
      : 0;
  const showTrialBanner =
    upgradeReason === null &&
    shouldShowTrialEndingBanner({
      publicBeta: isPublicBeta(),
      licenseTier: snapshot.license.tier,
      trialActive: snapshot.trialActive,
      trialDaysRemaining: snapshot.trialDaysRemaining,
      dismissed: snapshot.trialReminderDismissed,
    });
  const showReviewNudge = shouldShowReviewNudge({
    locked,
    reviewPromptStatus: snapshot.reviewPromptStatus,
    completedFocusLocks: snapshot.completedFocusLocks,
    activeDaysCount: snapshot.activeDaysCount,
    streakDays: snapshot.ledger.streakDays,
    suppressForHigherPriority: showTrialBanner || upgradeReason !== null,
  });
  const openExternal = (url: string) => {
    if (onOpenUrl) {
      onOpenUrl(url);
      return;
    }
    window.open?.(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="popup">
      <header className="topbar">
        <Wordmark locale={locale} />
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <button
            type="button"
            className={planBadgeClass}
            aria-label={t.popup.planBadgeAria}
            onClick={onSettings}
          >
            {planLabel}
          </button>
          <button
            type="button"
            className="icon-btn"
            data-locale-control="true"
            translate="no"
            style={{ width: "auto", minWidth: 26, height: 26, padding: "0 7px", borderRadius: 999, fontSize: 11, fontWeight: 600 }}
            aria-label={t.common.switchToLocaleLabel}
            onClick={() =>
              dispatch({
                type: "set-locale",
                locale: locale === "zh-CN" ? "en-US" : "zh-CN",
              })
            }
          >
            {t.common.switchButtonText}
          </button>
          <button
            type="button"
            className="icon-btn"
            style={{ width: 26, height: 26, borderRadius: 999 }}
            aria-label={resolvedTheme === "light" ? t.popup.themeToDark : t.popup.themeToLight}
            onClick={() =>
              dispatch({
                type: "set-theme",
                themeMode: resolvedTheme === "light" ? "dark" : "light",
              })
            }
          >
            {resolvedTheme === "light" ? (
              <Moon className="icon-sm" />
            ) : (
              <Sun className="icon-sm" />
            )}
          </button>
        </div>
      </header>
      {error ? (
        <p className="error-bar alert" role="alert">
          <AlertCircle className="icon-sm" />
          <span>{error}</span>
        </p>
      ) : null}
      {showTrialBanner ? (
        <div className="trial-nudge" role="region" aria-label={t.popup.trialNudgeTitle(snapshot.trialDaysRemaining)}>
          <div className="trial-nudge-head">
            <span className="trial-nudge-title">{t.popup.trialNudgeTitle(snapshot.trialDaysRemaining)}</span>
            <button
              type="button"
              className="upgrade-card-close"
              aria-label={t.popup.trialNudgeDismissAria}
              onClick={() => dispatch({ type: "dismiss-trial-reminder" })}
            >
              <X className="icon-sm" />
            </button>
          </div>
          <p className="trial-nudge-body">{t.popup.trialNudgeBody(snapshot.weekElementsHidden)}</p>
          <div className="trial-nudge-actions">
            <a
              className="upgrade-card-cta"
              href={pricingPageUrl(locale)}
              target="_blank"
              rel="noreferrer"
            >
              {t.popup.trialNudgeCta}
            </a>
            <button
              type="button"
              className="upgrade-card-secondary"
              onClick={onLicense ?? onSettings}
            >
              {t.popup.trialNudgeKey}
            </button>
          </div>
        </div>
      ) : null}
      <div className="stack">
        <section className="card">
          <div className="card-row">
            <div>
              <span className="card-kicker">
                {active ? <ShieldCheck className="icon-sm" /> : <ShieldOff className="icon-sm" />}
                <span>
                  {classified
                    ? `${label} · ${popupRouteLabel(classified.route, locale)}${paused ? ` · ${t.popup.pausedTag}` : ""}`
                    : t.popup.statusReady}
                </span>
              </span>
              <h2>{t.popup.purifyHeading}</h2>
              <p className="subline mono">{t.popup.purifySubline(today.elementsHidden)}</p>
            </div>
            <ExscindToggle
              pressed={snapshot.settings.purificationEnabled}
              label={t.popup.purifyHeading}
              disabled={locked && snapshot.settings.purificationEnabled}
              title={locked && snapshot.settings.purificationEnabled ? t.popup.lockedControlHint : undefined}
              onChange={(enabled) => dispatch({ type: "set-purification", enabled })}
            />
          </div>
          <div className="site-matrix">
            <div className="site-matrix-head">
              <span className="site-matrix-label">
                {pro
                  ? t.popup.platformMatrixLabel(activeSites.length, presetSiteOrder.length)
                  : t.popup.freeMatrixLabel(activeSites.length, FREE_MAX_SITES)}
              </span>
              <button
                type="button"
                className="link-subtle"
                onClick={onSites ?? onSettings}
              >
                <SlidersHorizontal className="icon-sm" />
                <span>{t.popup.customizeScenes}</span>
              </button>
            </div>
            <div className="site-pills" role="group" aria-label={t.popup.platformGroupAria}>
              {visibleSites.map((site) => {
                const enabled = activeSites.includes(site);
                const labelText = siteName(site, locale);
                return (
                  <button
                    key={site}
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    aria-label={labelText}
                    data-site={site}
                    data-current={classified?.site === site ? "true" : undefined}
                    className="site-pill"
                    disabled={locked && enabled}
                    title={locked && enabled ? t.popup.lockedControlHint : undefined}
                    onClick={() => {
                      if (!pro && !enabled && activeSites.length >= FREE_MAX_SITES) {
                        setUpgradeReason("third_site");
                        return;
                      }
                      if (upgradeReason === "third_site") setUpgradeReason(null);
                      dispatch({
                        type: "save-sites",
                        sites: toggleSite(activeSites, site),
                      });
                    }}
                  >
                    <SiteIcon site={site} className="icon-sm" />
                    <span>{labelText}</span>
                  </button>
                );
              })}
            </div>
            {secondarySites.length > 0 ? (
              <button
                type="button"
                className="site-more-toggle"
                aria-expanded={showMoreSites}
                onClick={() => setShowMoreSites((prev) => !prev)}
              >
                {showMoreSites
                  ? t.popup.fewerPlatforms
                  : t.popup.morePlatforms(secondarySites.length)}
              </button>
            ) : null}
          </div>
          {upgradeReason === "third_site" && !pro ? (
            <UpgradePromptCard
              reason="third_site"
              locale={locale}
              compact
              onOpenLicense={onLicense ?? onSettings}
              onDismiss={() => setUpgradeReason(null)}
            />
          ) : null}
        </section>
        <section className={locked ? "card locked" : "card"}>
          <div className="card-head">
            <div className="card-title-group">
              <span className="card-kicker">
                <Lock className="icon-sm" />
                <span>{t.popup.lockKicker}</span>
              </span>
              <h2>{t.popup.lockHeading}</h2>
              {!locked ? <p className="subline">{t.popup.lockDesc}</p> : null}
            </div>
          </div>
          {locked ? (
            <div className="card-row" style={{ marginTop: 12 }}>
              <div>
                <p className="countdown mono">{formatHms(remain)}</p>
                <p className="subline">{core.unlock.guardActive}</p>
              </div>
              <button type="button" className="linkish" onClick={onUnlock}>
                {core.unlock.temporaryUnlock}
              </button>
            </div>
          ) : (
            <>
              <div className="durations" role="group" aria-label={t.popup.durationAria}>
                {([25, 45, 60] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    className="duration"
                    aria-pressed={minutes === value}
                    onClick={() => setMinutes(value)}
                  >
                    {value}m
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="btn-primary"
                onClick={() => dispatch({ type: "start-lock", minutes })}
              >
                <Lock className="icon-sm" />
                <span>{t.popup.startLock}</span>
              </button>
              <div className="lock-schedule-row">
                <button
                  type="button"
                  className="link-subtle"
                  onClick={() => {
                    if (pro) {
                      (onSchedule ?? onSettings)();
                      return;
                    }
                    setUpgradeReason((prev) => (prev === "schedule" ? null : "schedule"));
                  }}
                >
                  <CalendarClock className="icon-sm" />
                  <span>{pro ? t.popup.scheduleTriggerPro : t.popup.scheduleTriggerFree}</span>
                </button>
              </div>
              {upgradeReason === "schedule" && !pro ? (
                <UpgradePromptCard
                  reason="schedule"
                  locale={locale}
                  compact
                  onOpenLicense={onLicense ?? onSettings}
                  onDismiss={() => setUpgradeReason(null)}
                />
              ) : null}
            </>
          )}
        </section>
        <section className="card">
          {snapshot.intentActive ? (
            <div className="intent-active">
              <div className="intent-head-row">
                <span className="card-kicker">
                  <Sparkles className="icon-sm" />
                  <span>{t.popup.intentKicker}</span>
                </span>
                {snapshot.intentMode === "strict" ? (
                  <span className="intent-strict-badge">{t.popup.intentStrictBadge}</span>
                ) : null}
              </div>
              <h2>{t.popup.intentHeading}</h2>
              <p className="intent-goal">{snapshot.intentGoal}</p>
              {snapshot.intentExclude ? (
                <p className="hint">{t.popup.intentExcludeSummary(snapshot.intentExclude)}</p>
              ) : null}
              {intentTimed ? (
                <p className="countdown mono">{t.popup.intentMinutes(intentRemainMinutes)}</p>
              ) : (
                <>
                  <p className="countdown mono">{formatHms(intentElapsedMs)}</p>
                  <p className="subline">{t.popup.intentOngoingHint}</p>
                </>
              )}
              <button
                type="button"
                className="btn-line"
                disabled={locked && snapshot.intentMode === "strict"}
                title={locked && snapshot.intentMode === "strict" ? t.popup.intentLockedEndHint : undefined}
                onClick={() =>
                  dispatch({
                    type: "intent-action",
                    action: "end",
                    host: page?.host ?? "",
                  })
                }
              >
                {t.popup.intentEnd}
              </button>
            </div>
          ) : (
            <div>
              <span className="card-kicker">
                <Sparkles className="icon-sm" />
                <span>{t.popup.intentKicker}</span>
              </span>
              <h2>{t.popup.intentHeading}</h2>
              <p className="subline" style={{ marginBottom: 8 }}>{t.popup.intentDesc}</p>
              <form
                className="intent-row"
                onSubmit={(event) => {
                  event.preventDefault();
                  const trimmedExclude = exclude.trim();
                  dispatch({
                    type: "start-intent",
                    goal,
                    mode: intentMode,
                    ...(trimmedExclude ? { exclude: trimmedExclude } : {}),
                  });
                }}
              >
                <input
                  className="field"
                  value={goal}
                  placeholder={core.intent.goalPlaceholder}
                  onChange={(event) => setGoal(event.target.value)}
                  aria-label={core.intent.goalPlaceholder}
                />
                <button type="submit" className="icon-btn" aria-label={t.popup.intentStartAria}>
                  <ArrowRight className="icon-sm" />
                </button>
              </form>
              <div className="intent-controls">
                <div className="mode-pills" role="group" aria-label={t.popup.intentModeAria}>
                  <button
                    type="button"
                    className="mode-pill"
                    aria-pressed={intentMode === "gentle"}
                    onClick={() => setIntentMode("gentle")}
                  >
                    {t.popup.intentModeGentle}
                  </button>
                  <button
                    type="button"
                    className="mode-pill"
                    aria-pressed={intentMode === "strict"}
                    onClick={() => setIntentMode("strict")}
                  >
                    {t.popup.intentModeStrict}
                  </button>
                </div>
                <button
                  type="button"
                  className="ghost-sm"
                  aria-expanded={showExclude}
                  onClick={() => setShowExclude((prev) => !prev)}
                >
                  {t.popup.intentExcludeToggle}
                </button>
              </div>
              {showExclude ? (
                <input
                  className="field intent-exclude-input"
                  value={exclude}
                  placeholder={t.popup.intentExcludePlaceholder}
                  onChange={(event) => setExclude(event.target.value)}
                  aria-label={t.popup.intentExcludePlaceholder}
                />
              ) : null}
              {intentMode === "strict" && !snapshot.settings.allSitesOptIn ? (
                <button
                  type="button"
                  className="intent-all-sites"
                  onClick={() => {
                    const permissionsApi =
                      typeof chrome !== "undefined" ? chrome.permissions : undefined;
                    if (!permissionsApi?.request) {
                      onSettings();
                      return;
                    }
                    permissionsApi.request(
                      { origins: ["http://*/*", "https://*/*"] },
                      (granted) => {
                        if (granted) dispatch({ type: "set-all-sites", enabled: true });
                      },
                    );
                  }}
                >
                  {t.popup.intentAllSitesBtn}
                </button>
              ) : null}
              {snapshot.settings.byokEnabled ? (
                <p className="hint" style={{ marginTop: 6 }}>{t.popup.intentAiReadyHint}</p>
              ) : null}
            </div>
          )}
          {snapshot.freeIntentRemaining >= 0 ? (
            <p className="hint">{core.intent.freeQuota(snapshot.freeIntentRemaining)}</p>
          ) : null}
        </section>
      </div>
      {showReviewNudge ? (
        <div className="review-nudge" role="region" aria-label={t.popup.reviewNudgeCta}>
          <span className="review-nudge-copy">
            <Star className="icon-sm" />
            <span>{t.popup.reviewNudgeText}</span>
          </span>
          <span className="review-nudge-actions">
            <button
              type="button"
              className="review-nudge-link"
              onClick={() => {
                dispatch({ type: "set-review-prompt", status: "rated" });
                openExternal(storeReviewUrl());
              }}
            >
              {t.popup.reviewNudgeCta}
            </button>
            <button
              type="button"
              className="upgrade-card-close"
              aria-label={t.popup.reviewNudgeDismissAria}
              onClick={() => dispatch({ type: "set-review-prompt", status: "dismissed" })}
            >
              <X className="icon-sm" />
            </button>
          </span>
        </div>
      ) : null}
      <footer className="footer">
        <PauseValve
          visible={!locked && active}
          locale={locale}
          onConfirm={(feedback) => {
            dispatch({
              type: "pause-page",
              feedback,
              url: tabUrl,
              tabId,
            });
          }}
        />
        <span className="icon-pair">
          <button
            type="button"
            className="icon-btn"
            aria-label={t.popup.footerFeedbackAria}
            title={t.popup.footerFeedbackAria}
            onClick={onFeedback ?? onSettings}
          >
            <MessageSquarePlus className="icon-sm" />
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label={t.popup.footerLedgerAria}
            title={t.popup.footerLedgerAria}
            onClick={onLedger}
          >
            <BarChart3 className="icon-sm" />
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label={t.popup.footerSettingsAria}
            title={t.popup.footerSettingsAria}
            onClick={onSettings}
          >
            <Settings className="icon-sm" />
          </button>
        </span>
      </footer>
    </div>
  );
}