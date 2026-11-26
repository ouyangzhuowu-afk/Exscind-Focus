import { useState } from "react";
import type { SiteId } from "@aegis/core";
import { isFocusLocked, zhCN } from "@aegis/core";
import { classifyUrl, presetSiteOrder } from "@aegis/rules";
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  Lock,
  MessageSquarePlus,
  Moon,
  Settings,
  ShieldCheck,
  ShieldOff,
  SlidersHorizontal,
  Sparkles,
  Sun,
} from "lucide-react";
import type { ExtRequest } from "../../shared/messages";
import type { PublicSnapshot } from "../../shared/model";
import { todayEntry } from "../../shared/model";
import { normalizePage } from "../../shared/feedback";
import { formatHms } from "../../shared/format";
import { SiteIcon } from "../../ui/SiteIcons";
import { ExscindToggle } from "../../ui/Toggle";
import { Wordmark } from "../../ui/BladeMark";

const SITE_LABEL: Record<SiteId, string> = {
  bilibili: "B站",
  youtube: "YouTube",
  zhihu: "知乎",
  x: "X",
  xiaohongshu: "小红书",
  douyin: "抖音",
};

export function PauseValve({
  visible,
  onConfirm,
}: {
  visible: boolean;
  onConfirm: (feedback: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState(false);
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
          {zhCN.pause.pausePage}
        </button>
      ) : (
        <div className="confirm-bar">
          <label>
            <input
              type="checkbox"
              checked={feedback}
              onChange={(event) => setFeedback(event.target.checked)}
            />
            {zhCN.pause.anonymousFeedback}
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
            {zhCN.pause.confirm}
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
  onFeedback?: () => void;
  onUnlock: () => void;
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
  onFeedback,
  onUnlock,
}: PopupViewProps) {
  const [minutes, setMinutes] = useState<25 | 45 | 60>(25);
  const [goal, setGoal] = useState("");
  const classified = classifyUrl(tabUrl);
  const locked = isFocusLocked(snapshot.focus.lock, nowMs);
  const siteOn =
    classified !== null && snapshot.settings.enabledSites.includes(classified.site);
  const page = normalizePage(tabUrl);
  const paused = page
    ? snapshot.pauses.some(
        (pause) => pause.host === page.host && pause.path === page.path && pause.untilMs > nowMs,
      )
    : false;
  const active = snapshot.settings.purificationEnabled && siteOn && !paused;
  const label = classified ? SITE_LABEL[classified.site] : "";
  const capsule = !classified
    ? "当前站点 · 默认静默"
    : paused
      ? `${label} · 本页暂停`
      : active
        ? `${label} · 净化中`
        : `${label} · 默认静默`;
  const today = todayEntry(snapshot.ledger, snapshot.today);
  const remain =
    snapshot.focus.lock.lockUntilMs === null
      ? 0
      : Math.max(0, snapshot.focus.lock.lockUntilMs - nowMs);
  const intentRemainMs =
    snapshot.intentActive && snapshot.intentEndsAtMs !== null
      ? Math.max(0, snapshot.intentEndsAtMs - nowMs)
      : 0;
  const intentRemainMinutes = intentRemainMs > 0 ? Math.max(1, Math.ceil(intentRemainMs / 60_000)) : 0;

  return (
    <div className="popup">
      <header className="topbar">
        <Wordmark />
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <span className={active ? "capsule on" : "capsule"}>{capsule}</span>
          <button
            type="button"
            className="icon-btn"
            style={{ width: 26, height: 26, borderRadius: 999 }}
            aria-label={snapshot.settings.themeMode === "light" ? "切换深色模式" : "切换浅色模式"}
            onClick={() =>
              dispatch({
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
      </header>
      {error ? (
        <p className="error-bar alert" role="alert">
          <AlertCircle className="icon-sm" />
          <span>{error}</span>
        </p>
      ) : null}
      <div className="stack">
        <section className="card">
          <div className="card-row">
            <div>
              <span className="card-kicker">
                {active ? <ShieldCheck className="icon-sm" /> : <ShieldOff className="icon-sm" />}
                <span>{classified ? `${label} · ${classified.route}` : "全站就绪"}</span>
              </span>
              <h2>剔刃净化</h2>
              <p className="subline mono">
                今日已剔除 {today.elementsHidden} 处诱饵 · 0ms 闪烁
              </p>
            </div>
            <ExscindToggle
              pressed={snapshot.settings.purificationEnabled}
              label="剔刃净化"
              onChange={(enabled) => dispatch({ type: "set-purification", enabled })}
            />
          </div>
          <div className="site-matrix">
            <div className="site-matrix-head">
              <span className="site-matrix-label">
                {presetSiteOrder.length} 平台快捷切换（{snapshot.settings.enabledSites.length}/{presetSiteOrder.length}）
              </span>
              <button
                type="button"
                className="link-subtle"
                onClick={onSites ?? onSettings}
              >
                <SlidersHorizontal className="icon-sm" />
                <span>场景细调 →</span>
              </button>
            </div>
            <div className="site-pills" role="group" aria-label="平台净化开关">
              {presetSiteOrder.map((site) => {
                const enabled = snapshot.settings.enabledSites.includes(site);
                return (
                  <button
                    key={site}
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    aria-label={SITE_LABEL[site]}
                    data-site={site}
                    data-current={classified?.site === site ? "true" : undefined}
                    className="site-pill"
                    onClick={() =>
                      dispatch({
                        type: "save-sites",
                        sites: toggleSite(snapshot.settings.enabledSites, site),
                      })
                    }
                  >
                    <SiteIcon site={site} className="icon-sm" />
                    <span>{SITE_LABEL[site]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
        <section className={locked ? "card locked" : "card"}>
          <div className="card-head">
            <div className="card-title-group">
              <span className="card-kicker">
                <Lock className="icon-sm" />
                <span>防沉迷拦截</span>
              </span>
              <h2>专注锁</h2>
            </div>
          </div>
          {locked ? (
            <div className="card-row" style={{ marginTop: 12 }}>
              <div>
                <p className="countdown mono">{formatHms(remain)}</p>
                <p className="subline">{zhCN.unlock.guardActive}</p>
              </div>
              <button type="button" className="linkish" onClick={onUnlock}>
                {zhCN.unlock.temporaryUnlock}
              </button>
            </div>
          ) : (
            <>
              <div className="durations" role="group" aria-label="专注时长">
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
                <span>开启专注锁</span>
              </button>
            </>
          )}
        </section>
        <section className="card">
          {snapshot.intentActive ? (
            <div className="intent-active">
              <span className="card-kicker">
                <Sparkles className="icon-sm" />
                <span>当前意图</span>
              </span>
              <h2>意图会话</h2>
              <p className="intent-goal">{snapshot.intentGoal}</p>
              <p className="countdown mono">{intentRemainMinutes} 分钟</p>
              <button
                type="button"
                className="btn-line"
                onClick={() =>
                  dispatch({
                    type: "intent-action",
                    action: "end",
                    host: page?.host ?? "",
                  })
                }
              >
                结束会话
              </button>
            </div>
          ) : (
            <form
              className="intent-row"
              onSubmit={(event) => {
                event.preventDefault();
                dispatch({ type: "start-intent", goal });
              }}
            >
              <input
                className="field"
                value={goal}
                placeholder={zhCN.intent.goalPlaceholder}
                onChange={(event) => setGoal(event.target.value)}
                aria-label={zhCN.intent.goalPlaceholder}
              />
              <button type="submit" className="icon-btn" aria-label="开始意图会话">
                <ArrowRight className="icon-sm" />
              </button>
            </form>
          )}
          {snapshot.freeIntentRemaining >= 0 ? (
            <p className="hint">{zhCN.intent.freeQuota(snapshot.freeIntentRemaining)}</p>
          ) : null}
        </section>
      </div>
      <footer className="footer">
        <PauseValve
          visible={!locked && active}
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
            aria-label="体验反馈"
            onClick={onFeedback ?? onSettings}
          >
            <MessageSquarePlus className="icon-sm" />
          </button>
          <button type="button" className="icon-btn" aria-label="注意力账本" onClick={onLedger}>
            <BarChart3 className="icon-sm" />
          </button>
          <button type="button" className="icon-btn" aria-label="设置" onClick={onSettings}>
            <Settings className="icon-sm" />
          </button>
        </span>
      </footer>
    </div>
  );
}