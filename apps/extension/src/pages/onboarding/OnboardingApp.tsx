import { useEffect, useState } from "react";
import type { SiteId } from "@aegis/core";
import { zhCN } from "@aegis/core";
import { ExscindToggle } from "../../ui/Toggle";
import { Wordmark } from "../../ui/BladeMark";

const SITES: readonly { id: SiteId; name: string; keeps: string }[] = [
  { id: "bilibili", name: "B 站", keeps: "保留搜索与订阅" },
  { id: "youtube", name: "YouTube", keeps: "保留搜索与订阅" },
  { id: "zhihu", name: "知乎", keeps: "保留搜索与关注" },
  { id: "x", name: "X", keeps: "保留搜索与正在关注" },
  { id: "xiaohongshu", name: "小红书", keeps: "保留搜索与收藏" },
];

interface OnboardingProps {
  incognito: boolean | null;
  onOpenIncognito: () => void;
  onFinish: (sites: SiteId[], tonight: boolean) => void;
}

export function OnboardingApp({ incognito, onOpenIncognito, onFinish }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [sites, setSites] = useState<SiteId[]>(SITES.map((site) => site.id));
  const [dailyMinutes, setDailyMinutes] = useState(60);
  const [previewOn, setPreviewOn] = useState(false);
  const [tonight, setTonight] = useState(false);
  const annualHours = Math.round((dailyMinutes * 365) / 60);
  const annualDays = (annualHours / 24).toFixed(1);

  return (
    <main className="onboard">
      <div className="onboard-wrap">
        <Wordmark />
        <p className="step-code mono" style={{ marginTop: 28 }}>
          {String(step).padStart(2, "0")} / 03
        </p>
        <div className="progress" aria-hidden="true">
          <span style={{ width: `${(step / 3) * 100}%` }} />
        </div>
        {step === 1 ? (
          <>
            <h1 className="section-title" style={{ marginTop: 28, fontSize: 22 }}>
              选择净化站点
            </h1>
            <div className="site-list">
              {SITES.map((site) => {
                const on = sites.includes(site.id);
                return (
                  <button
                    key={site.id}
                    type="button"
                    className="site-card"
                    aria-pressed={on}
                    onClick={() => {
                      setSites((current) =>
                        current.includes(site.id)
                          ? current.filter((item) => item !== site.id)
                          : [...current, site.id],
                      );
                    }}
                  >
                    <strong>{site.name}</strong>
                    <span>{site.keeps}</span>
                  </button>
                );
              })}
            </div>
            <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--aegis-border)" }}>
              <p className="subline" style={{ margin: "0 0 8px" }}>
                每天大约刷多久推荐流？
              </p>
              <div className="durations" style={{ margin: 0 }}>
                {([30, 60, 90, 120] as const).map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    className="chip"
                    aria-pressed={dailyMinutes === mins}
                    onClick={() => setDailyMinutes(mins)}
                  >
                    {mins} 分钟
                  </button>
                ))}
              </div>
              <p className="subline mono" style={{ marginTop: 10 }}>
                按此节奏，每年约被算法偷走 {annualHours} 小时（≈ {annualDays} 天）
              </p>
            </div>
          </>
        ) : null}
        {step === 2 ? (
          <>
            <h1 className="section-title" style={{ marginTop: 28, fontSize: 22 }}>
              瞬间安静
            </h1>
            <div className="preview">
              <div className="card-row">
                <p className="subline" style={{ margin: 0 }}>
                  搜索与订阅保持可用
                </p>
                <ExscindToggle pressed={previewOn} label="预览剔刃净化" onChange={setPreviewOn} />
              </div>
              <div className="noise-row" style={{ marginTop: 16 }}>
                {["推荐", "热搜", "连播"].map((label) => (
                  <div key={label} className={previewOn ? "noise is-gone" : "noise"} aria-hidden="true" />
                ))}
              </div>
              <p className="quiet-line mono">
                {previewOn ? "搜索框与你的订阅都在，其余噪声已移出视野。" : "算法噪声仍在视野里。"}
              </p>
            </div>
          </>
        ) : null}
        {step === 3 ? (
          <>
            <h1 className="section-title" style={{ marginTop: 28, fontSize: 22 }}>
              无痕保护与今晚专注锁
            </h1>
            <div className={incognito ? "incognito" : "incognito warn"}>
              {incognito ? (
                <span className="badge">{zhCN.onboarding.incognitoClosed}</span>
              ) : (
                <button type="button" className="btn-line" onClick={onOpenIncognito}>
                  {zhCN.onboarding.incognitoAllow}
                </button>
              )}
            </div>
            <div className="card-row" style={{ marginTop: 20 }}>
              <p style={{ margin: 0, fontSize: 14 }}>{zhCN.onboarding.tonightLock}</p>
              <ExscindToggle
                pressed={tonight}
                label={zhCN.onboarding.tonightLock}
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
            上一步
          </button>
          {step < 3 ? (
            <button type="button" className="btn-line" onClick={() => setStep((current) => current + 1)}>
              继续
            </button>
          ) : (
            <button type="button" className="btn-primary" style={{ width: "auto", padding: "0 18px" }} onClick={() => onFinish(sites, tonight)}>
              完成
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
