import type { CopyLocale } from "@aegis/core";
import { ArrowRight, Layers, Lock, ShieldCheck } from "lucide-react";
import type { LandingCopy } from "../copy/landing";
import type { ClientDevice } from "../lib/device";
import { chromeStoreUrl, edgeStoreUrl } from "../lib/release";
import { DenoiseSandbox } from "./DenoiseSandbox";
import { InstallAction, installCtaLabel } from "./InstallAction";
import { FadeUp } from "./MotionPrimitives";

interface HeroProps {
  readonly copy: LandingCopy;
  readonly locale: CopyLocale;
  readonly device: ClientDevice;
  readonly onOpenInstall: () => void;
}

const VALUE_PILLARS = {
  zh: [
    {
      icon: Layers,
      eyebrow: "0ms 首帧净化",
      title: "打开瞬间即安静",
      body: "在页面绘制前就藏起 10 大平台推荐流与热榜，不闪屏，搜索与关注完整保留。",
    },
    {
      icon: Lock,
      eyebrow: "短视频防滑切",
      title: "锁住连播，留住评论",
      body: "YouTube Shorts 自动转普通横屏播放器；抖音、TikTok 与 Reels 锁滚轮不挡评论区。",
    },
    {
      icon: ShieldCheck,
      eyebrow: "冷静专注锁",
      title: "给冲动加一分钟缓冲",
      body: "想提前关闭保护时先亲手写满 50 字理由并静等 60 秒，所有记录 100% 留在本机。",
    },
  ],
  en: [
    {
      icon: Layers,
      eyebrow: "0ms Before First Paint",
      title: "Quiet the instant pages open",
      body: "Strips home feeds, trends, and sidebars across 10 platforms at document_start while keeping Search and Subscriptions.",
    },
    {
      icon: Lock,
      eyebrow: "Short-Video Guardrails",
      title: "Stop swipes, keep comments",
      body: "Redirects YouTube Shorts to normal watch players and locks wheel skipping on TikTok, Reels, and Douyin.",
    },
    {
      icon: ShieldCheck,
      eyebrow: "Mindful Focus Lock",
      title: "One calm minute before impulse",
      body: "Early unlock requires 50 typed chars and a 60s active-tab pause. Every preference and note stays on your device.",
    },
  ],
} as const;

export function Hero({ copy, locale, device, onOpenInstall }: HeroProps) {
  const isZh = locale === "zh-CN";
  const ctaLabel = installCtaLabel(copy, device, false);
  const pillars = isZh ? VALUE_PILLARS.zh : VALUE_PILLARS.en;

  return (
    <section className="relative bg-white">
      <div className="mx-auto w-full max-w-[1160px] px-5 pb-20 pt-14 sm:px-8 sm:pb-24 sm:pt-20">
        {/* Centered, Sider-level airy Hero Header */}
        <div className="mx-auto max-w-[820px] text-center">
          {isZh ? (
            <h1 className="hero-title text-[#111318]">
              {copy.hero.titleLead.includes("，") ? (
                <>
                  <span>{copy.hero.titleLead.slice(0, copy.hero.titleLead.indexOf("，") + 1)}</span>
                  <span className="inline-block text-teal-700">
                    {copy.hero.titleLead.slice(copy.hero.titleLead.indexOf("，") + 1)}
                  </span>
                </>
              ) : (
                copy.hero.titleLead
              )}
            </h1>
          ) : (
            <h1 className="hero-title text-[#111318]">
              <span>{copy.hero.titleLead} </span>
              <span className="font-editorial italic font-normal text-teal-700">
                {copy.hero.titleAccent}
              </span>
            </h1>
          )}

          <p className="mx-auto mt-5 max-w-[620px] text-[16px] leading-[1.75] text-slate-600 sm:text-[17px]">
            {copy.hero.subtitle}
          </p>

          <div id="install" className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <InstallAction
              label={ctaLabel}
              device={device}
              onOpen={onOpenInstall}
              className="btn-tactile inline-flex h-12 items-center justify-center rounded-full bg-[#111318] px-7 text-[14.5px] font-medium text-white shadow-[0_12px_28px_-10px_rgba(17,19,24,0.45)] hover:bg-[#272B36]"
            />
            <a
              href="#method"
              className="btn-tactile inline-flex h-12 items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-6 text-[14.5px] font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-[#111318]"
            >
              <span>{copy.hero.focus}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <p className="mt-3.5 text-[13px] text-slate-500">{copy.hero.trustLine}</p>

          {/* Compact 4-item scannable proof strip */}
          <div className="mx-auto mt-8 grid max-w-[660px] grid-cols-2 gap-y-4 border-t border-slate-200/80 pt-6 sm:grid-cols-4 sm:gap-x-6">
            <div className="text-center">
              <p className="text-[16px] font-semibold tracking-tight text-[#111318]">
                {isZh ? "10 大平台" : "10 Platforms"}
              </p>
              <p className="mt-0.5 text-[12px] text-slate-500">
                {isZh ? "B 站 · YouTube · 抖音等" : "YouTube · X · Reddit & more"}
              </p>
            </div>
            <div className="text-center">
              <p className="font-mono text-[16px] font-semibold tracking-tight text-[#111318]">
                {isZh ? "0ms 闪屏" : "0ms Flash"}
              </p>
              <p className="mt-0.5 text-[12px] text-slate-500">
                {isZh ? "首帧绘制前即隐藏" : "Hidden before first paint"}
              </p>
            </div>
            <div className="text-center">
              <p className="text-[16px] font-semibold tracking-tight text-[#111318]">
                <a
                  href={chromeStoreUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-slate-300 underline-offset-4 transition-colors hover:text-teal-700 hover:decoration-teal-600"
                >
                  Chrome
                </a>
                <span className="mx-1 text-slate-300">/</span>
                <a
                  href={edgeStoreUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-slate-300 underline-offset-4 transition-colors hover:text-teal-700 hover:decoration-teal-600"
                >
                  Edge
                </a>
              </p>
              <p className="mt-0.5 text-[12px] text-slate-500">
                {isZh ? "双官方商店已上架" : "Live on both stores"}
              </p>
            </div>
            <div className="text-center">
              <p className="text-[16px] font-semibold tracking-tight text-[#111318]">
                {isZh ? "100% 本地" : "100% Local"}
              </p>
              <p className="mt-0.5 text-[12px] text-slate-500">
                {isZh ? "零账号 · 零记录上传" : "Zero history uploads"}
              </p>
            </div>
          </div>
        </div>

        {/* Soft Diffused Mist-Teal Stage framing the interactive light browser */}
        <div className="airy-hero-stage mt-12 rounded-[26px] p-3 sm:mt-14 sm:rounded-[32px] sm:p-6 md:p-8">
          <DenoiseSandbox copy={copy} locale={locale} />
        </div>

        {/* Calm 3-pillar summary strip (Sider-style soft neutral cards) */}
        <FadeUp className="mt-16 sm:mt-20">
          <div className="grid gap-5 md:grid-cols-3">
            {pillars.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="rounded-[24px] bg-[#F7F8FA] p-7 transition-colors hover:bg-[#F2F5F8]"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-teal-700 shadow-xs ring-1 ring-slate-900/[0.06]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="mt-5 font-mono text-[11.5px] font-medium uppercase tracking-[0.06em] text-teal-700">
                    {item.eyebrow}
                  </p>
                  <h2 className="mt-1.5 text-[19px] font-semibold tracking-tight text-[#111318]">
                    {item.title}
                  </h2>
                  <p className="mt-2.5 text-[14.5px] leading-[1.7] text-slate-600">{item.body}</p>
                </article>
              );
            })}
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
