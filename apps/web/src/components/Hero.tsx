import type { CopyLocale } from "@aegis/core";
import { Lock, Play, Search } from "lucide-react";
import type { LandingCopy } from "../copy/landing";
import type { ClientDevice } from "../lib/device";
import { chromeStoreUrl, edgeStoreUrl } from "../lib/release";
import { DenoiseSandbox } from "./DenoiseSandbox";
import { InstallAction, installCtaLabel } from "./InstallAction";
import { FadeUp, SpotlightCard } from "./MotionPrimitives";

interface HeroProps {
  readonly copy: LandingCopy;
  readonly locale: CopyLocale;
  readonly device: ClientDevice;
  readonly onOpenInstall: () => void;
}

const GEOMETRY_PILLARS = {
  zh: {
    heading: "净。稳。静。",
    cards: [
      {
        id: "purify",
        title: "首帧即净，不闪屏",
        body: "打开网页前就收起 10 大平台推荐流与热榜，搜索框、关注和收藏完整保留。",
      },
      {
        id: "shorts",
        title: "短视频防滑切，评论照常看",
        body: "YouTube Shorts 自动转横屏；抖音、TikTok 与 Reels 锁住滚轮连播，不挡评论区。",
      },
      {
        id: "lock",
        title: "写字冷静锁，给冲动一分钟",
        body: "想提前关掉保护时亲手写满 50 字理由并等 60 秒，所有记录 100% 留在本机。",
      },
    ],
  },
  en: {
    heading: "Clean. Calm. Local.",
    cards: [
      {
        id: "purify",
        title: "Hidden before first paint",
        body: "Removes home feeds, sidebars, and trending clutter across 10 sites with zero flicker while keeping Search intact.",
      },
      {
        id: "shorts",
        title: "Stop swipes, keep comments",
        body: "Redirects YouTube Shorts to normal watch pages and locks wheel skipping on TikTok, Reels, and Douyin.",
      },
      {
        id: "lock",
        title: "One calm minute before impulse",
        body: "Early unlock asks for 50 typed characters and a 60s active-tab wait. Everything stays private on your device.",
      },
    ],
  },
} as const;

export function Hero({ copy, locale, device, onOpenInstall }: HeroProps) {
  const isZh = locale === "zh-CN";
  const ctaLabel = installCtaLabel(copy, device, false);
  const pillars = isZh ? GEOMETRY_PILLARS.zh : GEOMETRY_PILLARS.en;

  return (
    <section className="hero-skylight relative">
      <div className="mx-auto w-full max-w-[1160px] px-5 pb-24 pt-16 sm:px-8 sm:pb-32 sm:pt-20">
        {/* Calibrated Apple / Arc centered Hero with tactile entrance choreography */}
        <div className="mx-auto max-w-[760px] text-center">
          {isZh ? (
            <h1 className="hero-title hero-stagger hero-stagger-1 text-[#0F1115]">
              {copy.hero.titleLead.includes("，") ? (
                <>
                  <span>{copy.hero.titleLead.slice(0, copy.hero.titleLead.indexOf("，") + 1)}</span>
                  <span className="inline-block">
                    {copy.hero.titleLead.slice(copy.hero.titleLead.indexOf("，") + 1)}
                  </span>
                </>
              ) : (
                copy.hero.titleLead
              )}
            </h1>
          ) : (
            <h1 className="hero-title hero-stagger hero-stagger-1 text-[#0F1115]">
              <span>{copy.hero.titleLead} </span>
              <span className="font-editorial italic font-normal text-[#0F1115]">
                {copy.hero.titleAccent}
              </span>
            </h1>
          )}

          <p className="hero-stagger hero-stagger-2 mx-auto mt-4 max-w-[680px] text-[16px] leading-[1.65] text-[#5B6270]">
            {copy.hero.subtitle}
          </p>

          {/* Singular obsidian tactile pill CTA */}
          <div id="install" className="hero-stagger hero-stagger-3 mt-8 flex justify-center">
            <InstallAction
              label={ctaLabel}
              device={device}
              onOpen={onOpenInstall}
              className="btn-obsidian inline-flex h-[52px] items-center justify-center rounded-full px-8 text-[15px] font-medium"
            />
          </div>

          {/* Crisp hairline-separated 4-item proof strip */}
          <div className="hero-stagger hero-stagger-4 mx-auto mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-center sm:gap-x-9">
            <div>
              <p className="text-[14.5px] font-semibold text-[#0F1115]">
                {isZh ? "10 大平台" : "10 Platforms"}
              </p>
              <p className="text-[11.5px] text-[#7D8492]">
                {isZh ? "B 站 · YouTube · 抖音" : "YouTube · X · Reddit"}
              </p>
            </div>
            <span aria-hidden="true" className="hidden h-6 w-px bg-black/[0.08] sm:block" />
            <div>
              <p className="text-[14.5px] font-semibold text-[#0F1115]">
                {isZh ? "0ms 闪屏" : "0ms Flash"}
              </p>
              <p className="text-[11.5px] text-[#7D8492]">
                {isZh ? "首帧绘制前隐藏" : "Before first paint"}
              </p>
            </div>
            <span aria-hidden="true" className="hidden h-6 w-px bg-black/[0.08] sm:block" />
            <div>
              <p className="text-[14.5px] font-semibold text-[#0F1115]">
                <a
                  href={chromeStoreUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline underline-offset-4"
                >
                  Chrome
                </a>
                <span className="mx-1 text-neutral-300">/</span>
                <a
                  href={edgeStoreUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline underline-offset-4"
                >
                  Edge
                </a>
              </p>
              <p className="text-[11.5px] text-[#7D8492]">
                {isZh ? "官方商店上架" : "Official stores"}
              </p>
            </div>
            <span aria-hidden="true" className="hidden h-6 w-px bg-black/[0.08] sm:block" />
            <div>
              <p className="text-[14.5px] font-semibold text-[#0F1115]">
                {isZh ? "100% 本地" : "100% Local"}
              </p>
              <p className="text-[11.5px] text-[#7D8492]">
                {isZh ? "零记录上传" : "Zero tracking"}
              </p>
            </div>
          </div>

          <p className="hero-stagger hero-stagger-4 mx-auto mt-4 max-w-[300px] text-balance text-[12.5px] leading-[1.6] text-[#7D8492] sm:max-w-none">
            {copy.hero.trustLine}
          </p>
        </div>

        {/* Luminous Anodized Stage + Precision Light Browser + Sliding-Pill Tabs */}
        <div className="hero-stagger hero-stagger-5 mt-11 sm:mt-14">
          <DenoiseSandbox copy={copy} locale={locale} />
        </div>

        {/* Apple / Arc tactile artifact trio — real glass depth & hover physics, zero wireframe sketches */}
        <FadeUp className="mt-28 sm:mt-36">
          <h2 className="text-[32px] font-medium tracking-[-0.03em] text-[#0F1115] sm:text-[42px]">
            {pillars.heading}
          </h2>
          <div className="mt-9 grid gap-6 md:grid-cols-3">
            {pillars.cards.map((card) => (
              <SpotlightCard
                key={card.id}
                className="flex flex-col justify-between rounded-[26px] p-7 sm:p-8"
              >
                <div className="relative z-[1] flex h-[204px] items-center justify-center overflow-hidden rounded-[18px] bg-white/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_0_0_1px_rgba(15,23,42,0.05)]">
                  <PillarArtifact kind={card.id} isZh={isZh} />
                </div>
                <div className="relative z-[1] mt-6">
                  <h3 className="text-[18.5px] font-medium tracking-[-0.015em] text-[#0F1115]">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-[14.5px] leading-[1.7] text-[#5B6270]">{card.body}</p>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </FadeUp>
      </div>
    </section>
  );
}

function PillarArtifact({
  kind,
  isZh,
}: {
  readonly kind: "purify" | "shorts" | "lock";
  readonly isZh: boolean;
}) {
  if (kind === "purify") {
    return (
      <div
        aria-hidden="true"
        className="relative flex h-full w-full items-center justify-center p-4"
        style={{
          background:
            "radial-gradient(70% 70% at 22% 18%, rgba(165,180,252,0.28), transparent 68%), radial-gradient(65% 65% at 86% 84%, rgba(186,230,253,0.3), transparent 68%), #F8FAFC",
        }}
      >
        <div className="relative h-[138px] w-[238px] overflow-hidden rounded-[14px] bg-white shadow-[0_16px_34px_-16px_rgba(15,23,42,0.25),0_0_0_1px_rgba(15,23,42,0.07)]">
          {/* Mini macOS bar */}
          <div className="flex items-center gap-2 border-b border-black/[0.06] bg-[#FAFAFB] px-3 py-2">
            <span className="flex gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF5F56]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#FEBC2E]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#28C840]" />
            </span>
            <span className="flex h-4 flex-1 items-center gap-1 rounded-full bg-white px-2 text-[8.5px] text-neutral-400 ring-1 ring-black/[0.06]">
              <Search className="h-2.5 w-2.5" />
              <span>{isZh ? "只留搜索与关注" : "Search & Following"}</span>
            </span>
          </div>

          {/* Split body: calm left vs dissolving noise right */}
          <div className="relative grid h-[106px] grid-cols-2">
            <div className="flex flex-col justify-center gap-1.5 bg-white px-3">
              <span className="artifact-calm-chip inline-flex w-fit items-center rounded-full bg-[#0F1115] px-2 py-0.5 font-mono text-[8.5px] font-medium text-white">
                0ms
              </span>
              <span className="h-1.5 w-16 rounded-full bg-neutral-200" />
              <span className="h-1.5 w-12 rounded-full bg-neutral-100" />
            </div>

            <div className="artifact-noise-pane grid grid-cols-2 gap-1.5 bg-[#F4F5F8] p-2.5">
              <span className="rounded-md bg-gradient-to-br from-[#334155]/30 to-[#64748B]/20" />
              <span className="rounded-md bg-gradient-to-br from-[#475569]/25 to-[#94A3B8]/20" />
              <span className="rounded-md bg-gradient-to-br from-[#6366F1]/20 to-[#93C5FD]/25" />
              <span className="rounded-md bg-gradient-to-br from-[#94A3B8]/25 to-[#CBD5E1]/30" />
            </div>

            {/* Luminous optical blade beam */}
            <div className="artifact-blade pointer-events-none absolute inset-y-0 left-1/2 z-[2] w-[2px] -translate-x-1/2 bg-gradient-to-b from-indigo-400/50 via-[#0F1115] to-sky-400/50 shadow-[0_0_12px_2px_rgba(99,102,241,0.32)]" />
          </div>
        </div>
      </div>
    );
  }

  if (kind === "shorts") {
    return (
      <div
        aria-hidden="true"
        className="relative flex h-full w-full items-center justify-center p-4"
        style={{
          background:
            "radial-gradient(70% 70% at 20% 20%, rgba(252,207,218,0.32), transparent 68%), radial-gradient(65% 65% at 84% 82%, rgba(196,181,253,0.3), transparent 68%), #FAF9FC",
        }}
      >
        <div className="relative flex items-center gap-3">
          {/* Anodized dark mini video player with scroll lock pill */}
          <div className="artifact-shorts-player relative flex h-[140px] w-[90px] flex-col justify-between overflow-hidden rounded-[16px] bg-gradient-to-b from-[#1E2235] via-[#2B3350] to-[#121521] p-2.5 text-white shadow-[0_18px_32px_-14px_rgba(15,23,42,0.42),inset_0_1px_0_rgba(255,255,255,0.22)]">
            <div className="flex items-center justify-between">
              <span className="h-1.5 w-6 rounded-full bg-white/25" />
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm">
                <Lock className="h-2.5 w-2.5 text-white" />
              </span>
            </div>
            <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-white/20 ring-1 ring-white/30 backdrop-blur-sm">
              <Play className="h-3.5 w-3.5 translate-x-[0.5px] fill-current text-white" />
            </div>
            <div className="rounded-full bg-white/15 px-2 py-0.5 text-center text-[8px] font-medium tracking-wide text-white/90 backdrop-blur-sm">
              {isZh ? "滚轮已锁" : "Locked"}
            </div>
          </div>

          {/* Frosted white comments drawer still clear & readable */}
          <div className="artifact-shorts-comments flex h-[120px] w-[112px] flex-col justify-between rounded-[14px] bg-white/95 p-3 shadow-[0_14px_30px_-14px_rgba(15,23,42,0.18),0_0_0_1px_rgba(15,23,42,0.06)]">
            <p className="text-[9px] font-semibold text-[#0F1115]">
              {isZh ? "评论区保留" : "Comments"}
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 shrink-0 rounded-full bg-indigo-100" />
                <span className="h-1.5 flex-1 rounded-full bg-neutral-200" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 shrink-0 rounded-full bg-amber-100" />
                <span className="h-1.5 w-4/5 rounded-full bg-neutral-200" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 shrink-0 rounded-full bg-emerald-100" />
                <span className="h-1.5 w-2/3 rounded-full bg-neutral-200" />
              </div>
            </div>
            <span className="h-3.5 w-full rounded-full bg-[#F3F4F6]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="relative flex h-full w-full items-center justify-center p-4"
      style={{
        background:
          "radial-gradient(68% 68% at 22% 18%, rgba(254,215,170,0.34), transparent 68%), radial-gradient(64% 64% at 84% 84%, rgba(191,219,254,0.3), transparent 68%), #FBF9F7",
      }}
    >
      <div className="flex flex-col items-center">
        {/* Precision porcelain cooldown watch dial */}
        <div className="relative flex h-[112px] w-[112px] items-center justify-center rounded-full bg-white shadow-[0_18px_36px_-16px_rgba(15,23,42,0.22),0_0_0_1px_rgba(15,23,42,0.06),inset_0_1px_0_rgba(255,255,255,1)]">
          <svg viewBox="0 0 112 112" className="h-full w-full">
            <circle
              cx="56"
              cy="56"
              r="42"
              fill="none"
              stroke="#ECEEF2"
              strokeWidth="3.5"
            />
            <circle
              cx="56"
              cy="56"
              r="42"
              fill="none"
              stroke="#0F1115"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray="264"
              strokeDashoffset="112"
              transform="rotate(-90 56 56)"
              className="artifact-dial-arc"
            />
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <line
                key={deg}
                x1="56"
                y1="7"
                x2="56"
                y2="10"
                stroke="#CBD5E1"
                strokeWidth="1.2"
                strokeLinecap="round"
                transform={`rotate(${deg} 56 56)`}
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-[17px] font-semibold tracking-tight text-[#0F1115] tabular-nums">
              00:60
            </span>
            <span className="text-[8.5px] font-medium text-neutral-400">
              {isZh ? "冷静倒计时" : "Cooldown"}
            </span>
          </div>
        </div>

        {/* Floating frosted writing progress bar */}
        <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1 shadow-[0_6px_16px_-8px_rgba(15,23,42,0.2),0_0_0_1px_rgba(15,23,42,0.06)]">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span className="font-mono text-[10px] font-medium text-[#0F1115] tabular-nums">
            50 / 50
          </span>
          <span className="text-[9.5px] text-neutral-400">
            {isZh ? "本机留存" : "Local only"}
          </span>
        </div>
      </div>
    </div>
  );
}
