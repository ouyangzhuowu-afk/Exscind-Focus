import { useState } from "react";
import type { SiteId } from "@aegis/core";
import { isFocusLocked, zhCN } from "@aegis/core";
import { classifyUrl, presetSiteOrder } from "@aegis/rules";
import type { ExtRequest } from "../../shared/messages";
import type { PublicSnapshot } from "../../shared/model";
import { todayEntry } from "../../shared/model";
import { normalizePage } from "../../shared/feedback";
import { formatHms } from "../../shared/format";
import { ExscindToggle } from "../../ui/Toggle";
import { Wordmark } from "../../ui/BladeMark";
import { IconEnter, IconLedger, IconSettings } from "../../ui/icons";
import { isPublicBeta, PUBLIC_BETA_LABEL_EN, PUBLIC_BETA_LABEL_ZH } from "../../shared/release";

const SITE_LABEL: Record<SiteId, string> = {
  bilibili: "B站",
  youtube: "YouTube",
  zhihu: "知乎",
  x: "X",
  xiaohongshu: "小红书",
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
  onUnlock,
}: PopupViewProps) {
  const [minutes, setMinutes] = useState<25 | 45 | 60>(25);
  const [goal, setGoal] = useState("");
  const [sitesOpen, setSitesOpen] = useState(false);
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
        <span className={active ? "capsule on" : "capsule"}>{capsule}</span>
      </header>
      {error ? (
        <p className="error-bar" role="alert">
          {error}
        </p>
      ) : null}
      {isPublicBeta() ? (
        <p className="beta-tag">
          {PUBLIC_BETA_LABEL_ZH}
          <span className="subline"> {PUBLIC_BETA_LABEL_EN}</span>
        </p>
      ) : null}
      <div className="stack">
        <section className="card">
          <div className="card-row">
            <div>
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
          <button
            type="button"
            className="site-manage"
            aria-expanded={sitesOpen}
            onClick={() => setSitesOpen((open) => !open)}
          >
            管理 5 个站点
          </button>
          {sitesOpen ? (
            <ul className="site-list">
              {presetSiteOrder.map((site) => (
                <li key={site} className="site-row">
                  <span>{SITE_LABEL[site]}</span>
                  <ExscindToggle
                    pressed={snapshot.settings.enabledSites.includes(site)}
                    label={SITE_LABEL[site]}
                    onChange={() =>
                      dispatch({
                        type: "save-sites",
                        sites: toggleSite(snapshot.settings.enabledSites, site),
                      })
                    }
                  />
                </li>
              ))}
            </ul>
          ) : null}
        </section>
        <section className={locked ? "card locked" : "card"}>
          <h2>专注锁</h2>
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
                开启专注锁
              </button>
            </>
          )}
        </section>
        <section className="card">
          {snapshot.intentActive ? (
            <div className="intent-active">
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
                <IconEnter />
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
          <button type="button" className="icon-btn" aria-label="注意力账本" onClick={onLedger}>
            <IconLedger />
          </button>
          <button type="button" className="icon-btn" aria-label="设置" onClick={onSettings}>
            <IconSettings />
          </button>
        </span>
      </footer>
    </div>
  );
}