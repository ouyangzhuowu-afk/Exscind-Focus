import { useEffect, useMemo, useState } from "react";
import type {
  CopyLocale,
  FocusSchedule,
  LicenseRegion,
  RuleCategory,
  SiteId,
  Weekday,
} from "@aegis/core";
import {
  FREE_MAX_SITES,
  RULE_CATEGORIES,
  copyFor,
  isFocusLocked,
  isProTier,
  shiftLedgerDate,
} from "@aegis/core";
import { presetSiteOrder } from "@aegis/rules";
import {
  BarChart3,
  BookOpen,
  CalendarClock,
  Globe,
  KeyRound,
  MessageSquarePlus,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
} from "lucide-react";
import { OLLAMA_DEFAULT_ENDPOINT } from "../../background/byok";
import { officialSiteUrl, REPORT_FEEDBACK_URL, webBaseUrl } from "../../shared/endpoints";
import { isPublicBeta, PUBLIC_BETA_LABEL_EN, PUBLIC_BETA_LABEL_ZH } from "../../shared/release";
import { deviceDisplayLabel, extensionCopyFor, localeSiteOrder, type ExtensionCopy } from "../../shared/i18n";
import { resolveLocale, type LocalePreference } from "../../shared/locale";
import type { ExtRequest } from "../../shared/messages";
import type { ByokProvider, PublicSnapshot } from "../../shared/model";
import { SiteIcon } from "../../ui/SiteIcons";
import { Wordmark } from "../../ui/BladeMark";
import { resolveTheme } from "../../ui/theme";
import { ExscindToggle } from "../../ui/Toggle";
import { UpgradePromptCard } from "../../ui/UpgradePromptCard";
import { scheduleWeekdayLabel } from "./scheduleLabels";

type OptionsCopy = ExtensionCopy["options"];

const NAV_IDS = [
  "sites",
  "ledger",
  "schedule",
  "intent",
  "license",
  "privacy",
  "feedback",
  "guide",
] as const;

type SectionId = (typeof NAV_IDS)[number];

const NAV_ICON: Record<SectionId, typeof Globe> = {
  sites: Globe,
  ledger: BarChart3,
  schedule: CalendarClock,
  intent: Sparkles,
  license: KeyRound,
  privacy: ShieldCheck,
  feedback: MessageSquarePlus,
  guide: BookOpen,
};

function localPro(effectiveTier: PublicSnapshot["effectiveTier"]): boolean {
  return isPublicBeta() || isProTier(effectiveTier);
}

function barDateLabel(date: string, today: string, t: OptionsCopy): string {
  if (date === today) return t.ledgerBarToday;
  const parts = date.split("-");
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  const label = t.ledgerBarWeekdays[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  return label ?? date;
}

function download(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export type OptionsDispatch = (
  command: ExtRequest,
) => Promise<{ exportText: string; error: string }>;

interface OptionsProps {
  snapshot: PublicSnapshot;
  error: string;
  dispatch: OptionsDispatch;
}

export function OptionsApp({ snapshot, error, dispatch }: OptionsProps) {
  const initial = (location.hash.replace("#", "") || "sites") as SectionId;
  const [section, setSection] = useState<SectionId>(
    NAV_IDS.includes(initial) ? initial : "sites",
  );
  const locale = resolveLocale(snapshot.settings.locale);
  const ext = extensionCopyFor(locale);
  const t = ext.options;
  const core = copyFor(locale);
  const pro = localPro(snapshot.effectiveTier);
  const locked = isFocusLocked(snapshot.focus.lock, snapshot.nowMs);
  const navGroups: ReadonlyArray<{ label: string; ids: readonly SectionId[] }> = [
    { label: t.navGroups.control, ids: ["sites", "schedule", "intent"] },
    { label: t.navGroups.insights, ids: ["ledger", "license"] },
    { label: t.navGroups.system, ids: ["privacy", "feedback", "guide"] },
  ];
  const tierStatusText = !isPublicBeta() && snapshot.trialActive && snapshot.license.tier === "free"
    ? t.statusTrial(snapshot.trialDaysRemaining)
    : pro
      ? t.statusPro
      : t.statusFree;
  const resolvedTheme = resolveTheme(snapshot.settings.themeMode, snapshot.nowMs, snapshot.focus.timeZone);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = t.documentTitle;
  }, [locale, t.documentTitle]);

  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
    try {
      globalThis.localStorage?.setItem("aegis.theme", snapshot.settings.themeMode);
    } catch {
      // Ignore storage access errors in restricted test environments.
    }
  }, [resolvedTheme, snapshot.settings.themeMode]);

  function open(next: SectionId) {
    setSection(next);
    history.replaceState(null, "", `#${next}`);
  }

  return (
    <div className="options-shell">
      <nav className="options-nav" aria-label={t.navAria}>
        <div>
          <div className="options-brand-row">
            <Wordmark locale={locale} />
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <button
                type="button"
                className="icon-btn"
                data-locale-control="true"
                translate="no"
                style={{ width: "auto", minWidth: 28, height: 28, padding: "0 8px", borderRadius: 999, fontSize: 11, fontWeight: 600 }}
                aria-label={ext.common.switchToLocaleLabel}
                onClick={() =>
                  void dispatch({
                    type: "set-locale",
                    locale: locale === "zh-CN" ? "en-US" : "zh-CN",
                  })
                }
              >
                {ext.common.switchButtonText}
              </button>
              <button
                type="button"
                className="icon-btn"
                style={{ width: 28, height: 28, borderRadius: 999 }}
                aria-label={resolvedTheme === "light" ? ext.popup.themeToDark : ext.popup.themeToLight}
                onClick={() =>
                  void dispatch({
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
          </div>
          <div className="options-nav-groups">
            {navGroups.map((group) => (
              <div key={group.label} className="nav-group">
                <span className="nav-group-label">{group.label}</span>
                {group.ids.map((id) => {
                  const Icon = NAV_ICON[id];
                  return (
                    <button
                      key={id}
                      type="button"
                      className="nav-item"
                      aria-current={section === id ? "page" : undefined}
                      onClick={() => open(id)}
                    >
                      <Icon className="icon" />
                      <span>{t.nav[id]}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="options-side-status">
          <div className="side-status-row">
            <span
              className="status-dot"
              style={{ background: pro || snapshot.trialActive ? "var(--aegis-success)" : "var(--aegis-text-secondary)" }}
              aria-hidden="true"
            />
            <span>{tierStatusText}</span>
          </div>
          {locked ? (
            <div className="side-status-row is-locked">
              <span
                className="status-dot"
                style={{ background: "var(--aegis-ochre)" }}
                aria-hidden="true"
              />
              <span>{t.statusLocked}</span>
            </div>
          ) : null}
        </div>
      </nav>
      <main className="options-main">
        {error ? <p className="alert">{error}</p> : null}
        {section === "sites" ? (
          <SitesPanel snapshot={snapshot} dispatch={dispatch} locale={locale} t={t} onUpgrade={() => open("license")} />
        ) : null}
        {section === "ledger" ? (
          <LedgerPanel snapshot={snapshot} dispatch={dispatch} t={t} core={core} onUpgrade={() => open("license")} />
        ) : null}
        {section === "schedule" ? (
          <SchedulePanel snapshot={snapshot} dispatch={dispatch} locale={locale} t={t} onUpgrade={() => open("license")} />
        ) : null}
        {section === "intent" ? <IntentPanel snapshot={snapshot} dispatch={dispatch} t={t} /> : null}
        {section === "license" ? (
          <LicensePanel snapshot={snapshot} dispatch={dispatch} locale={locale} t={t} />
        ) : null}
        {section === "privacy" ? <PrivacyPanel snapshot={snapshot} dispatch={dispatch} t={t} /> : null}
        {section === "feedback" ? <FeedbackPanel t={t} /> : null}
        {section === "guide" ? <GuidePanel onOpen={open} t={t} /> : null}
      </main>
    </div>
  );
}

function SitesPanel({
  snapshot,
  dispatch,
  locale,
  t,
  onUpgrade,
}: {
  snapshot: PublicSnapshot;
  dispatch: OptionsProps["dispatch"];
  locale: CopyLocale;
  t: OptionsCopy;
  onUpgrade: () => void;
}) {
  const orderedSites = localeSiteOrder(locale);
  const [activeSite, setActiveSite] = useState<SiteId>(() => orderedSites[0] ?? "bilibili");
  const [upgradeReason, setUpgradeReason] = useState<"third_site" | "scenes" | null>(null);
  const pro = localPro(snapshot.effectiveTier);
  const locked = isFocusLocked(snapshot.focus.lock, snapshot.nowMs);
  const activeSites = pro ? snapshot.settings.enabledSites : snapshot.effectiveSites;
  const siteEnabled = activeSites.includes(activeSite);
  const rawCategories = snapshot.settings.siteCategories?.[activeSite] ?? RULE_CATEGORIES;
  const categories = pro ? rawCategories : rawCategories.filter((c) => c === "home");
  const meta = t.siteLabels[activeSite];

  function toggleSiteMaster(enabled: boolean) {
    if (!pro && enabled && !activeSites.includes(activeSite) && activeSites.length >= FREE_MAX_SITES) {
      setUpgradeReason("third_site");
      return;
    }
    if (upgradeReason === "third_site") setUpgradeReason(null);
    const next = enabled
      ? Array.from(new Set([...activeSites, activeSite]))
      : activeSites.filter((item) => item !== activeSite);
    void dispatch({ type: "save-sites", sites: next });
  }

  function toggleCategory(category: RuleCategory) {
    if (!pro && category !== "home") {
      setUpgradeReason("scenes");
      return;
    }
    const has = categories.includes(category);
    const next = has
      ? categories.filter((item) => item !== category)
      : RULE_CATEGORIES.filter((item) => item === category || categories.includes(item));
    void dispatch({
      type: "save-site-categories",
      site: activeSite,
      categories: next,
    });
  }

  return (
    <section aria-label={t.sitesSectionAria}>
      <div className="panel-header">
        <h1 className="panel-title">{t.sitesTitle}</h1>
        <p className="panel-desc">{t.sitesDesc}</p>
        {!pro ? <p className="ochre" style={{ marginTop: 8 }}>{t.sitesFreeNote(FREE_MAX_SITES)}</p> : null}
        {locked ? (
          <p className="alert" role="status" style={{ marginTop: 10 }}>
            {t.sitesLockedNote}
          </p>
        ) : null}
      </div>

      <div className="site-tabs" role="tablist" aria-label={t.sitesTabsAria}>
        {orderedSites.map((site) => {
          const on = activeSites.includes(site);
          return (
            <button
              key={site}
              type="button"
              role="tab"
              aria-selected={activeSite === site}
              data-site={site}
              className="site-tab"
              onClick={() => setActiveSite(site)}
            >
              <SiteIcon site={site} className="icon-sm" />
              <span
                className="status-dot"
                style={{
                  background: on ? "var(--aegis-success)" : "var(--aegis-border-strong)",
                }}
                aria-hidden="true"
              />
              <span>{t.siteLabels[site].name}</span>
            </button>
          );
        })}
      </div>

      <div className="site-panel-frame">
        <div className="site-master-bar">
          <div className="card-title-group">
            <span className="card-kicker mono">{meta.domain}</span>
            <h2 className="card-title">{t.siteMasterTitle(meta.name)}</h2>
            <p className="muted">{t.siteMasterDesc(meta.name)}</p>
          </div>
          <ExscindToggle
            pressed={siteEnabled}
            label={t.siteMasterAria(meta.name)}
            disabled={locked && siteEnabled}
            onChange={toggleSiteMaster}
          />
        </div>

        {upgradeReason !== null && !pro ? (
          <UpgradePromptCard
            reason={upgradeReason}
            locale={locale}
            onOpenLicense={onUpgrade}
            onDismiss={() => setUpgradeReason(null)}
          />
        ) : null}

        <div className="scene-grid">
          {RULE_CATEGORIES.map((category) => {
            const on = categories.includes(category);
            const info = t.scenes[category];
            return (
              <div
                key={category}
                className={on && siteEnabled ? "scene-card is-on" : "scene-card"}
              >
                <div className="scene-meta">
                  <span className="scene-name">
                    {info.title}
                    {!pro && category !== "home" ? (
                      <span className="badge" style={{ marginLeft: 8 }}>Pro</span>
                    ) : null}
                  </span>
                  <span className="scene-desc">{info.desc}</span>
                  <div className="scene-io">
                    <span className="scene-io-hide">
                      <span className="scene-io-dot" aria-hidden="true" />
                      <span>{info.hides}</span>
                    </span>
                    <span className="scene-io-keep">
                      <span className="scene-io-dot" aria-hidden="true" />
                      <span>{info.keeps}</span>
                    </span>
                  </div>
                </div>
                <ExscindToggle
                  pressed={on}
                  label={`${meta.name}${info.title}`}
                  disabled={locked && on}
                  onChange={() => toggleCategory(category)}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function LedgerPanel({
  snapshot,
  dispatch,
  t,
  core,
  onUpgrade,
}: {
  snapshot: PublicSnapshot;
  dispatch: OptionsProps["dispatch"];
  t: OptionsCopy;
  core: ReturnType<typeof copyFor>;
  onUpgrade: () => void;
}) {
  const days = useMemo(() => {
    const axis = Array.from({ length: 7 }, (_, index) => shiftLedgerDate(snapshot.today, index - 6));
    return axis.map((date) => snapshot.ledger.days.find((day) => day.date === date) ?? {
      date,
      purifiedVisits: 0,
      elementsHidden: 0,
      focusMinutes: 0,
      impulseResistedCount: 0,
      tempReleases: 0,
    });
  }, [snapshot]);
  const max = Math.max(1, ...days.map((day) => day.focusMinutes));
  const avgMinutes = Math.round(snapshot.totals.focusMinutes / 7);
  const totalHidden = days.reduce((sum, day) => sum + day.elementsHidden, 0);
  const pro = localPro(snapshot.effectiveTier);
  const [reportCopied, setReportCopied] = useState(false);
  const base = webBaseUrl() || "https://exscind.app";

  const copyWeeklyReport = () => {
    const summary = t.ledgerShareText(
      snapshot.totals.focusMinutes,
      snapshot.totals.impulseResistedCount,
      snapshot.ledger.streakDays,
      base,
    );
    void navigator.clipboard?.writeText(summary).then(() => {
      setReportCopied(true);
      window.setTimeout(() => setReportCopied(false), 2000);
    });
  };
  return (
    <section aria-label={core.ledger.title}>
      <div className="panel-header">
        <h1 className="panel-title">{core.ledger.title}</h1>
        <p className="panel-desc">{t.ledgerDesc}</p>
      </div>

      <div className="metrics">
        <div className="metric">
          <span className="metric-label">{t.ledgerFocus7d}</span>
          <strong className="metric-value mono">
            {snapshot.totals.focusMinutes}
            <span className="metric-unit">{t.ledgerMinuteUnit}</span>
          </strong>
        </div>
        <div className="metric">
          <span className="metric-label">{t.ledgerResisted}</span>
          <strong className="metric-value mono">
            {snapshot.totals.impulseResistedCount}
            {t.ledgerCountUnit ? <span className="metric-unit">{t.ledgerCountUnit}</span> : null}
          </strong>
        </div>
        <div className="metric">
          <span className="metric-label">{t.ledgerStreak}</span>
          <div className="metric-row">
            <strong className="metric-value mono">
              {snapshot.ledger.streakDays}
              <span className="metric-unit">{t.ledgerDayUnit}</span>
            </strong>
            <em className="tag">{t.ledgerStreakExempt(snapshot.ledger.monthlyStreakExemptUsed)}</em>
          </div>
        </div>
      </div>

      <div className="week-card">
        <div className="week-head">
          <span className="week-title">{t.ledgerWeekTitle}</span>
          <span className="week-meta mono">{t.ledgerWeekMeta(avgMinutes, totalHidden)}</span>
        </div>
        <div className="bars" aria-label={t.ledgerBarsAria}>
          {days.map((day) => {
            const isToday = day.date === snapshot.today;
            return (
              <div key={day.date} className="bar-col" data-today={isToday ? "true" : undefined}>
                <span className="bar-val mono">
                  {day.focusMinutes > 0 ? `${day.focusMinutes}m` : ""}
                </span>
                <div className="bar-plot">
                  <div
                    className="bar"
                    title={t.ledgerBarTitle(day.date, day.focusMinutes, day.impulseResistedCount)}
                    style={{ height: `${Math.max(4, Math.round((day.focusMinutes / max) * 86))}px` }}
                  />
                </div>
                <span className="bar-label">{barDateLabel(day.date, snapshot.today, t)}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="wire">
        <div className="row-line">
          <span>{t.ledgerWeeklyShare}</span>
          <button type="button" className="linkish" onClick={copyWeeklyReport}>
            {reportCopied ? t.ledgerCopiedShare : t.ledgerCopyShare}
          </button>
        </div>
        <div className="row-line">
          <span>{t.ledgerExportRow}</span>
          {pro ? (
            <span>
              <button
                type="button"
                className="linkish"
                onClick={() => {
                  void dispatch({ type: "export-ledger", format: "json" }).then((result) => {
                    if (result.exportText) download("exscind-ledger.json", result.exportText);
                  });
                }}
              >
                JSON
              </button>
              {" · "}
              <button
                type="button"
                className="linkish"
                onClick={() => {
                  void dispatch({ type: "export-ledger", format: "csv" }).then((result) => {
                    if (result.exportText) download("exscind-ledger.csv", result.exportText);
                  });
                }}
              >
                CSV
              </button>
            </span>
          ) : (
            <button type="button" className="linkish" onClick={onUpgrade}>
              {t.ledgerUnlockPro}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function formatScheduleDuration(start: string, end: string, t: OptionsCopy): string {
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  if (
    sh === undefined ||
    sm === undefined ||
    eh === undefined ||
    em === undefined ||
    !Number.isFinite(sh) ||
    !Number.isFinite(sm) ||
    !Number.isFinite(eh) ||
    !Number.isFinite(em)
  ) {
    return "";
  }
  const startMin = sh * 60 + sm;
  const endMin = eh * 60 + em;
  const overnight = endMin <= startMin;
  const diff = overnight ? 24 * 60 - startMin + endMin : endMin - startMin;
  const hours = Math.floor(diff / 60);
  const mins = diff % 60;
  const span = mins === 0 ? t.scheduleDurationHour(hours) : `${hours}h ${mins}m`;
  return overnight ? t.scheduleDurationOvernight(span) : span;
}

function SchedulePanel({
  snapshot,
  dispatch,
  locale,
  t,
  onUpgrade,
}: {
  snapshot: PublicSnapshot;
  dispatch: OptionsProps["dispatch"];
  locale: CopyLocale;
  t: OptionsCopy;
  onUpgrade: () => void;
}) {
  const pro = localPro(snapshot.effectiveTier);
  const [weekdays, setWeekdays] = useState<Weekday[]>([1, 2, 3, 4, 5]);
  const [start, setStart] = useState("09:30");
  const [end, setEnd] = useState("12:00");
  const [editingId, setEditingId] = useState<string | null>(null);

  function applyPreset(nextWeekdays: Weekday[], nextStart: string, nextEnd: string) {
    setWeekdays(nextWeekdays);
    setStart(nextStart);
    setEnd(nextEnd);
    setEditingId(null);
  }

  async function submitSchedule() {
    const schedule: FocusSchedule = {
      id: editingId ?? `sched-${Date.now()}`,
      weekdays,
      start,
      end,
      enabled: true,
    };
    if (editingId) {
      const existing = snapshot.focus.lock.schedules.find((item) => item.id === editingId);
      if (existing) schedule.enabled = existing.enabled;
      await dispatch({ type: "update-schedule", schedule });
      setEditingId(null);
      return;
    }
    await dispatch({ type: "add-schedule", schedule });
  }

  const schedules = snapshot.focus.lock.schedules;
  const durationText = formatScheduleDuration(start, end, t);

  return (
    <section aria-label={t.scheduleAria}>
      <div className="panel-header">
        <h1 className="panel-title">{t.scheduleTitle}</h1>
        <p className="panel-desc">{t.scheduleDesc}</p>
      </div>
      {!pro ? <UpgradePromptCard reason="schedule" locale={locale} onOpenLicense={onUpgrade} /> : null}

      {pro && schedules.length === 0 ? (
        <div className="schedule-empty">
          <p className="subline">{t.scheduleEmptyHint}</p>
          <div className="chip-row" style={{ marginTop: 10 }}>
            <button type="button" className="chip" onClick={() => applyPreset([1, 2, 3, 4, 5], "09:30", "12:00")}>
              {t.schedulePresetWorkday}
            </button>
            <button type="button" className="chip" onClick={() => applyPreset([0, 1, 2, 3, 4, 5, 6], "23:00", "06:00")}>
              {t.schedulePresetNight}
            </button>
          </div>
        </div>
      ) : null}

      <div className="schedule-composer">
        <span className="composer-label">{t.scheduleRepeatDays}</span>
        <div className="weekday-strip">
          {t.scheduleWeekdays.map((day) => (
            <button
              key={day.id}
              type="button"
              className="chip"
              aria-pressed={weekdays.includes(day.id)}
              disabled={!pro}
              onClick={() => {
                setWeekdays((current) =>
                  current.includes(day.id) ? current.filter((item) => item !== day.id) : [...current, day.id],
                );
              }}
            >
              {day.label}
            </button>
          ))}
        </div>

        <div className="time-range-grid">
          <label className="time-box">
            <span className="time-box-label">{t.scheduleStartLabel}</span>
            <input
              className="time-field mono"
              type="time"
              value={start}
              disabled={!pro}
              onChange={(event) => setStart(event.target.value)}
            />
          </label>
          <span className="time-arrow" aria-hidden="true">
            →
          </span>
          <label className="time-box">
            <span className="time-box-label">{t.scheduleEndLabel}</span>
            <input
              className="time-field mono"
              type="time"
              value={end}
              disabled={!pro}
              onChange={(event) => setEnd(event.target.value)}
            />
          </label>
          {durationText ? <span className="duration-pill mono">{durationText}</span> : null}
          <button type="button" className="btn-primary" disabled={!pro} onClick={() => void submitSchedule()}>
            {editingId ? t.scheduleSaveEdit : t.scheduleAdd}
          </button>
          {editingId ? (
            <button type="button" className="ghost" onClick={() => setEditingId(null)}>
              {t.scheduleCancelEdit}
            </button>
          ) : null}
        </div>
      </div>

      {schedules.length > 0 ? (
        <div className="schedule-list">
          {schedules.map((schedule) => {
            const active = snapshot.focus.lock.activeScheduleIds.includes(schedule.id);
            return (
              <div key={schedule.id} className={active ? "schedule-row is-active" : "schedule-row"}>
                <div className="schedule-main">
                  <div className="schedule-meta-row">
                    <span
                      className="status-dot"
                      style={{
                        background: active
                          ? "var(--aegis-sage)"
                          : schedule.enabled
                            ? "var(--aegis-text)"
                            : "var(--aegis-text-secondary)",
                      }}
                    />
                    <strong className="schedule-days">{scheduleWeekdayLabel(schedule.weekdays, locale)}</strong>
                    <span className={active ? "schedule-badge is-active" : "schedule-badge"}>
                      {active ? t.scheduleActiveTag : schedule.enabled ? t.scheduleEnabledTag : t.scheduleDisabledTag}
                    </span>
                  </div>
                  <p className="schedule-time mono">
                    {schedule.start} – {schedule.end}
                  </p>
                </div>
                <ScheduleRowActions
                  schedule={schedule}
                  active={active}
                  pro={pro}
                  t={t}
                  dispatch={dispatch}
                  onEdit={() => {
                    setEditingId(schedule.id);
                    setWeekdays([...schedule.weekdays]);
                    setStart(schedule.start);
                    setEnd(schedule.end);
                  }}
                />
              </div>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}

function ScheduleRowActions({
  schedule,
  active,
  pro,
  t,
  dispatch,
  onEdit,
}: {
  schedule: FocusSchedule;
  active: boolean;
  pro: boolean;
  t: OptionsCopy;
  dispatch: OptionsProps["dispatch"];
  onEdit: () => void;
}) {
  const locked = active || !pro;
  return (
    <span className="schedule-actions">
      <ExscindToggle
        pressed={schedule.enabled}
        label={t.scheduleToggleAria(schedule.id)}
        disabled={locked}
        onChange={(enabled) => {
          void dispatch({
            type: "update-schedule",
            schedule: { ...schedule, enabled },
          });
        }}
      />
      <button type="button" className="action-btn" disabled={locked} onClick={onEdit}>
        {t.scheduleEdit}
      </button>
      <button
        type="button"
        className="action-btn is-danger"
        disabled={locked}
        onClick={() => void dispatch({ type: "delete-schedule", scheduleId: schedule.id })}
      >
        {t.scheduleDelete}
      </button>
    </span>
  );
}

function IntentPanel({
  snapshot,
  dispatch,
  t,
}: {
  snapshot: PublicSnapshot;
  dispatch: OptionsProps["dispatch"];
  t: OptionsCopy;
}) {
  const [consent, setConsent] = useState(snapshot.settings.byokConsent);
  const [provider, setProvider] = useState<ByokProvider>(snapshot.settings.byokProvider);
  const [endpoint, setEndpoint] = useState(() => {
    if (snapshot.settings.byokEndpoint.trim().length > 0) return snapshot.settings.byokEndpoint;
    return snapshot.settings.byokProvider === "ollama" ? OLLAMA_DEFAULT_ENDPOINT : "";
  });
  const [apiKey, setApiKey] = useState(snapshot.settings.byokApiKey);
  const [savedTip, setSavedTip] = useState("");
  const [testNote, setTestNote] = useState("");
  const [testOk, setTestOk] = useState(false);
  const localOllama = provider === "ollama";

  useEffect(() => {
    if (savedTip.length === 0) return;
    const timer = window.setTimeout(() => setSavedTip(""), 2500);
    return () => window.clearTimeout(timer);
  }, [savedTip]);

  async function saveByok() {
    const result = await dispatch({
      type: "set-byok",
      enabled: snapshot.settings.byokEnabled,
      consent: localOllama ? false : consent,
      endpoint,
      apiKey,
      provider,
    });
    if (!result.error) setSavedTip(t.intentSavedTip);
    setTestNote("");
  }

  async function runTest() {
    const result = await dispatch({
      type: "test-byok",
      endpoint: localOllama && endpoint.trim().length === 0 ? OLLAMA_DEFAULT_ENDPOINT : endpoint,
      apiKey,
      provider: provider === "off" ? "ollama" : provider,
    });
    if (result.exportText) {
      setTestOk(true);
      setTestNote(result.exportText);
      return;
    }
    if (result.error) {
      setTestOk(false);
      setTestNote(result.error);
    }
  }

  return (
    <section>
      <div className="panel-header">
        <h1 className="panel-title">{t.intentTitle}</h1>
        <p className="panel-desc">{t.intentDesc}</p>
      </div>
      <div className="row-line">
        <div>
          <strong>{t.intentL1Title}</strong>
          <p className="subline">{t.intentL1Desc}</p>
        </div>
        <span className="badge">{t.intentL1Badge}</span>
      </div>
      <div className="row-line">
        <div>
          <strong>{t.intentL2Title}</strong>
          <p className="subline">{t.intentL2Desc}</p>
        </div>
        <ExscindToggle
          pressed={snapshot.settings.byokEnabled}
          label={t.intentL2Aria}
          onChange={(enabled) => {
            const activeProvider = provider === "off" ? "openai" : provider;
            void dispatch({
              type: "set-byok",
              enabled,
              consent: activeProvider === "ollama" ? false : consent,
              endpoint,
              apiKey,
              provider: activeProvider,
            });
          }}
        />
      </div>
      {localOllama ? (
        <p className="subline" style={{ marginTop: 12 }}>
          {t.intentOllamaNote}
        </p>
      ) : (
        <label className="check">
          <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
          <span>{t.intentConsentText}</span>
        </label>
      )}
      <label className="block">
        {t.intentProviderLabel}
        <select
          className="field"
          value={provider}
          onChange={(event) => {
            const next = event.target.value as ByokProvider;
            setProvider(next);
            if (next === "ollama" && endpoint.trim().length === 0) {
              setEndpoint(OLLAMA_DEFAULT_ENDPOINT);
            }
            if (next === "ollama") setConsent(false);
          }}
        >
          <option value="off">{t.intentProviderOff}</option>
          <option value="openai">{t.intentProviderOpenai}</option>
          <option value="deepseek">{t.intentProviderDeepseek}</option>
          <option value="ollama">{t.intentProviderOllama}</option>
        </select>
      </label>
      <label className="block">
        {t.intentEndpointLabel}
        <input className="field" value={endpoint} onChange={(event) => setEndpoint(event.target.value)} placeholder="https://api.example.com/v1/chat/completions" />
      </label>
      <label className="block">
        {t.intentKeyLabel}
        <input className="field" type="password" value={apiKey} onChange={(event) => setApiKey(event.target.value)} autoComplete="off" />
      </label>
      <div className="intent-row" style={{ marginTop: 16 }}>
        <button type="button" className="btn-line" onClick={() => void saveByok()}>
          {t.intentSaveBtn}
        </button>
        <button
          type="button"
          className="btn-line"
          disabled={provider === "off"}
          onClick={() => void runTest()}
        >
          {t.intentTestBtn}
        </button>
      </div>
      {savedTip ? <p className="sage hint-banner">{savedTip}</p> : null}
      {testNote ? <p className={testOk ? "sage hint-banner" : "ochre"}>{testNote}</p> : null}
    </section>
  );
}

function LicenseCoverageBox({
  site,
  t,
}: {
  site: string;
  t: OptionsCopy;
}) {
  return (
    <div className="wire" style={{ marginTop: 14, marginBottom: 14 }}>
      <p style={{ margin: "0 0 8px", fontWeight: 600 }}>{t.licenseCoverageTitle}</p>
      {t.licenseCoverageRows.map((line) => (
        <p key={line} style={{ margin: "6px 0 0", fontSize: 12.5, lineHeight: 1.6 }}>
          {line}
        </p>
      ))}
      {site.length > 0 ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 10 }}>
          <a className="linkish" href={`${site}/#pricing`} target="_blank" rel="noreferrer">
            {t.licensePricingCta}
          </a>
          <a className="linkish" href={`${site}/redeem`} target="_blank" rel="noreferrer">
            {t.licenseRedeemCta}
          </a>
        </div>
      ) : null}
    </div>
  );
}

function LicensePanel({
  snapshot,
  dispatch,
  locale,
  t,
}: {
  snapshot: PublicSnapshot;
  dispatch: OptionsProps["dispatch"];
  locale: CopyLocale;
  t: OptionsCopy;
}) {
  const site = webBaseUrl();
  if (isPublicBeta()) {
    return (
      <section>
        <div className="panel-header">
          <h1 className="panel-title">{t.licenseTitle}</h1>
          <p className="panel-desc">{t.licenseDesc}</p>
        </div>
        {locale === "zh-CN" ? (
          <>
            <p className="lede">{PUBLIC_BETA_LABEL_ZH}</p>
            <p className="subline">{PUBLIC_BETA_LABEL_EN}</p>
          </>
        ) : (
          <p className="lede">{PUBLIC_BETA_LABEL_EN}</p>
        )}
        <p className="lede">{t.licenseBetaBody}</p>
        <LicenseCoverageBox site={site} t={t} />
        {site.length > 0 ? (
          <p style={{ marginTop: 16 }}>
            <a className="linkish" href={`${site}/#pricing`} target="_blank" rel="noreferrer">
              {t.licenseBetaPricingLink}
            </a>
          </p>
        ) : null}
      </section>
    );
  }
  return <PaidLicensePanel snapshot={snapshot} dispatch={dispatch} locale={locale} site={site} t={t} />;
}

function PaidLicensePanel({
  snapshot,
  dispatch,
  locale,
  site,
  t,
}: {
  snapshot: PublicSnapshot;
  dispatch: OptionsProps["dispatch"];
  locale: CopyLocale;
  site: string;
  t: OptionsCopy;
}) {
  const [region, setRegion] = useState<LicenseRegion>(snapshot.license.region);
  const [code, setCode] = useState("");
  const tierLabel = t.licenseTierName(snapshot.license.tier);
  const paidActive = isProTier(snapshot.license.tier);
  const expiresAtMs = snapshot.license.expiresAtMs ?? null;
  const validityLabel =
    expiresAtMs === null
      ? t.licenseLifetimeValue
      : t.licenseValidUntil(new Date(expiresAtMs).toISOString().slice(0, 10));

  function handleCodeChange(next: string) {
    setCode(next);
    const upper = next.trim().toUpperCase();
    if (upper.startsWith("EXSCIND-CN-") || upper.startsWith("AEGIS-CN-")) {
      setRegion("cn");
    } else if (upper.length >= 6 && !upper.startsWith("EXSCIND-CN") && !upper.startsWith("AEGIS-CN")) {
      setRegion("global");
    }
  }

  return (
    <section>
      <div className="panel-header">
        <h1 className="panel-title">{t.licenseTitle}</h1>
        <p className="panel-desc">{t.licenseDesc}</p>
      </div>
      {snapshot.license.tier === "free" ? (
        <p style={{ marginBottom: 14 }}>
          {snapshot.trialActive ? (
            <span className="badge">{t.licenseTrialBadge(snapshot.trialDaysRemaining)}</span>
          ) : (
            <span className="ochre">{t.licenseTrialEnded}</span>
          )}
        </p>
      ) : null}
      <LicenseCoverageBox site={site} t={t} />
      {paidActive && snapshot.licenseLifecycle === "grace_period" ? (
        <div className="row-line" style={{ marginBottom: 14 }}>
          <span className="ochre">{t.licenseGraceBanner}</span>
          <button
            type="button"
            className="btn-line"
            onClick={() => void dispatch({ type: "refresh-license" })}
          >
            {t.licenseRefreshBtn}
          </button>
        </div>
      ) : null}
      <div className="durations">
        <button type="button" className="chip" aria-pressed={region === "cn"} onClick={() => setRegion("cn")}>
          {t.licenseRegionCn}
        </button>
        <button type="button" className="chip" aria-pressed={region === "global"} onClick={() => setRegion("global")}>
          {t.licenseRegionGlobal}
        </button>
      </div>
      <label className="block">
        {t.licenseCodeLabel}
        <input className="field" value={code} onChange={(event) => handleCodeChange(event.target.value)} autoComplete="off" />
      </label>
      <div className="intent-row" style={{ marginTop: 16 }}>
        <button
          type="button"
          className="btn-primary"
          style={{ width: "auto", padding: "0 18px" }}
          onClick={() => void dispatch({ type: "activate-license", code, region })}
        >
          {t.licenseActivateBtn}
        </button>
        {paidActive && snapshot.license.licenseKey.length > 0 ? (
          <button
            type="button"
            className="btn-line"
            onClick={() => void dispatch({ type: "refresh-license" })}
          >
            {t.licenseRefreshBtn}
          </button>
        ) : null}
      </div>
      <div className="metrics" style={{ marginTop: 20 }}>
        <div className="metric">
          <span>{t.licenseTierHeading}</span>
          <strong style={{ fontSize: 22 }}>{tierLabel}</strong>
        </div>
        <div className="metric">
          <span>{t.licenseDevicesHeading}</span>
          <strong className="mono">{snapshot.license.devices.length} / 3</strong>
        </div>
        <div className="metric">
          <span>{t.licenseUnbindsHeading}</span>
          <strong className="mono">{snapshot.license.unbindsRemaining}</strong>
        </div>
      </div>
      {paidActive ? (
        <div className="row-line" style={{ marginTop: 16 }}>
          <span>
            {t.licensePlanHeading}: <strong>{t.licensePlanName(snapshot.license.planCode)}</strong>
          </span>
          <span className="subline">{validityLabel}</span>
        </div>
      ) : null}
      <div style={{ marginTop: 8 }}>
        {snapshot.license.devices.map((device) => (
          <div key={`${device.deviceId}:${device.label}:${device.lastActiveDate}`} className="row-line">
            <span>
              {deviceDisplayLabel(device.label, locale)}
              <span className="subline"> {device.lastActiveDate}</span>
            </span>
            <button
              type="button"
              className="linkish"
              disabled={device.current || device.deviceId.length === 0 || snapshot.license.unbindsRemaining <= 0}
              onClick={() => void dispatch({ type: "unbind-device", deviceId: device.deviceId })}
            >
              {device.current ? t.licenseCurrentDevice : t.licenseUnbindBtn}
            </button>
          </div>
        ))}
      </div>
      {snapshot.license.lastError ? <p className="ochre">{snapshot.license.lastError}</p> : null}
    </section>
  );
}

function PrivacyPanel({
  snapshot,
  dispatch,
  t,
}: {
  snapshot: PublicSnapshot;
  dispatch: OptionsProps["dispatch"];
  t: OptionsCopy;
}) {
  const pro = localPro(snapshot.effectiveTier);
  const site = webBaseUrl();
  const localePref: LocalePreference = snapshot.settings.locale ?? "auto";
  return (
    <section>
      <div className="panel-header">
        <h1 className="panel-title">{t.privacyTitle}</h1>
        <p className="panel-desc">{t.privacyLead}</p>
      </div>
      {site.length > 0 ? (
        <p className="subline" style={{ marginTop: 8 }}>
          <a href={`${site}/privacy`} target="_blank" rel="noreferrer" className="link-subtle" style={{ padding: 0 }}>
            {t.privacyDocLink}
          </a>
        </p>
      ) : null}
      <div className="wire">
        {t.privacyWires.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <div className="card-row" style={{ marginTop: 20 }}>
        <div>
          <p style={{ margin: 0 }}>{t.privacyAllSitesLabel}</p>
          <p className="subline" style={{ marginTop: 4 }}>{t.privacyAllSitesDesc}</p>
        </div>
        <button
          type="button"
          className="btn-line"
          disabled={!pro}
          onClick={() => {
            if (!chrome.permissions?.request) return;
            chrome.permissions.request({ origins: ["http://*/*", "https://*/*"] }, (granted) => {
              if (granted) void dispatch({ type: "set-all-sites", enabled: true });
            });
          }}
        >
          {snapshot.settings.allSitesOptIn ? t.privacyAllSitesDone : t.privacyAllSitesEnable}
        </button>
      </div>
      <div className="card-row" style={{ marginTop: 16 }}>
        <p style={{ margin: 0 }}>{t.privacyThemeLabel}</p>
        <span className="durations" style={{ margin: 0 }}>
          {(["auto", "light", "dark"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              className="chip"
              aria-pressed={snapshot.settings.themeMode === mode}
              onClick={() => void dispatch({ type: "set-theme", themeMode: mode })}
            >
              {t.privacyThemeModes[mode]}
            </button>
          ))}
        </span>
      </div>
      <div className="card-row" style={{ marginTop: 16 }}>
        <p style={{ margin: 0 }}>{t.privacyLanguageLabel}</p>
        <span className="durations" style={{ margin: 0 }}>
          {(["auto", "zh-CN", "en-US"] as const).map((pref) => (
            <button
              key={pref}
              type="button"
              className="chip"
              data-locale-control={pref === "zh-CN" ? "true" : undefined}
              aria-pressed={localePref === pref}
              onClick={() => void dispatch({ type: "set-locale", locale: pref })}
            >
              {t.privacyLanguageOptions[pref]}
            </button>
          ))}
        </span>
      </div>
      {!isPublicBeta() ? (
        <div className="card-row" style={{ marginTop: 16 }}>
          <p style={{ margin: 0 }}>{t.privacySyncLabel}</p>
          <ExscindToggle
            pressed={snapshot.license.proPlusSyncEnabled}
            label={t.privacySyncAria}
            onChange={(enabled) => void dispatch({ type: "set-sync", enabled })}
          />
        </div>
      ) : null}
    </section>
  );
}

function GuidePanel({
  onOpen,
  t,
}: {
  onOpen: (section: SectionId) => void;
  t: OptionsCopy;
}) {
  const onboardingUrl =
    typeof chrome !== "undefined" && chrome.runtime?.getURL
      ? chrome.runtime.getURL("onboarding.html")
      : "onboarding.html";

  return (
    <section aria-label={t.guideAria}>
      <div className="panel-header">
        <h1 className="panel-title">{t.guideTitle}</h1>
        <p className="panel-desc">{t.guideDesc}</p>
      </div>

      <div className="guide-grid" style={{ marginTop: 18 }}>
        {t.guideCards.map((card) => (
          <div key={card.id} className="guide-card">
            <div className="scene-meta">
              <span className="scene-name">{card.title}</span>
              <span className="scene-desc" style={{ lineHeight: 1.65 }}>
                {card.desc}
              </span>
            </div>
            <button type="button" className="btn-line" onClick={() => onOpen(card.target)}>
              {card.cta} →
            </button>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-head">
          <div className="card-title-group">
            <span className="card-kicker">{t.guideChecklistKicker}</span>
            <h2 className="card-title">{t.guideChecklistTitle}</h2>
            <p className="muted">{t.guideChecklistDesc}</p>
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 12 }}>
          <button type="button" className="btn-line" onClick={() => onOpen("ledger")}>
            {t.guideOpenLedger}
          </button>
          <a className="btn-line" href={onboardingUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center" }}>
            {t.guideOpenOnboarding}
          </a>
          <a className="btn-line" href={officialSiteUrl()} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center" }}>
            {t.guideOpenSite}
          </a>
        </div>
      </div>
    </section>
  );
}

type FeedbackKind = "leak" | "false_positive" | "ux_suggestion";
type FeedbackSite = SiteId | "other";

const VALID_FEEDBACK_SITES = new Set<string>([
  "bilibili",
  "youtube",
  "zhihu",
  "x",
  "xiaohongshu",
  "douyin",
  "reddit",
  "instagram",
  "linkedin",
  "tiktok",
  "other",
]);

function initialFeedbackContext(): { site: FeedbackSite; route: string } {
  try {
    const params = new URLSearchParams(window.location.search);
    const siteParam = params.get("site") ?? "";
    const routeParam = (params.get("route") ?? "").trim().slice(0, 80);
    return {
      site: VALID_FEEDBACK_SITES.has(siteParam) ? (siteParam as FeedbackSite) : "douyin",
      route: /^[a-z0-9._-]+$/i.test(routeParam) ? routeParam : "douyin.home",
    };
  } catch {
    return { site: "douyin", route: "douyin.home" };
  }
}

function FeedbackPanel({ t }: { t: OptionsCopy }) {
  const initial = useMemo(initialFeedbackContext, []);
  const [kind, setKind] = useState<FeedbackKind>("leak");
  const [site, setSite] = useState<FeedbackSite>(initial.site);
  const [route, setRoute] = useState<string>(initial.route);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const extVersion =
    typeof chrome !== "undefined" && chrome.runtime?.getManifest
      ? chrome.runtime.getManifest().version
      : "1.7.0";

  const previewPayload = {
    kind,
    site,
    route: route.trim() || `${site}.page`,
    message: message.trim(),
    extensionVersion: extVersion,
    clientSurface: "extension" as const,
  };

  async function submitFeedback(event: React.FormEvent) {
    event.preventDefault();
    if (previewPayload.message.length < 2) {
      setStatus({ type: "err", text: t.feedbackMinLenErr });
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      const response = await fetch(REPORT_FEEDBACK_URL, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(previewPayload),
      });
      const body = (await response.json().catch(() => null)) as
        | { ok?: boolean; id?: string; errorCode?: string }
        | null;
      if (response.ok && body?.ok && body.id) {
        setMessage("");
        setStatus({ type: "ok", text: t.feedbackSentOk(body.id) });
      } else if (response.status === 429 || body?.errorCode === "RATE_LIMITED") {
        setStatus({ type: "err", text: t.feedbackRateLimited });
      } else {
        setStatus({ type: "err", text: t.feedbackServiceErr });
      }
    } catch {
      setStatus({ type: "err", text: t.feedbackNetErr });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label={t.feedbackAria}>
      <div className="panel-header">
        <h1 className="panel-title">{t.feedbackTitle}</h1>
        <p className="panel-desc">{t.feedbackDesc}</p>
      </div>

      <form className="card" style={{ marginTop: 16 }} onSubmit={(e) => void submitFeedback(e)}>
        <div className="field-grid">
          <label className="field-block">
            <span className="field-label">{t.feedbackKindLabel}</span>
            <select
              aria-label={t.feedbackKindAria}
              className="field"
              value={kind}
              onChange={(e) => setKind(e.target.value as FeedbackKind)}
            >
              <option value="leak">{t.feedbackKinds.leak}</option>
              <option value="false_positive">{t.feedbackKinds.false_positive}</option>
              <option value="ux_suggestion">{t.feedbackKinds.ux_suggestion}</option>
            </select>
          </label>
          <label className="field-block">
            <span className="field-label">{t.feedbackSiteLabel}</span>
            <select
              aria-label={t.feedbackSiteAria}
              className="field"
              value={site}
              onChange={(e) => {
                const nextSite = e.target.value as FeedbackSite;
                setSite(nextSite);
                setRoute(`${nextSite === "other" ? "web" : nextSite}.home`);
              }}
            >
              {presetSiteOrder.map((id) => (
                <option key={id} value={id}>
                  {t.siteLabels[id].name}
                </option>
              ))}
              <option value="other">{t.feedbackSiteOther}</option>
            </select>
          </label>
        </div>

        <label className="field-block" style={{ marginTop: 12 }}>
          <span className="field-label">{t.feedbackRouteLabel}</span>
          <input
            aria-label={t.feedbackRouteAria}
            className="field mono"
            value={route}
            maxLength={80}
            onChange={(e) => setRoute(e.target.value)}
          />
        </label>

        <label className="field-block" style={{ marginTop: 12 }}>
          <span className="field-label">{t.feedbackMessageLabel}</span>
          <textarea
            aria-label={t.feedbackMessageAria}
            className="field"
            rows={4}
            maxLength={400}
            placeholder={t.feedbackMessagePlaceholder}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </label>

        <div className="wire" style={{ marginTop: 12 }}>
          <p className="mono" style={{ margin: 0, fontSize: 12 }}>
            {t.feedbackPreviewPrefix}
            {JSON.stringify({ kind: previewPayload.kind, site: previewPayload.site, route: previewPayload.route, extensionVersion: extVersion })}
          </p>
        </div>

        {status ? (
          <p
            role="status"
            className={status.type === "ok" ? "subline" : "ochre"}
            style={{ marginTop: 10 }}
          >
            {status.text}
          </p>
        ) : null}

        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 14, alignItems: "center" }}>
          <button type="submit" className="btn-primary" style={{ width: "auto", padding: "0 18px" }} disabled={busy}>
            {busy ? t.feedbackBusy : t.feedbackSubmit}
          </button>
          <a
            className="btn-line"
            href="mailto:support@exscind.app?subject=Exscind%20Focus%20Feedback"
            style={{ textDecoration: "none", display: "inline-flex", alignItems: "center" }}
          >
            {t.feedbackEmailLink}
          </a>
        </div>
      </form>
    </section>
  );
}
