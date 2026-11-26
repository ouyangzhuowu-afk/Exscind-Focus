import { useEffect, useState } from "react";
import type { CopyLocale } from "@aegis/core";
import { REPO_URL } from "../copy/landing";
import { apiBase } from "../lib/unbind";

type FeedbackKind = "leak" | "false_positive" | "ux_suggestion";
type FeedbackSite = "bilibili" | "youtube" | "zhihu" | "x" | "xiaohongshu" | "douyin" | "other";

interface FeedbackDrawerProps {
  readonly open: boolean;
  readonly locale: CopyLocale;
  readonly onClose: () => void;
}

const COPY = {
  zh: {
    title: "5 秒脱敏体验反馈",
    close: "关闭",
    backdrop: "关闭反馈窗口",
    subtitle: "不收集 Cookie、完整网址或账号信息；仅接收平台、路由标识与文字说明。需附截图请走 GitHub 模板。",
    kindLabel: "问题类型",
    kinds: {
      leak: "漏网：仍有推荐 / 广告 / 翻页",
      false_positive: "误杀：正常功能被隐藏",
      ux_suggestion: "体验建议",
    },
    siteLabel: "所属平台",
    sites: {
      douyin: "抖音",
      bilibili: "B 站",
      youtube: "YouTube",
      zhihu: "知乎",
      x: "X",
      xiaohongshu: "小红书",
      other: "官网 / 安装 / 其他",
    },
    routeLabel: "页面路由标识（不含 URL 参数）",
    messageLabel: "具体表现或建议（2–400 字）",
    placeholder: "例如：抖音关注页某按钮隐藏异常，或安装过程中某一步遇到疑问…",
    tooShort: "请至少输入 2 个字的具体描述。",
    sending: "提交中…",
    submit: "提交脱敏反馈",
    github: "附截图 / 高级排查（GitHub Issues）",
    sent: (id: string) => `已收到脱敏反馈（编号 ${id}），感谢帮助改进。`,
    offline: "当前构建未绑定在线反馈接口，已保留脱敏摘要，可直接通过下方 GitHub 模板提交。",
    rateLimited: "提交过于频繁，请 1 小时后再试或直接通过 GitHub 提交。",
    failed: "暂时未能送达反馈服务，请稍后重试或通过 GitHub 模板提交。",
  },
  en: {
    title: "5-Second Sanitized Feedback",
    close: "Close",
    backdrop: "Close feedback drawer",
    subtitle: "No cookies, full URLs, or account IDs are ever sent — only platform, route key, and your note. Use GitHub Issues to attach screenshots.",
    kindLabel: "Category",
    kinds: {
      leak: "Leak: recommendations / ads / swipe still visible",
      false_positive: "False positive: normal UI hidden",
      ux_suggestion: "UX suggestion",
    },
    siteLabel: "Platform",
    sites: {
      douyin: "Douyin",
      bilibili: "Bilibili",
      youtube: "YouTube",
      zhihu: "Zhihu",
      x: "X",
      xiaohongshu: "Xiaohongshu",
      other: "Website / Install / Other",
    },
    routeLabel: "Route key (no URL parameters)",
    messageLabel: "Details or suggestion (2–400 chars)",
    placeholder: "e.g., A button next to Search on Douyin disappeared, or an install step was unclear...",
    tooShort: "Please enter at least 2 characters.",
    sending: "Sending...",
    submit: "Send sanitized report",
    github: "Attach screenshot via GitHub Issue",
    sent: (id: string) => `Received (ref ${id}). Thank you for helping refine Exscind.`,
    offline: "No feedback API base is configured in this build — please submit via GitHub Issue below.",
    rateLimited: "Rate limit reached; please wait 1 hour or open a GitHub Issue.",
    failed: "Unable to reach feedback service right now — please retry or use GitHub Issues.",
  },
} as const;

export function FeedbackDrawer({ open, locale, onClose }: FeedbackDrawerProps) {
  const t = locale === "zh-CN" ? COPY.zh : COPY.en;
  const [kind, setKind] = useState<FeedbackKind>("leak");
  const [site, setSite] = useState<FeedbackSite>("douyin");
  const [route, setRoute] = useState("douyin.home");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = message.trim();
    if (trimmed.length < 2) {
      setStatus({ type: "err", text: t.tooShort });
      return;
    }
    const base = apiBase();
    if (!base) {
      setStatus({ type: "err", text: t.offline });
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      const response = await fetch(`${base}/v1/feedback/report`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kind,
          site,
          route: route.trim() || `${site}.page`,
          message: trimmed,
          extensionVersion: "1.4.0",
          clientSurface: "web",
        }),
      });
      const body = (await response.json().catch(() => null)) as
        | { ok?: boolean; id?: string; errorCode?: string }
        | null;
      if (response.ok && body?.ok && body.id) {
        setMessage("");
        setStatus({ type: "ok", text: t.sent(body.id) });
      } else if (response.status === 429 || body?.errorCode === "RATE_LIMITED") {
        setStatus({ type: "err", text: t.rateLimited });
      } else {
        setStatus({ type: "err", text: t.failed });
      }
    } catch {
      setStatus({ type: "err", text: t.failed });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label={t.backdrop}
        className="absolute inset-0 bg-[#050506]/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-drawer-title"
        className="relative m-4 w-full max-w-[520px] rounded-xl border border-white/15 bg-[#0A0A0C] p-6 text-zinc-100 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="feedback-drawer-title" className="text-[18px] font-medium tracking-[-0.02em] text-white">
            {t.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-white/10 px-2.5 py-1 text-[12px] text-zinc-400 transition-colors hover:border-white/30 hover:text-white"
          >
            {t.close}
          </button>
        </div>

        <p className="mt-2.5 text-[13px] leading-relaxed text-zinc-400">{t.subtitle}</p>

        <form className="mt-4 space-y-3" onSubmit={(e) => void onSubmit(e)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-[12px] text-zinc-400">{t.kindLabel}</span>
              <select
                aria-label={t.kindLabel}
                value={kind}
                onChange={(e) => setKind(e.target.value as FeedbackKind)}
                className="mt-1 w-full rounded-md border border-white/15 bg-[#050506] px-3 py-2 text-[13px] text-zinc-100"
              >
                {(Object.keys(t.kinds) as FeedbackKind[]).map((key) => (
                  <option key={key} value={key}>
                    {t.kinds[key]}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-[12px] text-zinc-400">{t.siteLabel}</span>
              <select
                aria-label={t.siteLabel}
                value={site}
                onChange={(e) => {
                  const nextSite = e.target.value as FeedbackSite;
                  setSite(nextSite);
                  setRoute(`${nextSite === "other" ? "web" : nextSite}.home`);
                }}
                className="mt-1 w-full rounded-md border border-white/15 bg-[#050506] px-3 py-2 text-[13px] text-zinc-100"
              >
                {(Object.keys(t.sites) as FeedbackSite[]).map((key) => (
                  <option key={key} value={key}>
                    {t.sites[key]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block">
            <span className="text-[12px] text-zinc-400">{t.routeLabel}</span>
            <input
              aria-label={t.routeLabel}
              value={route}
              maxLength={80}
              onChange={(e) => setRoute(e.target.value)}
              className="mt-1 w-full rounded-md border border-white/15 bg-[#050506] px-3 py-2 font-mono text-[12.5px] text-zinc-200"
            />
          </label>

          <label className="block">
            <span className="text-[12px] text-zinc-400">{t.messageLabel}</span>
            <textarea
              aria-label={t.messageLabel}
              rows={4}
              maxLength={400}
              placeholder={t.placeholder}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1 w-full rounded-md border border-white/15 bg-[#050506] px-3 py-2 text-[13px] text-zinc-100 placeholder:text-zinc-600"
            />
          </label>

          {status ? (
            <p
              role="status"
              className={`text-[13px] ${status.type === "ok" ? "text-emerald-400" : "text-amber-300"}`}
            >
              {status.text}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex h-9 items-center rounded-full bg-white px-4 text-[13px] font-medium text-black transition-colors hover:bg-zinc-200 disabled:opacity-50"
            >
              {busy ? t.sending : t.submit}
            </button>
            <a
              href={`${REPO_URL}/issues/new/choose`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[12.5px] text-zinc-400 underline-offset-4 hover:text-white hover:underline"
            >
              {t.github}
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}
