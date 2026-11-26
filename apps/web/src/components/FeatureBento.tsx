import { useState } from "react";
import type { CopyLocale, SiteId } from "@aegis/core";
import { EyeOff, Lock, ShieldCheck, Terminal, Zap } from "lucide-react";
import { CrosshairCorners, FadeUp, SiteLogo, TiltSpotlightCard } from "./MotionPrimitives";

interface FeatureBentoProps {
  locale: CopyLocale;
}

const SITE_BRAND_PILL: Record<SiteId, string> = {
  bilibili: "border-[#FB7299]/35 bg-[#FB7299]/10 text-[#FB7299]",
  youtube: "border-[#FF3B30]/35 bg-[#FF3B30]/10 text-[#FF5E57]",
  zhihu: "border-[#3B82F6]/35 bg-[#3B82F6]/10 text-[#60A5FA]",
  x: "border-white/25 bg-white/10 text-white",
  xiaohongshu: "border-[#FF2442]/35 bg-[#FF2442]/10 text-[#FF4D67]",
};

const BENTO_COPY = {
  zh: {
    eyebrow: "ARCHITECTURE",
    title: "不只是隐藏首页，而是全站级的注意力边界。",
    subtitle:
      "从首页推荐流到专题分区、侧边栏与搜索结果，Exscind 在浏览器渲染第一帧前完成结构级剔除，并在首页给出克制的静默入口。",
    cards: {
      matrix: {
        index: "01",
        badge: "5 平台 × 5 场景",
        title: "进入专题与频道页，依然保持克制",
        body: "支持 B 站、YouTube、知乎、X、小红书五大平台。点选下方场景即可预览各模块独立控制能力。",
        sites: [
          { id: "bilibili" as SiteId, label: "B站" },
          { id: "youtube" as SiteId, label: "YouTube" },
          { id: "zhihu" as SiteId, label: "知乎" },
          { id: "x" as SiteId, label: "X" },
          { id: "xiaohongshu" as SiteId, label: "小红书" },
        ],
        scenes: ["首页流", "专题/频道", "侧边栏", "搜索净化", "导航诱饵"],
      },
      speed: {
        index: "02",
        badge: "≤ 8.2 KB 内核",
        title: "首帧 0ms 零闪烁",
        body: "在 document_start 阶段直接注入声明式 CSS，彻底告别“推荐流先闪出来再消失”的卡顿感。",
      },
      lock: {
        index: "03",
        badge: "认知摩擦防护",
        title: "专注锁与意图防火墙",
        body: "开启专注后，干扰路径全标签页封锁。提前退出须完成 150 字理性说明与 60 秒冷静期。",
        metric: "60 s",
        metricLabel: "冷静期强制缓冲",
      },
      privacy: {
        index: "04",
        badge: "LOCAL-FIRST",
        title: "0 字节行为上传，账本完全留在本地",
        body: "浏览记录、拦截统计与专注时长仅存于本地 IndexedDB。无遥测埋点，源码在 GitHub 公开可审计。",
        points: ["零行为遥测", "本地 IndexedDB 账本", "开源规则可审计"],
      },
    },
  },
  en: {
    eyebrow: "ARCHITECTURE",
    title: "Beyond the homepage: full-route attention boundaries.",
    subtitle:
      "From home feeds to topic sections, sidebars, and search pages, Exscind strips algorithmic bait before the first frame paints.",
    cards: {
      matrix: {
        index: "01",
        badge: "5 Sites × 5 Scenes",
        title: "Quiet even inside topic sections & channels",
        body: "Covers Bilibili, YouTube, Zhihu, X, and Xiaohongshu with independent switches per route scene.",
        sites: [
          { id: "bilibili" as SiteId, label: "Bilibili" },
          { id: "youtube" as SiteId, label: "YouTube" },
          { id: "zhihu" as SiteId, label: "Zhihu" },
          { id: "x" as SiteId, label: "X" },
          { id: "xiaohongshu" as SiteId, label: "Xiaohongshu" },
        ],
        scenes: ["Home Feed", "Sections", "Sidebar", "Search", "Nav Bait"],
      },
      speed: {
        index: "02",
        badge: "≤ 8.2 KB Bootstrap",
        title: "0ms first-frame silence",
        body: "Declarative CSS injects at document_start with zero heavy runtime overhead, eliminating the flash-of-feed flicker.",
      },
      lock: {
        index: "03",
        badge: "Cognitive Friction",
        title: "Focus Lock & Intent Firewall",
        body: "Once locked, distraction routes stay sealed across tabs. Exiting requires a 150-char reflection + 60s cooldown.",
        metric: "60 s",
        metricLabel: "Mandatory cooldown",
      },
      privacy: {
        index: "04",
        badge: "LOCAL-FIRST",
        title: "0 bytes uploaded, ledger stays on your device",
        body: "Your browsing history, block counts, and focus sessions never leave local IndexedDB. Auditable on GitHub.",
        points: ["Zero telemetry", "Local IndexedDB ledger", "Open-source rules"],
      },
    },
  },
} as const;

export function FeatureBento({ locale }: FeatureBentoProps) {
  const t = locale === "zh-CN" ? BENTO_COPY.zh : BENTO_COPY.en;
  const [activeScenes, setActiveScenes] = useState<string[]>([...t.cards.matrix.scenes]);

  return (
    <section
      id="features"
      aria-label={t.eyebrow}
      className="border-b border-white/[0.08] bg-[#050608]"
    >
      <div className="relative mx-auto max-w-[1120px] border-x border-white/[0.08] px-5 py-24 sm:px-8">
        <CrosshairCorners />

        <FadeUp className="max-w-2xl">
          <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-cyan-400">
            {t.eyebrow}
          </p>
          <h2 className="mt-3 text-[28px] font-semibold leading-[1.2] tracking-[-0.03em] text-white sm:text-[38px]">
            {t.title}
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-zinc-400">{t.subtitle}</p>
        </FadeUp>

        <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Card 1 */}
          <TiltSpotlightCard tone="indigo" className="p-6 sm:p-7 lg:col-span-7">
            <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400">
              <span className="text-indigo-300">{t.cards.matrix.index}</span>
              <span className="rounded-full border border-indigo-400/25 bg-indigo-500/10 px-2.5 py-0.5 text-indigo-300">
                {t.cards.matrix.badge}
              </span>
            </div>
            <h3 className="mt-4 text-[20px] font-semibold tracking-tight text-white">
              {t.cards.matrix.title}
            </h3>
            <p className="mt-2 text-[14px] leading-relaxed text-zinc-400">
              {t.cards.matrix.body}
            </p>
            <div className="mt-6 rounded-xl border border-white/[0.08] bg-[#050608] p-4">
              <div className="flex flex-wrap gap-2">
                {t.cards.matrix.sites.map((site) => (
                  <span
                    key={site.id}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium ${SITE_BRAND_PILL[site.id]}`}
                  >
                    <SiteLogo site={site.id} className="h-3.5 w-3.5" />
                    {site.label}
                  </span>
                ))}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
                {t.cards.matrix.scenes.map((scene) => {
                  const enabled = activeScenes.includes(scene);
                  return (
                    <button
                      key={scene}
                      type="button"
                      onClick={() =>
                        setActiveScenes((prev) =>
                          prev.includes(scene) ? prev.filter((x) => x !== scene) : [...prev, scene],
                        )
                      }
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-2 text-[11.5px] font-medium transition-all ${
                        enabled
                          ? "border-cyan-400/45 bg-cyan-400/15 text-cyan-200"
                          : "border-white/[0.08] bg-[#0B0C10] text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      <span>{scene}</span>
                      <EyeOff className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>
          </TiltSpotlightCard>

          {/* Card 2 */}
          <TiltSpotlightCard tone="cyan" className="p-6 sm:p-7 lg:col-span-5">
            <div className="flex h-full flex-col justify-between">
              <div>
                <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400">
                  <span className="text-cyan-300">{t.cards.speed.index}</span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-0.5 text-cyan-300">
                    <Zap className="h-3 w-3" aria-hidden="true" />
                    {t.cards.speed.badge}
                  </span>
                </div>
                <h3 className="mt-4 text-[20px] font-semibold tracking-tight text-white">
                  {t.cards.speed.title}
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-zinc-400">
                  {t.cards.speed.body}
                </p>
              </div>
              <div className="mt-6 space-y-2.5 rounded-xl border border-white/[0.08] bg-[#050608] p-4">
                <div className="flex items-center justify-between text-[11.5px]">
                  <span className="font-mono text-cyan-300">Exscind (document_start)</span>
                  <span className="font-mono font-semibold text-cyan-300">0 ms</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                  <div className="h-full w-2 rounded-full bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.9)]" />
                </div>
                <div className="flex items-center justify-between pt-1 text-[11.5px]">
                  <span className="font-mono text-zinc-500">Legacy JS-hide extensions</span>
                  <span className="font-mono text-amber-300">~380 ms flicker</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                  <div className="h-full w-3/4 rounded-full bg-amber-400/75" />
                </div>
              </div>
            </div>
          </TiltSpotlightCard>

          {/* Card 3 */}
          <TiltSpotlightCard tone="amber" className="p-6 sm:p-7 lg:col-span-5">
            <div className="flex h-full flex-col justify-between">
              <div>
                <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400">
                  <span className="text-amber-300">{t.cards.lock.index}</span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/25 bg-amber-500/10 px-2.5 py-0.5 text-amber-300">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    {t.cards.lock.badge}
                  </span>
                </div>
                <h3 className="mt-4 text-[20px] font-semibold tracking-tight text-white">
                  {t.cards.lock.title}
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-zinc-400">
                  {t.cards.lock.body}
                </p>
              </div>
              <div className="mt-6 flex items-baseline justify-between rounded-xl border border-amber-400/20 bg-[#050608] px-5 py-4">
                <span className="font-mono text-[32px] font-semibold tracking-tight text-amber-300">
                  {t.cards.lock.metric}
                </span>
                <span className="text-[12.5px] font-medium text-zinc-400">
                  {t.cards.lock.metricLabel}
                </span>
              </div>
            </div>
          </TiltSpotlightCard>

          {/* Card 4 */}
          <TiltSpotlightCard tone="cyan" className="p-6 sm:p-7 lg:col-span-7">
            <div className="flex h-full flex-col justify-between">
              <div>
                <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400">
                  <span className="text-cyan-300">{t.cards.privacy.index}</span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-0.5 text-cyan-300">
                    <Terminal className="h-3 w-3" aria-hidden="true" />
                    {t.cards.privacy.badge}
                  </span>
                </div>
                <h3 className="mt-4 text-[20px] font-semibold tracking-tight text-white">
                  {t.cards.privacy.title}
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-zinc-400">
                  {t.cards.privacy.body}
                </p>
              </div>
              <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {t.cards.privacy.points.map((point) => (
                  <div
                    key={point}
                    className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#050608] px-3.5 py-3 text-[13px] font-medium text-zinc-200"
                  >
                    <ShieldCheck className="h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </div>
          </TiltSpotlightCard>
        </div>
      </div>
    </section>
  );
}
