import { useState } from "react";
import type { CopyLocale } from "@aegis/core";
import { SUPPORT_EMAIL } from "../copy/landing";
import { APP_VERSION, supportEmail } from "../lib/release";
import { apiBase } from "../lib/unbind";
import { ModalShell } from "./ModalShell";

type FeedbackKind = "leak" | "false_positive" | "ux_suggestion";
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

interface FeedbackDrawerProps {
  readonly open: boolean;
  readonly locale: CopyLocale;
  readonly onClose: () => void;
}

const COPY = {
  zh: {
    title: "5 秒快速反馈（不传隐私）",
    close: "关闭",
    backdrop: "关闭反馈窗口",
    subtitle: "不传账号、Cookie 或个人完整网址，只发送你选的平台、页面位置和反馈内容。想附截图可直接发邮件给我们。",
    kindLabel: "问题类型",
    kinds: {
      leak: "没藏干净：还看得到推荐 / 广告 / 连播",
      false_positive: "藏过头了：需要用的按钮不见了",
      ux_suggestion: "产品改进建议",
    },
    siteLabel: "所属平台",
    sites: {
      douyin: "抖音",
      bilibili: "B 站",
      youtube: "YouTube",
      zhihu: "知乎",
      x: "X",
      xiaohongshu: "小红书",
      reddit: "Reddit",
      instagram: "Instagram",
      linkedin: "LinkedIn",
      tiktok: "TikTok",
      other: "官网 / 安装 / 其他",
    },
    routeLabel: "所在页面位置（不含个人网址）",
    messageLabel: "具体问题或建议（2–400 字）",
    placeholder: "例如：抖音关注页某个按钮被挡住了，或者安装某一步没看懂…",
    tooShort: "请至少输入 2 个字，让我们知道具体情况。",
    sending: "提交中…",
    submit: "提交反馈",
    emailCta: "需要发截图？发邮件给支持邮箱",
    sent: (id: string) => `已收到你的反馈（编号 ${id}），非常感谢！`,
    offline: "当前处于本地预览模式，没有连接反馈服务器，你可以直接通过下方支持邮箱联系我们。",
    rateLimited: "提交太频繁啦，请过 1 小时再试，或通过下方支持邮箱联系我们。",
    failed: "暂时没能连上反馈服务，请稍后重试或通过下方支持邮箱联系我们。",
  },
  en: {
    title: "Quick Private Feedback",
    close: "Close",
    backdrop: "Close feedback drawer",
    subtitle: "We never collect cookies, personal URLs, or account info—only the site, page area, and your note. Email us if you'd like to attach screenshots.",
    kindLabel: "What happened?",
    kinds: {
      leak: "Missed something: recommendations / ads still show",
      false_positive: "Hid too much: a button I need disappeared",
      ux_suggestion: "Feature or wording idea",
    },
    siteLabel: "Website",
    sites: {
      douyin: "Douyin",
      bilibili: "Bilibili",
      youtube: "YouTube",
      zhihu: "Zhihu",
      x: "X",
      xiaohongshu: "Xiaohongshu",
      reddit: "Reddit",
      instagram: "Instagram",
      linkedin: "LinkedIn",
      tiktok: "TikTok",
      other: "Website / Install / Other",
    },
    routeLabel: "Page area (no personal link)",
    messageLabel: "Your note (2–400 chars)",
    placeholder: "e.g., A button next to Search disappeared on Douyin, or an install step wasn't clear...",
    tooShort: "Please enter at least 2 characters.",
    sending: "Sending...",
    submit: "Send feedback",
    emailCta: "Attach screenshot via email",
    sent: (id: string) => `Received (ref ${id}). Thank you for helping make Exscind Focus better!`,
    offline: "Feedback service isn't active in this local preview — you can email support below.",
    rateLimited: "Too many messages right now — please wait an hour or email support below.",
    failed: "Could not reach the feedback service right now — please try again or email support below.",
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
          extensionVersion: APP_VERSION,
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
    <ModalShell
      open={open}
      titleId="feedback-drawer-title"
      title={t.title}
      closeLabel={t.close}
      backdropLabel={t.backdrop}
      onClose={onClose}
    >
      <p className="mt-2.5 text-[13px] leading-relaxed text-slate-600">{t.subtitle}</p>

      <form className="mt-4 space-y-3" onSubmit={(e) => void onSubmit(e)}>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-[12px] font-medium text-slate-600">{t.kindLabel}</span>
            <select
              aria-label={t.kindLabel}
              value={kind}
              onChange={(e) => setKind(e.target.value as FeedbackKind)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-[13px] text-[#111318] outline-none focus:border-teal-500 focus:bg-white"
            >
              {(Object.keys(t.kinds) as FeedbackKind[]).map((key) => (
                <option key={key} value={key}>
                  {t.kinds[key]}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-[12px] font-medium text-slate-600">{t.siteLabel}</span>
            <select
              aria-label={t.siteLabel}
              value={site}
              onChange={(e) => {
                const nextSite = e.target.value as FeedbackSite;
                setSite(nextSite);
                setRoute(`${nextSite === "other" ? "web" : nextSite}.home`);
              }}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-[13px] text-[#111318] outline-none focus:border-teal-500 focus:bg-white"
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
          <span className="text-[12px] font-medium text-slate-600">{t.routeLabel}</span>
          <input
            aria-label={t.routeLabel}
            value={route}
            maxLength={80}
            onChange={(e) => setRoute(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 font-mono text-[12.5px] text-[#111318] outline-none focus:border-teal-500 focus:bg-white"
          />
        </label>

        <label className="block">
          <span className="text-[12px] font-medium text-slate-600">{t.messageLabel}</span>
          <textarea
            aria-label={t.messageLabel}
            rows={4}
            maxLength={400}
            placeholder={t.placeholder}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-[13px] text-[#111318] outline-none placeholder:text-slate-400 focus:border-teal-500 focus:bg-white"
          />
        </label>

        {status ? (
          <p
            role="status"
            className={`text-[13px] font-medium ${status.type === "ok" ? "text-teal-700" : "text-amber-700"}`}
          >
            {status.text}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={busy}
            className="btn-tactile inline-flex h-10 items-center rounded-full bg-[#111318] px-5 text-[13px] font-medium text-white hover:bg-[#272B36] disabled:opacity-50"
          >
            {busy ? t.sending : t.submit}
          </button>
          <a
            href={`mailto:${supportEmail() ?? SUPPORT_EMAIL}?subject=${encodeURIComponent("Exscind Focus Feedback")}`}
            className="text-[12.5px] text-slate-600 underline-offset-4 hover:text-[#111318] hover:underline"
          >
            {t.emailCta}
          </a>
        </div>
      </form>
    </ModalShell>
  );
}
