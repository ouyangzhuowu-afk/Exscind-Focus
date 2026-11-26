import { useEffect, useMemo, useState } from "react";
import type {
  FocusSchedule,
  LicenseRegion,
  LicenseTier,
  RuleCategory,
  SiteId,
  Weekday,
} from "@aegis/core";
import { RULE_CATEGORIES, isProTier, shiftLedgerDate, zhCN } from "@aegis/core";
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
import type { ExtRequest } from "../../shared/messages";
import type { ByokProvider, PublicSnapshot } from "../../shared/model";
import { SiteIcon } from "../../ui/SiteIcons";
import { Wordmark } from "../../ui/BladeMark";
import { ExscindToggle } from "../../ui/Toggle";
import { scheduleWeekdayLabel } from "./scheduleLabels";

const NAV = [
  ["sites", "站点净化"],
  ["ledger", "注意力账本"],
  ["schedule", "专注排期"],
  ["intent", "意图防火墙"],
  ["license", "授权与设备"],
  ["privacy", "隐私边界"],
  ["feedback", "体验反馈"],
  ["guide", "新手指南"],
] as const;

type SectionId = (typeof NAV)[number][0];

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

const SITE_LABELS: Record<SiteId, { name: string; domain: string }> = {
  bilibili: { name: "B站", domain: "bilibili.com" },
  youtube: { name: "YouTube", domain: "youtube.com" },
  zhihu: { name: "知乎", domain: "zhihu.com" },
  x: { name: "X", domain: "x.com" },
  xiaohongshu: { name: "小红书", domain: "xiaohongshu.com" },
  douyin: { name: "抖音", domain: "douyin.com" },
};

const SCENE_META: Record<RuleCategory, { title: string; desc: string; hides: string; keeps: string }> = {
  home: {
    title: "首页信息流",
    desc: "屏蔽首页推荐瀑布流、轮播与热榜",
    hides: "隐藏：推荐流/热榜",
    keeps: "保留：搜索/个人入口",
  },
  section: {
    title: "专题与频道页",
    desc: "净化分区、话题、频道与探索页的推荐流",
    hides: "隐藏：分区推荐",
    keeps: "保留：订阅/正文",
  },
  sidebar: {
    title: "侧边栏推荐",
    desc: "移除详情页右侧相关视频、热议与广告卡片",
    hides: "隐藏：侧栏相关/广告",
    keeps: "保留：播放器/目录",
  },
  search: {
    title: "搜索结果净化",
    desc: "保留搜索框与精准结果，剔除热搜词与干扰",
    hides: "隐藏：热搜/推广",
    keeps: "保留：搜索框/结果",
  },
  nav: {
    title: "导航栏诱饵",
    desc: "隐藏红点角标、热门入口与多余发现按钮",
    hides: "隐藏：发现/直播角标",
    keeps: "保留：核心导航",
  },
};

function localPro(tier: LicenseTier): boolean {
  return isPublicBeta() || isProTier(tier);
}

const WEEKDAYS: readonly { id: Weekday; label: string }[] = [
  { id: 0, label: "日" },
  { id: 1, label: "一" },
  { id: 2, label: "二" },
  { id: 3, label: "三" },
  { id: 4, label: "四" },
  { id: 5, label: "五" },
  { id: 6, label: "六" },
];

const BAR_WEEKDAYS = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"] as const;

function barDateLabel(date: string, today: string): string {
  if (date === today) return "今日";
  const parts = date.split("-");
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  const label = BAR_WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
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
    NAV.some((item) => item[0] === initial) ? initial : "sites",
  );

  function open(next: SectionId) {
    setSection(next);
    history.replaceState(null, "", `#${next}`);
  }

  return (
    <div className="options-shell">
      <nav className="options-nav" aria-label="设置导航">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Wordmark />
          <button
            type="button"
            className="icon-btn"
            aria-label={snapshot.settings.themeMode === "light" ? "切换深色模式" : "切换浅色模式"}
            onClick={() =>
              void dispatch({
                type: "set-theme",
                themeMode: snapshot.settings.themeMode === "light" ? "dark" : "light",
              })
            }
          >
            {snapshot.settings.themeMode === "light" ? (
              <Moon className="icon-sm" />
            ) : (
              <Sun className="icon-sm" />
            )}
          </button>
        </div>
        <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 4 }}>
          {NAV.map(([id, label]) => {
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
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
      <main className="options-main">
        {error ? <p className="alert">{error}</p> : null}
        {section === "sites" ? <SitesPanel snapshot={snapshot} dispatch={dispatch} /> : null}
        {section === "ledger" ? <LedgerPanel snapshot={snapshot} dispatch={dispatch} onUpgrade={() => open("license")} /> : null}
        {section === "schedule" ? <SchedulePanel snapshot={snapshot} dispatch={dispatch} /> : null}
        {section === "intent" ? <IntentPanel snapshot={snapshot} dispatch={dispatch} /> : null}
        {section === "license" ? <LicensePanel snapshot={snapshot} dispatch={dispatch} /> : null}
        {section === "privacy" ? <PrivacyPanel snapshot={snapshot} dispatch={dispatch} /> : null}
        {section === "feedback" ? <FeedbackPanel /> : null}
        {section === "guide" ? <GuidePanel onOpen={open} /> : null}
      </main>
    </div>
  );
}

function SitesPanel({
  snapshot,
  dispatch,
}: {
  snapshot: PublicSnapshot;
  dispatch: OptionsProps["dispatch"];
}) {
  const [activeSite, setActiveSite] = useState<SiteId>("bilibili");
  const siteEnabled = snapshot.settings.enabledSites.includes(activeSite);
  const categories = snapshot.settings.siteCategories?.[activeSite] ?? RULE_CATEGORIES;
  const meta = SITE_LABELS[activeSite];

  function toggleSiteMaster(enabled: boolean) {
    const next = enabled
      ? Array.from(new Set([...snapshot.settings.enabledSites, activeSite]))
      : snapshot.settings.enabledSites.filter((item) => item !== activeSite);
    void dispatch({ type: "save-sites", sites: next });
  }

  function toggleCategory(category: RuleCategory) {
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
    <section aria-label="站点净化">
      <div className="panel-header">
        <h1 className="panel-title">站点与场景净化</h1>
        <p className="panel-desc">
          为 6 大平台独立管理总开关与 5 类页面场景（首页、专题/频道、侧边栏、搜索、导航），修改即时同步生效。
        </p>
      </div>

      <div className="site-tabs" role="tablist" aria-label="选择平台" style={{ marginTop: 16 }}>
        {presetSiteOrder.map((site) => {
          const on = snapshot.settings.enabledSites.includes(site);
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
                  background: on ? "var(--aegis-sage)" : "var(--aegis-border)",
                }}
                aria-hidden="true"
              />
              <span>{SITE_LABELS[site].name}</span>
            </button>
          );
        })}
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="card-head">
          <div className="card-title-group">
            <span className="card-kicker mono">{meta.domain}</span>
            <h2 className="card-title">{meta.name} 净化总开关</h2>
            <p className="muted">
              关闭后，{meta.name} 全站将保持原始页面，不再注入任何净化规则。
            </p>
          </div>
          <ExscindToggle
            pressed={siteEnabled}
            label={`${meta.name}净化总开关`}
            onChange={toggleSiteMaster}
          />
        </div>

        <div className="scene-grid" style={{ marginTop: 8 }}>
          {RULE_CATEGORIES.map((category) => {
            const on = categories.includes(category);
            const info = SCENE_META[category];
            return (
              <div
                key={category}
                className={on && siteEnabled ? "scene-card is-on" : "scene-card"}
              >
                <div className="scene-meta">
                  <span className="scene-name">{info.title}</span>
                  <span className="scene-desc">{info.desc}</span>
                  <div className="scene-tags">
                    <span className="scene-tag-hide">{info.hides}</span>
                    <span className="scene-tag-keep">{info.keeps}</span>
                  </div>
                </div>
                <ExscindToggle
                  pressed={on}
                  label={`${meta.name}${info.title}`}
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
  onUpgrade,
}: {
  snapshot: PublicSnapshot;
  dispatch: OptionsProps["dispatch"];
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
  const pro = localPro(snapshot.license.tier);
  const [reportCopied, setReportCopied] = useState(false);
  const base = webBaseUrl() || "https://exscind.pages.dev";

  const copyWeeklyReport = () => {
    const summary = `Exscind 剔刃 · 本周专注战报：专注 ${snapshot.totals.focusMinutes} 分钟 · 抵御冲动 ${snapshot.totals.impulseResistedCount} 次 · 连续专注 ${snapshot.ledger.streakDays} 天 ${base}`;
    void navigator.clipboard?.writeText(summary).then(() => {
      setReportCopied(true);
      window.setTimeout(() => setReportCopied(false), 2000);
    });
  };
  return (
    <section aria-label={zhCN.ledger.title}>
      <div className="panel-header">
        <h1 className="panel-title">{zhCN.ledger.title}</h1>
        <p className="panel-desc">100% 本地 IndexedDB 记录，专注数据不离开当前设备。</p>
      </div>

      <div className="metrics">
        <div className="metric">
          <span className="metric-label">近 7 天专注时长</span>
          <strong className="metric-value mono">
            {snapshot.totals.focusMinutes}
            <span className="metric-unit">分钟</span>
          </strong>
        </div>
        <div className="metric">
          <span className="metric-label">成功抵御冲动</span>
          <strong className="metric-value mono">
            {snapshot.totals.impulseResistedCount}
            <span className="metric-unit">次</span>
          </strong>
        </div>
        <div className="metric">
          <span className="metric-label">连续专注 Streak</span>
          <div className="metric-row">
            <strong className="metric-value mono">
              {snapshot.ledger.streakDays}
              <span className="metric-unit">天</span>
            </strong>
            <em className="tag">断签豁免 {snapshot.ledger.monthlyStreakExemptUsed}/1</em>
          </div>
        </div>
      </div>

      <div className="week-card">
        <div className="week-head">
          <span className="week-title">近 7 天专注分布</span>
          <span className="week-meta mono">
            日均 {avgMinutes} 分钟 · 累计屏蔽 {totalHidden} 处诱饵
          </span>
        </div>
        <div className="bars" aria-label="近 7 天专注分钟">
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
                    title={`${day.date} 专注 ${day.focusMinutes} 分钟 · 抵御 ${day.impulseResistedCount} 次`}
                    style={{ height: `${Math.max(4, Math.round((day.focusMinutes / max) * 86))}px` }}
                  />
                </div>
                <span className="bar-label">{barDateLabel(day.date, snapshot.today)}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="wire">
        <div className="row-line">
          <span>本周专注战报</span>
          <button type="button" className="linkish" onClick={copyWeeklyReport}>
            {reportCopied ? "已复制战报" : "复制分享战报"}
          </button>
        </div>
        <div className="row-line">
          <span>JSON · CSV 导出</span>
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
              解锁 Pro 终身账本
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function formatScheduleDuration(start: string, end: string): string {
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
  const span = mins === 0 ? `${hours} 小时` : `${hours}h ${mins}m`;
  return overnight ? `跨夜 ${span}` : span;
}

function SchedulePanel({ snapshot, dispatch }: { snapshot: PublicSnapshot; dispatch: OptionsProps["dispatch"] }) {
  const pro = localPro(snapshot.license.tier);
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
  const durationText = formatScheduleDuration(start, end);

  return (
    <section aria-label="专注排期">
      <div className="panel-header">
        <h1 className="panel-title">专注排期</h1>
        <p className="panel-desc">设置每日固定专注时间段，到点自动锁止干扰站点；排期生效期间禁止临时修改。</p>
      </div>
      {!pro ? <p className="lede">免费版不支持周期排期，单次专注锁最长 60 分钟。</p> : null}

      {pro && schedules.length === 0 ? (
        <div className="schedule-empty">
          <p className="subline">还没有排期。选一个快捷预设，或下方自定义星期与时间段。</p>
          <div className="chip-row" style={{ marginTop: 10 }}>
            <button type="button" className="chip" onClick={() => applyPreset([1, 2, 3, 4, 5], "09:30", "12:00")}>
              工作日 09:30–12:00
            </button>
            <button type="button" className="chip" onClick={() => applyPreset([0, 1, 2, 3, 4, 5, 6], "23:00", "06:00")}>
              每晚 23:00–06:00
            </button>
          </div>
        </div>
      ) : null}

      <div className="schedule-composer">
        <span className="composer-label">重复星期</span>
        <div className="weekday-strip">
          {WEEKDAYS.map((day) => (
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
            <span className="time-box-label">开始时间</span>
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
            <span className="time-box-label">结束时间</span>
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
            {editingId ? "保存修改" : "添加排期"}
          </button>
          {editingId ? (
            <button type="button" className="ghost" onClick={() => setEditingId(null)}>
              取消编辑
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
                    <strong className="schedule-days">{scheduleWeekdayLabel(schedule.weekdays)}</strong>
                    <span className={active ? "schedule-badge is-active" : "schedule-badge"}>
                      {active ? "生效中" : schedule.enabled ? "已启用" : "已停用"}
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
  dispatch,
  onEdit,
}: {
  schedule: FocusSchedule;
  active: boolean;
  pro: boolean;
  dispatch: OptionsProps["dispatch"];
  onEdit: () => void;
}) {
  const locked = active || !pro;
  return (
    <span className="schedule-actions">
      <ExscindToggle
        pressed={schedule.enabled}
        label={`启用排期 ${schedule.id}`}
        disabled={locked}
        onChange={(enabled) => {
          void dispatch({
            type: "update-schedule",
            schedule: { ...schedule, enabled },
          });
        }}
      />
      <button type="button" className="action-btn" disabled={locked} onClick={onEdit}>
        编辑
      </button>
      <button
        type="button"
        className="action-btn is-danger"
        disabled={locked}
        onClick={() => void dispatch({ type: "delete-schedule", scheduleId: schedule.id })}
      >
        删除
      </button>
    </span>
  );
}

function IntentPanel({ snapshot, dispatch }: { snapshot: PublicSnapshot; dispatch: OptionsProps["dispatch"] }) {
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
    if (!result.error) setSavedTip("已保存");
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
      <h1>意图防火墙</h1>
      <div className="row-line">
        <div>
          <strong>L1 本地引擎</strong>
          <p className="subline">默认开启，0ms。URL、标题与首屏摘要留在这台设备上。</p>
        </div>
        <span className="badge">已启用</span>
      </div>
      <div className="row-line">
        <div>
          <strong>L2 远程 BYOK / 本地 Ollama</strong>
          <p className="subline">默认关闭。远程端点只在 L1 无法直接判定时调用。</p>
        </div>
        <ExscindToggle
          pressed={snapshot.settings.byokEnabled}
          label="远程 BYOK"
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
          本地运行，内容不离开这台电脑。
        </p>
      ) : (
        <label className="check">
          <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
          <span>
            我确认外发字段只包括当前专注目标、去除查询参数的域名与路径、标题、meta description，以及不超过 500 字的首屏纯文本。不发送 Cookie、URL 参数、表单、历史或完整 HTML。
          </span>
        </label>
      )}
      <label className="block">
        端点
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
          <option value="off">关闭</option>
          <option value="openai">OpenAI 兼容</option>
          <option value="deepseek">DeepSeek</option>
          <option value="ollama">本地 Ollama</option>
        </select>
      </label>
      <label className="block">
        地址
        <input className="field" value={endpoint} onChange={(event) => setEndpoint(event.target.value)} placeholder="https://api.example.com/v1/chat/completions" />
      </label>
      <label className="block">
        密钥
        <input className="field" type="password" value={apiKey} onChange={(event) => setApiKey(event.target.value)} autoComplete="off" />
      </label>
      <div className="intent-row" style={{ marginTop: 16 }}>
        <button type="button" className="btn-line" onClick={() => void saveByok()}>
          保存边界
        </button>
        <button
          type="button"
          className="btn-line"
          disabled={provider === "off"}
          onClick={() => void runTest()}
        >
          测试连接
        </button>
      </div>
      {savedTip ? <p className="sage hint-banner">{savedTip}</p> : null}
      {testNote ? <p className={testOk ? "sage hint-banner" : "ochre"}>{testNote}</p> : null}
    </section>
  );
}

function LicensePanel({ snapshot, dispatch }: { snapshot: PublicSnapshot; dispatch: OptionsProps["dispatch"] }) {
  const site = webBaseUrl();
  if (isPublicBeta()) {
    return (
      <section>
        <h1>授权与设备</h1>
        <p className="lede">{PUBLIC_BETA_LABEL_ZH}</p>
        <p className="subline">{PUBLIC_BETA_LABEL_EN}</p>
        <p className="lede">当前全部本地能力均可免费使用。周期排期、无限次 L1、BYOK、终身账本和导出留在这台设备上。</p>
        {site.length > 0 ? (
          <p style={{ marginTop: 16 }}>
            <a className="linkish" href={`${site}/#pricing`} target="_blank" rel="noreferrer">
              查看 Pro 早鸟买断与年付方案 →
            </a>
          </p>
        ) : null}
      </section>
    );
  }
  return <PaidLicensePanel snapshot={snapshot} dispatch={dispatch} />;
}

function PaidLicensePanel({ snapshot, dispatch }: { snapshot: PublicSnapshot; dispatch: OptionsProps["dispatch"] }) {
  const [region, setRegion] = useState<LicenseRegion>(snapshot.license.region);
  const [code, setCode] = useState("");
  const tierLabel =
    snapshot.license.tier === "pro_ai" ? "Pro AI" : snapshot.license.tier === "pro" ? "Pro" : "免费版";
  return (
    <section>
      <h1>授权与设备</h1>
      <div className="durations">
        <button type="button" className="chip" aria-pressed={region === "cn"} onClick={() => setRegion("cn")}>
          中国大陆
        </button>
        <button type="button" className="chip" aria-pressed={region === "global"} onClick={() => setRegion("global")}>
          Global
        </button>
      </div>
      <label className="block">
        激活码
        <input className="field" value={code} onChange={(event) => setCode(event.target.value)} autoComplete="off" />
      </label>
      <button
        type="button"
        className="btn-primary"
        style={{ width: "auto", marginTop: 16, padding: "0 18px" }}
        onClick={() => void dispatch({ type: "activate-license", code, region })}
      >
        激活
      </button>
      <div className="metrics" style={{ marginTop: 20 }}>
        <div className="metric">
          <span>当前授权层级</span>
          <strong style={{ fontSize: 22 }}>{tierLabel}</strong>
        </div>
        <div className="metric">
          <span>已绑定设备</span>
          <strong className="mono">{snapshot.license.devices.length} / 3</strong>
        </div>
        <div className="metric">
          <span>30 天可解绑</span>
          <strong className="mono">{snapshot.license.unbindsRemaining}</strong>
        </div>
      </div>
      {isProTier(snapshot.license.tier) ? (
        <p style={{ marginTop: 16 }}>
          <span className="badge">Pro+ 终身 5 折资格（$14.5/年）</span>
        </p>
      ) : null}
      <div style={{ marginTop: 8 }}>
        {snapshot.license.devices.map((device) => (
          <div key={`${device.deviceId}:${device.label}:${device.lastActiveDate}`} className="row-line">
            <span>
              {device.label}
              <span className="subline"> {device.lastActiveDate}</span>
            </span>
            <button
              type="button"
              className="linkish"
              disabled={device.current || device.deviceId.length === 0 || snapshot.license.unbindsRemaining <= 0}
              onClick={() => void dispatch({ type: "unbind-device", deviceId: device.deviceId })}
            >
              {device.current ? "本机" : "解绑旧设备"}
            </button>
          </div>
        ))}
      </div>
      {snapshot.license.lastError ? <p className="ochre">{snapshot.license.lastError}</p> : null}
    </section>
  );
}

function PrivacyPanel({ snapshot, dispatch }: { snapshot: PublicSnapshot; dispatch: OptionsProps["dispatch"] }) {
  const pro = localPro(snapshot.license.tier);
  const site = webBaseUrl();
  return (
    <section>
      <h1>隐私边界</h1>
      <p className="lede">浏览记录、专注目标与 50/150 字原文默认不离开这台设备。下面只列出可以主动打开的联网口。</p>
      {site.length > 0 ? (
        <p className="subline">
          <a href={`${site}/privacy`}>零上传隐私说明</a>
        </p>
      ) : null}
      <div className="wire">
        <p>只读规则 JSON，不携带浏览或行为数据。</p>
        <p>临时暂停反馈默认关闭，勾选后只发送域名、页面类型、规则编号、版本、temp_pause 与 dayBucket。</p>
        <p>远程 BYOK 默认关闭，请求体经过脱敏。本地 Ollama 按本地处理。</p>
        <p>Pro+ 同步只在端到端加密初始化之后传输规则、排期与按日汇总，不传原文。</p>
      </div>
      <div className="card-row" style={{ marginTop: 20 }}>
        <p style={{ margin: 0 }}>全网净化（Pro，可选主机权限）</p>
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
          {snapshot.settings.allSitesOptIn ? "已选择" : "启用可选权限"}
        </button>
      </div>
      <div className="card-row" style={{ marginTop: 16 }}>
        <p style={{ margin: 0 }}>主题</p>
        <span className="durations" style={{ margin: 0 }}>
          {(["auto", "light", "dark"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              className="chip"
              aria-pressed={snapshot.settings.themeMode === mode}
              onClick={() => void dispatch({ type: "set-theme", themeMode: mode })}
            >
              {mode === "auto" ? "自动" : mode === "light" ? "日间" : "夜间"}
            </button>
          ))}
        </span>
      </div>
      {!isPublicBeta() ? (
        <div className="card-row" style={{ marginTop: 16 }}>
          <p style={{ margin: 0 }}>Pro+ 端到端同步</p>
          <ExscindToggle
            pressed={snapshot.license.proPlusSyncEnabled}
            label="Pro+ 同步"
            onChange={(enabled) => void dispatch({ type: "set-sync", enabled })}
          />
        </div>
      ) : null}
    </section>
  );
}

const GUIDE_CARDS = [
  {
    id: "purify",
    title: "1. 六站首帧净化与 15 分钟安全阀",
    desc: "已预设覆盖 B 站、YouTube、知乎、X、小红书与抖音：隐藏瀑布流与热榜，保留搜索框与关注入口。需要临时看原页面时，点弹窗底部的「暂停 15 分钟」或静默卡片按钮即可自动恢复。",
    target: "sites" as const,
    cta: "前往站点与场景细调",
  },
  {
    id: "douyin",
    title: "2. 抖音整屏静默 & 防滑切",
    desc: "抖音保留顶部搜索与左侧「关注」「朋友」「我的」，整屏静默并隐藏精选/推荐/AI抖音/短剧/小游戏/下载APP；在关注、朋友、视频与直播间禁止滚轮及方向键翻页，评论与弹幕列表仍可独立滚动。",
    target: "sites" as const,
    cta: "查看抖音场景开关",
  },
  {
    id: "lock",
    title: "3. 专注锁、排期与冷静期",
    desc: "在工具栏弹窗一键开启 25/45/60 分钟专注锁，或在排期面板设置工作日/深夜自动锁定。提前解锁需亲手写完 50/150 字反思并经历 60 秒前台冷静期（切走窗口会暂停计时）。",
    target: "schedule" as const,
    cta: "配置专注排期",
  },
  {
    id: "intent",
    title: "4. 意图防火墙与本地注意力账本",
    desc: "上网前在弹窗写明任务目标，偏离到娱乐内容时会收到温和提醒；所有专注时长、拦截次数与反思仅存于本地，可在账本导出 JSON/CSV 或复制本周战报。",
    target: "intent" as const,
    cta: "设置意图边界",
  },
] as const;

function GuidePanel({ onOpen }: { onOpen: (section: SectionId) => void }) {
  const onboardingUrl =
    typeof chrome !== "undefined" && chrome.runtime?.getURL
      ? chrome.runtime.getURL("onboarding.html")
      : "onboarding.html";

  return (
    <section aria-label="新手指南">
      <div className="panel-header">
        <h1 className="panel-title">新人使用指南</h1>
        <p className="panel-desc">
          3 分钟摸清 Exscind 剔刃的核心用法：不封死网站，只把算法噪音移出视野，同时用温和摩擦护住你的注意力。
        </p>
      </div>

      <div className="scene-grid" style={{ marginTop: 16 }}>
        {GUIDE_CARDS.map((card) => (
          <div key={card.id} className="scene-card" style={{ alignItems: "flex-start", flexDirection: "column", gap: 12 }}>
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
            <span className="card-kicker">ONBOARDING & DOCS</span>
            <h2 className="card-title">推荐起步清单 & 快速入口</h2>
            <p className="muted">
              首次建议在浏览器扩展「详情」打开「允许在无痕模式下运行」并固定工具栏图标；也可以随时重看引导或前往官网沙盒与文档。
            </p>
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 12 }}>
          <button type="button" className="btn-line" onClick={() => onOpen("ledger")}>
            查看注意力账本
          </button>
          <a className="btn-line" href={onboardingUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center" }}>
            重新查看 3 步安装引导
          </a>
          <a className="btn-line" href={officialSiteUrl()} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center" }}>
            访问 Exscind 官网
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

function FeedbackPanel() {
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
      : "1.4.0";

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
      setStatus({ type: "err", text: "请至少填写 2 个字的简要描述。" });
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
        setStatus({ type: "ok", text: `已收到，反馈编号 ${body.id}` });
      } else if (response.status === 429 || body?.errorCode === "RATE_LIMITED") {
        setStatus({ type: "err", text: "提交过于频繁，请 1 小时后再试或前往 GitHub 提交截图。" });
      } else {
        setStatus({ type: "err", text: "暂时未能送达反馈服务，请稍后重试或附截图提交 GitHub Issue。" });
      }
    } catch {
      setStatus({ type: "err", text: "网络不可用或服务未响应，请稍后重试或通过 GitHub 提交。" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label="体验反馈">
      <div className="panel-header">
        <h1 className="panel-title">5 秒脱敏体验反馈</h1>
        <p className="panel-desc">
          遇到推荐/广告漏网、正常按钮被误藏或有体验建议，直接在这里提交；不附带 Cookie、完整网址或账号身份。
        </p>
      </div>

      <form className="card" style={{ marginTop: 16 }} onSubmit={(e) => void submitFeedback(e)}>
        <div className="scene-grid">
          <label className="field-block">
            <span className="field-label">问题类型</span>
            <select
              aria-label="问题类型"
              className="field"
              value={kind}
              onChange={(e) => setKind(e.target.value as FeedbackKind)}
            >
              <option value="leak">漏网：仍有推荐 / 广告 / 翻页</option>
              <option value="false_positive">误杀：正常功能被隐藏</option>
              <option value="ux_suggestion">体验建议</option>
            </select>
          </label>
          <label className="field-block">
            <span className="field-label">所属平台</span>
            <select
              aria-label="所属平台"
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
                  {SITE_LABELS[id].name}
                </option>
              ))}
              <option value="other">其他平台 / 扩展自身</option>
            </select>
          </label>
        </div>

        <label className="field-block" style={{ marginTop: 12 }}>
          <span className="field-label">页面路由标识（不含 URL 参数）</span>
          <input
            aria-label="页面路由标识"
            className="field mono"
            value={route}
            maxLength={80}
            onChange={(e) => setRoute(e.target.value)}
          />
        </label>

        <label className="field-block" style={{ marginTop: 12 }}>
          <span className="field-label">具体表现或建议（2–400 字）</span>
          <textarea
            aria-label="具体表现或建议"
            className="field"
            rows={4}
            maxLength={400}
            placeholder="例如：抖音左上角“短剧”按钮隐藏后留下空白灰块，或某页滚轮仍可切视频…"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </label>

        <div className="wire" style={{ marginTop: 12 }}>
          <p className="mono" style={{ margin: 0, fontSize: 12 }}>
            将发送的脱敏字段：{JSON.stringify({ kind: previewPayload.kind, site: previewPayload.site, route: previewPayload.route, extensionVersion: extVersion })}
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
            {busy ? "发送中…" : "提交脱敏反馈"}
          </button>
          <a
            className="btn-line"
            href="https://github.com/ouyangzhuowu-afk/Exscind/issues/new/choose"
            target="_blank"
            rel="noopener noreferrer"
            style={{ textDecoration: "none", display: "inline-flex", alignItems: "center" }}
          >
            需附截图？前往 GitHub 模板提交 →
          </a>
        </div>
      </form>
    </section>
  );
}

