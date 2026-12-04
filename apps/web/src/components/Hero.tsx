import type { CopyLocale } from "@aegis/core";
import { Lock, Play } from "lucide-react";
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

const TEN_PLATFORMS = {
  zh: ["B 站", "YouTube", "知乎", "X", "小红书", "抖音", "Reddit", "Instagram", "LinkedIn", "TikTok"],
  en: ["YouTube", "X", "Reddit", "Instagram", "LinkedIn", "TikTok", "Bilibili", "Zhihu", "Xiaohongshu", "Douyin"],
} as const;

export function Hero({ copy, locale, device, onOpenInstall }: HeroProps) {
  const isZh = locale === "zh-CN";
  const ctaLabel = installCtaLabel(copy, device, false);
  const platforms = isZh ? TEN_PLATFORMS.zh : TEN_PLATFORMS.en;
  const commaIdx = copy.hero.titleLead.indexOf("，");

  return (
    <section className="hero-skylight relative">
      <div className="mx-auto w-full max-w-[1220px] px-5 pb-24 pt-14 sm:px-8 sm:pb-32 sm:pt-20">
        {/* Editorial Mixed-Typography Hero */}
        <div className="mx-auto max-w-[820px] text-center">
          {isZh ? (
            <h1 className="hero-title hero-stagger hero-stagger-1 text-[#0F1115]">
              {commaIdx >= 0 ? (
                <>
                  <span>{copy.hero.titleLead.slice(0, commaIdx + 1)}</span>
                  <span className="font-editorial-zh blade-accent inline-block font-semibold tracking-[-0.015em] text-[#0F1115]">
                    {copy.hero.titleLead.slice(commaIdx + 1)}
                  </span>
                </>
              ) : (
                copy.hero.titleLead
              )}
            </h1>
          ) : (
            <h1 className="hero-title hero-stagger hero-stagger-1 text-[#0F1115]">
              <span>{copy.hero.titleLead} </span>
              <span className="font-editorial blade-accent italic font-normal text-[#0F1115]">
                {copy.hero.titleAccent}
              </span>
            </h1>
          )}

          <p className="hero-stagger hero-stagger-2 mx-auto mt-5 max-w-[680px] text-[16px] leading-[1.7] text-[#525866] sm:text-[17px]">
            {copy.hero.subtitle}
          </p>

          {/* Singular obsidian tactile pill CTA */}
          <div id="install" className="hero-stagger hero-stagger-3 mt-8 flex justify-center">
            <InstallAction
              label={ctaLabel}
              device={device}
              onOpen={onOpenInstall}
              className="btn-obsidian inline-flex h-[52px] items-center justify-center rounded-full px-9 text-[15px] font-medium"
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
                  className="underline-offset-4 hover:underline"
                >
                  Chrome
                </a>
                <span className="mx-1 text-neutral-300">/</span>
                <a
                  href={edgeStoreUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline-offset-4 hover:underline"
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

          <p className="hero-stagger hero-stagger-4 mx-auto mt-4 max-w-[340px] text-balance text-[12.5px] leading-[1.6] text-[#7D8492] sm:max-w-none">
            {copy.hero.trustLine}
          </p>
        </div>

        {/* Widescreen Real Chrome Before/After Capture Stage */}
        <div className="hero-stagger hero-stagger-5 mt-11 sm:mt-14">
          <DenoiseSandbox copy={copy} locale={locale} />
        </div>

        {/* Apple-Keynote Asymmetric Bento Magazine Showcase (Dark/Light Contrast + Editorial Numerals) */}
        <FadeUp className="mt-28 sm:mt-36">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-[34px] font-medium tracking-[-0.03em] text-[#0F1115] sm:text-[46px]">
              {isZh ? (
                <>
                  <span>净。</span>
                  <span className="font-editorial-zh font-semibold">稳。</span>
                  <span>静。</span>
                </>
              ) : (
                <>
                  <span>Clean. </span>
                  <span className="font-editorial italic font-normal">Calm. </span>
                  <span>Local.</span>
                </>
              )}
            </h2>
            <p className="font-editorial text-[19px] italic text-[#767D8A] sm:text-[21px]">
              {isZh ? "0ms 首帧即净 · 10 大平台 · 60s 冷静锁" : "0ms First Paint · 10 Platforms · 60s Cooldown"}
            </p>
          </div>

          {/* 12-Column Asymmetric Bento Grid */}
          <div className="mt-9 grid gap-5 lg:grid-cols-12">
            {/* BENTO 1 (7 cols): Dramatic Obsidian Hero Card with Real Split Capture Slice */}
            <article className="obsidian-bento-card flex flex-col justify-between rounded-[28px] p-7 sm:p-9 lg:col-span-7">
              <div className="flex flex-wrap items-start justify-between gap-6">
                <div className="max-w-[340px]">
                  <p className="font-display-num text-[62px] text-white sm:text-[76px]">
                    0<span className="italic text-indigo-300">ms</span>
                  </p>
                  <h3 className="mt-4 text-[21px] font-medium tracking-[-0.02em] text-white sm:text-[23px]">
                    {isZh ? "首帧即净，不闪屏" : "Hidden before first paint"}
                  </h3>
                  <p className="mt-2.5 text-[14.5px] leading-[1.7] text-slate-300/85">
                    {isZh
                      ? "规则在网页绘制前就已生效。打开 B 站或 YouTube 的那一毫秒，首页推荐流、热搜和侧边栏连闪都不会闪一下。"
                      : "Declarative rules apply before the browser paints frame one. Feeds, sidebars, and trending shelves never even flicker into view."}
                  </p>
                </div>

                {/* Live micro real-capture comparison window */}
                <div
                  aria-hidden="true"
                  className="relative h-[168px] w-full overflow-hidden rounded-[16px] bg-white/5 ring-1 ring-white/15 sm:w-[260px]"
                >
                  <img
                    src={isZh ? "/demos/bilibili-before.webp" : "/demos/youtube-before.webp"}
                    alt=""
                    width={1600}
                    height={925}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover object-top opacity-75"
                  />
                  <div
                    className="absolute inset-0"
                    style={{ clipPath: "inset(0 46% 0 0)" }}
                  >
                    <img
                      src={isZh ? "/demos/bilibili-after.webp" : "/demos/youtube-after.webp"}
                      alt=""
                      width={1600}
                      height={925}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="pointer-events-none absolute inset-y-0 left-[54%] w-[2px] bg-gradient-to-b from-indigo-300 via-white to-sky-300 shadow-[0_0_16px_2px_rgba(129,140,248,0.85)]" />
                  <span className="absolute bottom-2 left-2 rounded-full bg-black/75 px-2 py-0.5 font-mono text-[10px] text-emerald-300 backdrop-blur-sm">
                    document_start
                  </span>
                </div>
              </div>
            </article>

            {/* BENTO 2 (5 cols): Warm Porcelain 10-Platform Matrix */}
            <SpotlightCard className="flex flex-col justify-between rounded-[28px] p-7 sm:p-9 lg:col-span-5">
              <div className="relative z-[1]">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-display-num text-[62px] text-[#0F1115] sm:text-[74px]">10</p>
                  <span className="font-editorial text-[17px] italic text-[#767D8A]">
                    {isZh ? "主流内容平台" : "Major platforms"}
                  </span>
                </div>
                <h3 className="mt-3 text-[20px] font-medium tracking-[-0.02em] text-[#0F1115]">
                  {isZh ? "常用网站，一套规则管干净" : "One quiet rulebook everywhere"}
                </h3>
                <p className="mt-2 text-[14px] leading-[1.68] text-[#525866]">
                  {isZh
                    ? "不用东拼西凑五六个单站插件，中英文主流视频与社区一次全覆盖。"
                    : "Replace five single-site extensions with one local rule engine across video, social, and work feeds."}
                </p>
              </div>
              <div className="relative z-[1] mt-6 flex flex-wrap gap-1.5">
                {platforms.map((name) => (
                  <span
                    key={name}
                    className="rounded-full bg-white px-3 py-1 text-[12px] font-medium text-[#0F1115] shadow-[0_1px_3px_rgba(15,23,42,0.06),0_0_0_1px_rgba(15,23,42,0.06)]"
                  >
                    {name}
                  </span>
                ))}
              </div>
            </SpotlightCard>

            {/* BENTO 3 (5 cols): Short-video scroll lock artifact */}
            <SpotlightCard className="flex flex-col justify-between rounded-[28px] p-7 sm:p-8 lg:col-span-5">
              <div
                aria-hidden="true"
                className="relative z-[1] flex h-[196px] items-center justify-center overflow-hidden rounded-[20px]"
                style={{
                  background:
                    "radial-gradient(70% 70% at 20% 20%, rgba(252,207,218,0.34), transparent 68%), radial-gradient(65% 65% at 84% 82%, rgba(196,181,253,0.34), transparent 68%), #F8F7FC",
                }}
              >
                <div className="relative flex items-center gap-3">
                  <div className="artifact-shorts-player relative flex h-[138px] w-[88px] flex-col justify-between overflow-hidden rounded-[16px] bg-gradient-to-b from-[#1E2235] via-[#2B3350] to-[#121521] p-2.5 text-white shadow-[0_18px_32px_-14px_rgba(15,23,42,0.42),inset_0_1px_0_rgba(255,255,255,0.22)]">
                    <div className="flex items-center justify-between">
                      <span className="h-1.5 w-6 rounded-full bg-white/25" />
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm">
                        <Lock className="h-2.5 w-2.5 text-white" />
                      </span>
                    </div>
                    <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-white/20 ring-1 ring-white/30 backdrop-blur-sm">
                      <Play className="h-3.5 w-3.5 translate-x-[0.5px] fill-current text-white" />
                    </div>
                    <div className="rounded-full bg-white/15 px-2 py-0.5 text-center text-[8px] font-medium text-white/90">
                      {isZh ? "滚轮已锁" : "Locked"}
                    </div>
                  </div>
                  <div className="artifact-shorts-comments flex h-[118px] w-[116px] flex-col justify-between rounded-[14px] bg-white/95 p-3 shadow-[0_14px_30px_-14px_rgba(15,23,42,0.18),0_0_0_1px_rgba(15,23,42,0.06)]">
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
              <div className="relative z-[1] mt-6">
                <h3 className="text-[19.5px] font-medium tracking-[-0.018em] text-[#0F1115]">
                  {isZh ? "短视频防滑切，评论照常看" : "Stop swipes, keep comments"}
                </h3>
                <p className="mt-2 text-[14.5px] leading-[1.7] text-[#525866]">
                  {isZh
                    ? "YouTube Shorts 自动转横屏；抖音、TikTok 与 Reels 锁住滚轮连播，不挡你翻评论区。"
                    : "Redirects YouTube Shorts to normal watch pages and locks wheel skipping on TikTok, Reels, and Douyin without blocking comments."}
                </p>
              </div>
            </SpotlightCard>

            {/* BENTO 4 (7 cols): Horizontal Lifted Porcelain Watch-Dial Card */}
            <SpotlightCard className="grid items-center gap-6 rounded-[28px] p-7 sm:grid-cols-[minmax(0,1fr)_220px] sm:p-9 lg:col-span-7">
              <div className="relative z-[1]">
                <p className="font-display-num text-[62px] text-[#0F1115] sm:text-[74px]">
                  60<span className="italic text-[#767D8A]">s</span>
                </p>
                <h3 className="mt-3 text-[21px] font-medium tracking-[-0.02em] text-[#0F1115]">
                  {isZh ? "写字冷静锁，给冲动一分钟" : "One calm minute before impulse"}
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-[1.7] text-[#525866]">
                  {isZh
                    ? "开启专注锁后想提前反悔，需要亲手写满 50 字理由并静候 60 秒（切走标签页自动暂停）。既不死板封死，又能帮你稳稳刹住手痒。"
                    : "Early unlock asks for 50 typed characters and a 60-second active-tab countdown. Firm enough to break autopilot, never a harsh wall."}
                </p>
              </div>

              <div
                aria-hidden="true"
                className="relative z-[1] flex h-[196px] flex-col items-center justify-center rounded-[20px] p-4"
                style={{
                  background:
                    "radial-gradient(68% 68% at 22% 18%, rgba(254,215,170,0.4), transparent 68%), radial-gradient(64% 64% at 84% 84%, rgba(191,219,254,0.34), transparent 68%), #FBF9F7",
                }}
              >
                <div className="relative flex h-[112px] w-[112px] items-center justify-center rounded-full bg-white shadow-[0_18px_36px_-16px_rgba(15,23,42,0.22),0_0_0_1px_rgba(15,23,42,0.06),inset_0_1px_0_rgba(255,255,255,1)]">
                  <svg viewBox="0 0 112 112" className="h-full w-full">
                    <circle cx="56" cy="56" r="42" fill="none" stroke="#ECEEF2" strokeWidth="3.5" />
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
            </SpotlightCard>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
