import type { CopyLocale } from "@aegis/core";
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
    <section className="relative bg-white">
      <div className="mx-auto w-full max-w-[1160px] px-5 pb-24 pt-16 sm:px-8 sm:pb-32 sm:pt-20">
        {/* Ultra-quiet, Sider-grade centered Hero */}
        <div className="mx-auto max-w-[760px] text-center">
          {isZh ? (
            <h1 className="hero-title text-[#111111]">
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
            <h1 className="hero-title text-[#111111]">
              <span>{copy.hero.titleLead} </span>
              <span className="font-editorial italic font-normal text-[#111111]">
                {copy.hero.titleAccent}
              </span>
            </h1>
          )}

          <p className="mx-auto mt-4 max-w-[680px] text-[16px] leading-[1.65] text-[#6B7280]">
            {copy.hero.subtitle}
          </p>

          {/* Singular clean dark pill CTA (no competing secondary button) */}
          <div id="install" className="mt-8 flex justify-center">
            <InstallAction
              label={ctaLabel}
              device={device}
              onOpen={onOpenInstall}
              className="btn-tactile inline-flex h-[50px] items-center justify-center rounded-full bg-[#111111] px-8 text-[15px] font-medium text-white hover:bg-[#2a2a2e]"
            />
          </div>

          {/* Tight, borderless 4-item proof strip matching Sider's hero density */}
          <div className="mx-auto mt-7 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-center">
            <div>
              <p className="text-[14.5px] font-semibold text-[#111111]">
                {isZh ? "10 大平台" : "10 Platforms"}
              </p>
              <p className="text-[11.5px] text-[#868E96]">
                {isZh ? "B 站 · YouTube · 抖音" : "YouTube · X · Reddit"}
              </p>
            </div>
            <div>
              <p className="text-[14.5px] font-semibold text-[#111111]">
                {isZh ? "0ms 闪屏" : "0ms Flash"}
              </p>
              <p className="text-[11.5px] text-[#868E96]">
                {isZh ? "首帧绘制前隐藏" : "Before first paint"}
              </p>
            </div>
            <div>
              <p className="text-[14.5px] font-semibold text-[#111111]">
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
              <p className="text-[11.5px] text-[#868E96]">
                {isZh ? "官方商店上架" : "Official stores"}
              </p>
            </div>
            <div>
              <p className="text-[14.5px] font-semibold text-[#111111]">
                {isZh ? "100% 本地" : "100% Local"}
              </p>
              <p className="text-[11.5px] text-[#868E96]">
                {isZh ? "零记录上传" : "Zero tracking"}
              </p>
            </div>
          </div>

          <p className="mt-4 text-[12.5px] text-[#868E96]">{copy.hero.trustLine}</p>
        </div>

        {/* Luminous Atmospheric Stage + Clean Light Browser + Below-Stage Tabs */}
        <div className="mt-11 sm:mt-14">
          <DenoiseSandbox copy={copy} locale={locale} />
        </div>

        {/* Sider-style 3-card minimal geometry showcase — NO icon boxes, NO eyebrows, NO borders */}
        <FadeUp className="mt-28 sm:mt-36">
          <h2 className="text-[32px] font-medium tracking-[-0.03em] text-[#111111] sm:text-[42px]">
            {pillars.heading}
          </h2>
          <div className="mt-9 grid gap-6 md:grid-cols-3">
            {pillars.cards.map((card) => (
              <article
                key={card.id}
                className="flat-card flex flex-col justify-between rounded-[24px] p-8 sm:p-9"
              >
                <div className="flex h-[180px] items-center justify-center">
                  <PillarGeometry kind={card.id} />
                </div>
                <div className="mt-6">
                  <h3 className="text-[18.5px] font-medium tracking-[-0.015em] text-[#111111]">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-[14.5px] leading-[1.7] text-[#6B7280]">{card.body}</p>
                </div>
              </article>
            ))}
          </div>
        </FadeUp>
      </div>
    </section>
  );
}

function PillarGeometry({ kind }: { readonly kind: "purify" | "shorts" | "lock" }) {
  if (kind === "purify") {
    return (
      <svg viewBox="0 0 220 140" fill="none" className="h-[132px] w-[206px] text-[#4B5563]" aria-hidden="true">
        <rect x="20" y="16" width="180" height="108" rx="14" stroke="currentColor" strokeWidth="1.25" />
        <line x1="20" y1="42" x2="200" y2="42" stroke="currentColor" strokeWidth="1.25" />
        <rect x="64" y="25" width="92" height="9" rx="4.5" stroke="currentColor" strokeWidth="1.15" />
        <line x1="48" y1="108" x2="172" y2="54" stroke="currentColor" strokeWidth="1.25" />
        <rect x="42" y="56" width="44" height="22" rx="5" stroke="currentColor" strokeWidth="1.1" strokeDasharray="3 3" opacity="0.55" />
        <rect x="96" y="56" width="44" height="22" rx="5" stroke="currentColor" strokeWidth="1.1" strokeDasharray="3 3" opacity="0.55" />
        <rect x="150" y="56" width="32" height="48" rx="5" stroke="currentColor" strokeWidth="1.1" strokeDasharray="3 3" opacity="0.55" />
      </svg>
    );
  }
  if (kind === "shorts") {
    return (
      <svg viewBox="0 0 220 140" fill="none" className="h-[132px] w-[206px] text-[#4B5563]" aria-hidden="true">
        <rect x="48" y="14" width="68" height="112" rx="14" stroke="currentColor" strokeWidth="1.25" />
        <path d="M77 62l15 8-15 8V62Z" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
        <line x1="72" y1="108" x2="92" y2="108" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
        <rect x="130" y="34" width="46" height="72" rx="10" stroke="currentColor" strokeWidth="1.25" />
        <line x1="140" y1="54" x2="166" y2="54" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
        <line x1="140" y1="68" x2="162" y2="68" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
        <line x1="140" y1="82" x2="156" y2="82" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 220 140" fill="none" className="h-[132px] w-[206px] text-[#4B5563]" aria-hidden="true">
      <circle cx="110" cy="70" r="50" stroke="currentColor" strokeWidth="1.25" />
      <circle cx="110" cy="70" r="32" stroke="currentColor" strokeWidth="1.1" strokeDasharray="4 4" opacity="0.55" />
      <line x1="110" y1="70" x2="110" y2="42" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <line x1="110" y1="70" x2="132" y2="70" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="110" cy="70" r="3" fill="currentColor" />
    </svg>
  );
}
