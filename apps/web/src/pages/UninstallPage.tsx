import { useState } from "react";
import type { CopyLocale } from "@aegis/core";
import { ChromeMark, EdgeMark } from "../components/BrowserIcons";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { SUPPORT_EMAIL, type LandingCopy } from "../copy/landing";
import type { ClientDevice } from "../lib/device";
import { APP_VERSION, chromeStoreUrl, edgeStoreUrl, supportEmail } from "../lib/release";
import { apiBase } from "../lib/unbind";

type UninstallReasonId =
  | "not_clean"
  | "broke_ui"
  | "free_limit"
  | "too_expensive"
  | "focus_lock"
  | "other";

type FeedbackSite =
  | "bilibili"
  | "youtube"
  | "zhihu"
  | "x"
  | "xiaohongshu"
  | "douyin"
  | "reddit"
  | "instagram"
  | "linkedin"
  | "tiktok"
  | "other";

export interface UninstallPageProps {
  readonly locale: CopyLocale;
  readonly copy: LandingCopy;
  readonly device: ClientDevice;
  readonly onLocale: (locale: CopyLocale) => void;
  readonly onOpenInstall: () => void;
  readonly onOpenFeedback: () => void;
  readonly onUnbind: () => void;
  readonly onRedeem: () => void;
  readonly onNavigate: (pathname: string) => void;
  readonly showUnbind: boolean;
}

interface ReasonOption {
  readonly id: UninstallReasonId;
  readonly label: string;
}

const SITE_OPTIONS: Record<CopyLocale, readonly { id: FeedbackSite; label: string }[]> = {
  "zh-CN": [
    { id: "bilibili", label: "B 站" },
    { id: "youtube", label: "YouTube" },
    { id: "zhihu", label: "知乎" },
    { id: "x", label: "X" },
    { id: "xiaohongshu", label: "小红书" },
    { id: "douyin", label: "抖音" },
    { id: "reddit", label: "Reddit" },
    { id: "instagram", label: "Instagram" },
    { id: "linkedin", label: "LinkedIn" },
    { id: "tiktok", label: "TikTok" },
    { id: "other", label: "其他" },
  ],
  "en-US": [
    { id: "youtube", label: "YouTube" },
    { id: "x", label: "X" },
    { id: "reddit", label: "Reddit" },
    { id: "instagram", label: "Instagram" },
    { id: "linkedin", label: "LinkedIn" },
    { id: "tiktok", label: "TikTok" },
    { id: "bilibili", label: "Bilibili" },
    { id: "zhihu", label: "Zhihu" },
    { id: "xiaohongshu", label: "Xiaohongshu" },
    { id: "douyin", label: "Douyin" },
    { id: "other", label: "Other" },
  ],
};

const COPY = {
  zh: {
    backHome: "← 回到首页",
    eyebrow: "10 秒快速反馈 · 无需登录",
    title: "临走前点一下：哪一件事让你决定卸载？",
    subtitle:
      "不收集任何账号、Cookie 或浏览记录。你点选的这一个原因，会直接帮我修掉最影响体验的问题。",
    reasons: [
      { id: "not_clean", label: "推荐没藏干净（还能看到推荐流 / 热榜 / 短视频）" },
      { id: "broke_ui", label: "挡到了正常要用的按钮或页面功能" },
      { id: "free_limit", label: "免费版 1 个网站不够用" },
      { id: "too_expensive", label: "Pro 付费版价格超出预算" },
      { id: "focus_lock", label: "专注锁太严，或暂时没用上" },
      { id: "other", label: "只是随便试试 / 其他原因" },
    ] satisfies readonly ReasonOption[],
    siteLabel: "是哪个网站没藏干净或挡到了按钮？（可选）",
    noteLabel: "想顺手补一句细节吗？（选填，最多 320 字）",
    notePlaceholder: "例如：哪个页面的推荐卡片还在，或哪个按钮被挡住了…",
    submit: "提交这 1 题反馈",
    submitting: "提交中…",
    pickFirst: "请先点选上方最符合的一项原因。",
    rateLimited: "提交太频繁啦，请过 1 小时再试，或直接发邮件告诉我们。",
    failed: "暂时没能连上反馈服务，请稍后再试或发邮件给我们。",
    doneTitle: "收到，谢谢你留下的反馈",
    doneBody:
      "我会优先排查你指出的问题。如果只是偶尔想刷一下原首页，平时不用卸载，在插件弹窗底部点「临时暂停 15 分钟」就能恢复原页面。",
    doneLocalNote: "当前是本地预览模式，你的选择已记录在本页面测试状态中。",
    reinstallChrome: "重新安装（Chrome 商店）",
    reinstallEdge: "重新安装（Edge 商店）",
    emailLink: "附截图邮件反馈",
  },
  en: {
    backHome: "← Back to home",
    eyebrow: "10-second survey · no sign-in",
    title: "Before you go: what made you uninstall?",
    subtitle:
      "We never collect cookies, accounts, or browsing history. One click tells us the exact friction to fix next.",
    reasons: [
      { id: "not_clean", label: "Feeds weren't fully hidden (recommendations or Shorts still showed)" },
      { id: "broke_ui", label: "Hid a button or broke part of a site I needed" },
      { id: "free_limit", label: "Free 1-site limit wasn't enough" },
      { id: "too_expensive", label: "Pro pricing felt too high" },
      { id: "focus_lock", label: "Focus Lock felt too strict or I didn't need it" },
      { id: "other", label: "Just trying it out / Other reason" },
    ] satisfies readonly ReasonOption[],
    siteLabel: "Which site had the issue? (optional)",
    noteLabel: "Anything specific to add? (optional, up to 320 chars)",
    notePlaceholder: "e.g. Which feed stayed visible, or which button got hidden...",
    submit: "Send 1-click feedback",
    submitting: "Sending...",
    pickFirst: "Please pick one option above first.",
    rateLimited: "Too many submissions right now. Please try again in an hour or email us.",
    failed: "Could not reach the feedback service right now. Please try again or email us.",
    doneTitle: "Thank you, feedback received",
    doneBody:
      "We read every response and prioritize the top friction points first. Tip: if you ever just want a normal feed briefly, you can click “Pause here for 15 min” at the bottom of the popup without uninstalling.",
    doneLocalNote: "Local preview mode: feedback endpoint is not configured here.",
    reinstallChrome: "Reinstall from Chrome Web Store",
    reinstallEdge: "Reinstall from Edge Add-ons",
    emailLink: "Email with screenshot",
  },
} as const;

function readExtensionVersion(): string {
  if (typeof window === "undefined") return APP_VERSION;
  try {
    const raw = (new URLSearchParams(window.location.search).get("v") ?? "").trim();
    if (/^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$/.test(raw)) return raw;
  } catch {
    // Ignore invalid search params.
  }
  return APP_VERSION;
}

export function UninstallPage({
  locale,
  copy,
  device,
  onLocale,
  onOpenInstall,
  onOpenFeedback,
  onUnbind,
  onRedeem,
  onNavigate,
  showUnbind,
}: UninstallPageProps) {
  const t = locale === "zh-CN" ? COPY.zh : COPY.en;
  const email = supportEmail() ?? SUPPORT_EMAIL;
  const homeHref = locale === "en-US" ? "/en/" : "/";
  const siteChoices = SITE_OPTIONS[locale];

  const [reason, setReason] = useState<UninstallReasonId | null>(null);
  const [site, setSite] = useState<FeedbackSite>("other");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState<{ id: string | null; offline: boolean } | null>(null);

  const needsSite = reason === "not_clean" || reason === "broke_ui";

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!reason) {
      setError(t.pickFirst);
      return;
    }
    const picked = t.reasons.find((item) => item.id === reason);
    const trimmedNote = note.trim();
    const rawMessage = trimmedNote
      ? `[${picked?.label ?? reason}] ${trimmedNote}`
      : (picked?.label ?? reason);
    const message = rawMessage.slice(0, 400);
    const base = apiBase();
    if (!base) {
      setError("");
      setSubmitted({ id: null, offline: true });
      return;
    }

    setBusy(true);
    setError("");
    try {
      const response = await fetch(`${base}/v1/feedback/report`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kind: "uninstall",
          site: needsSite ? site : "other",
          route: `uninstall.${reason}`,
          message,
          extensionVersion: readExtensionVersion(),
          clientSurface: "web",
        }),
      });
      const body = (await response.json().catch(() => null)) as
        | { ok?: boolean; id?: string; errorCode?: string }
        | null;
      if (response.ok && body?.ok && body.id) {
        setSubmitted({ id: body.id, offline: false });
      } else if (response.status === 429 || body?.errorCode === "RATE_LIMITED") {
        setError(t.rateLimited);
      } else {
        setError(t.failed);
      }
    } catch {
      setError(t.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      translate="no"
      data-theme="light"
      className="notranslate min-h-screen overflow-x-clip bg-paper text-ink"
    >
      <Navbar
        copy={copy}
        locale={locale}
        device={device}
        onLocale={onLocale}
        onOpenInstall={onOpenInstall}
        onOpenFeedback={onOpenFeedback}
        minimal
        onGoHome={() => onNavigate(homeHref)}
      />

      <main className="bg-paper">
        <div className="mx-auto w-full max-w-[760px] px-5 py-14 sm:px-8 sm:py-20">
          <a
            href={homeHref}
            onClick={(event) => {
              event.preventDefault();
              onNavigate(homeHref);
            }}
            className="text-sm font-semibold text-muted no-underline transition-colors hover:text-ink"
          >
            {t.backHome}
          </a>

          <h1 className="ink-display mt-6 text-ink">{t.title}</h1>
          <p className="mt-3 font-mono text-xs text-muted">{t.eyebrow}</p>
          <p className="mt-3 text-base leading-relaxed text-ink-2">{t.subtitle}</p>

          {submitted ? (
            <section aria-live="polite" className="ink-well mt-8 p-6 sm:p-8">
              <h2 className="text-xl font-bold text-ink">{t.doneTitle}</h2>
              {submitted.id ? (
                <p className="mt-2 font-mono text-xs font-semibold text-accent">#{submitted.id}</p>
              ) : null}
              <p className="mt-3 text-sm leading-relaxed text-ink-2">{t.doneBody}</p>
              {submitted.offline ? (
                <p className="mt-3 text-xs text-muted">{t.doneLocalNote}</p>
              ) : null}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={chromeStoreUrl()}
                  target="_blank"
                  rel="noreferrer"
                  className="ink-btn ink-btn--primary ink-btn--sm no-underline"
                >
                  <ChromeMark size={15} />
                  <span>{t.reinstallChrome}</span>
                </a>
                <a
                  href={edgeStoreUrl()}
                  target="_blank"
                  rel="noreferrer"
                  className="ink-btn ink-btn--sm no-underline"
                >
                  <EdgeMark size={15} />
                  <span>{t.reinstallEdge}</span>
                </a>
              </div>
            </section>
          ) : (
            <form className="ink-well mt-8 space-y-5 p-6 sm:p-7" onSubmit={(e) => void onSubmit(e)}>
              <div className="grid gap-2.5" role="radiogroup" aria-label={t.title}>
                {t.reasons.map((option) => {
                  const selected = reason === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => {
                        setReason(option.id);
                        setError("");
                      }}
                      className={`flex w-full items-center justify-between rounded-control border px-4 py-3.5 text-left text-sm transition-colors active:translate-y-px ${
                        selected
                          ? "border-ink bg-paper font-semibold text-ink"
                          : "border-rule bg-paper text-ink-2 hover:border-ink hover:text-ink"
                      }`}
                    >
                      <span>{option.label}</span>
                      <span
                        aria-hidden="true"
                        className={`ml-3 h-3.5 w-3.5 shrink-0 rounded-full border ${
                          selected ? "border-accent bg-accent" : "border-rule-2"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {needsSite ? (
                <div className="space-y-2 border-t border-rule pt-4">
                  <p className="text-xs font-semibold text-ink-2">{t.siteLabel}</p>
                  <div className="flex flex-wrap gap-2">
                    {siteChoices.map((choice) => {
                      const active = site === choice.id;
                      return (
                        <button
                          key={choice.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSite(choice.id)}
                          className={`rounded-control border px-3 py-1.5 text-xs font-semibold transition-colors active:translate-y-px ${
                            active
                              ? "border-ink bg-ink text-paper"
                              : "border-rule bg-paper text-ink-2 hover:border-ink hover:text-ink"
                          }`}
                        >
                          {choice.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              <label className="block">
                <span className="text-xs font-semibold text-muted">{t.noteLabel}</span>
                <input
                  type="text"
                  maxLength={320}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t.notePlaceholder}
                  className="mt-1.5 w-full rounded-control border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-muted focus:border-accent"
                />
              </label>

              {error ? (
                <p role="alert" className="text-sm font-semibold text-danger">
                  {error}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="submit"
                  disabled={busy}
                  className="ink-btn ink-btn--primary ink-btn--sm disabled:opacity-50"
                >
                  {busy ? t.submitting : t.submit}
                </button>
                <a
                  href={`mailto:${email}?subject=${encodeURIComponent("Exscind Focus Uninstall Feedback")}`}
                  className="text-xs text-muted underline decoration-rule underline-offset-4 hover:text-ink hover:decoration-accent"
                >
                  {t.emailLink}
                </a>
              </div>
            </form>
          )}
        </div>
      </main>

      <Footer
        copy={copy}
        locale={locale}
        device={device}
        onUnbind={onUnbind}
        onRedeem={onRedeem}
        onFeedback={onOpenFeedback}
        onNavigate={onNavigate}
        showUnbind={showUnbind}
      />
    </div>
  );
}
