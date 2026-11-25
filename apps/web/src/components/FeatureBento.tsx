import { useState } from "react";
import type { CopyLocale, SiteId } from "@aegis/core";
import { EyeOff, Globe, Lock, ShieldCheck, SlidersHorizontal, Terminal, Zap } from "lucide-react";
import { FadeUp, SiteLogo, SpotlightCard } from "./MotionPrimitives";

interface FeatureBentoProps {
  locale: CopyLocale;
}

const BENTO_COPY = {
  zh: {
    eyebrow: "核心架构",
    title: "不只是隐藏首页，而是全站级的注意力边界。",
    subtitle:
      "从首页推荐流到专题分区、侧边栏与搜索结果，Exscind 在浏览器渲染第一帧前完成结构级剔除，并在首页给出克制的静默入口。",
    cards: {
      matrix: {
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
        badge: "≤ 8.2 KB 极简内核",
        title: "首帧 0ms 零闪烁",
        body: "在 document_start 阶段直接注入声明式 CSS，彻底告别“推荐流先闪出来再消失”的卡顿感。",
        metric: "0 ms",
        metricLabel: "首帧布局抖动",
      },
      lock: {
        badge: "认知摩擦防护",
        title: "专注锁与意图防火墙",
        body: "开启专注后，干扰路径全标签页封锁。提前退出须完成 150 字理性说明与 60 秒冷静期。",
        metric: "60 s",
        metricLabel: "冷静期强制缓冲",
      },
      privacy: {
        badge: "Local-First",
        title: "0 字节行为上传，账本完全留在本地",
        body: "浏览记录、拦截统计与专注时长仅存于本地 IndexedDB。无遥测埋点，源码在 GitHub 公开可审计。",
        points: ["零行为遥测", "本地 IndexedDB 账本", "开源规则可审计"],
      },
    },
  },
  en: {
    eyebrow: "Architecture",
    title: "Beyond the homepage: full-route attention boundaries.",
    subtitle:
      "From home feeds to topic sections, sidebars, and search pages, Exscind strips algorithmic bait before the first frame paints.",
    cards: {
      matrix: {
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
        badge: "≤ 8.2 KB Bootstrap",
        title: "0ms first-frame silence",
        body: "Declarative CSS injects at document_start with zero heavy runtime overhead, eliminating the flash-of-feed flicker.",
        metric: "0 ms",
        metricLabel: "Layout shift",
      },
      lock: {
        badge: "Cognitive Friction",
        title: "Focus Lock & Intent Firewall",
        body: "Once locked, distraction routes stay sealed across tabs. Exiting requires a 150-char reflection + 60s cooldown.",
        metric: "60 s",
        metricLabel: "Mandatory cooldown",
      },
      privacy: {
        badge: "Local-First",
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
      className="mx-auto max-w-[1140px] px-5 py-24"
    >
      <FadeUp className="max-w-2xl">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 font-mono text-[11.5px] font-medium text-emerald-300">
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          {t.eyebrow}
        </span>
        <h2 className="mt-4 text-[28px] font-semibold leading-[1.2] tracking-[-0.03em] text-white sm:text-[38px]">
          {t.title}
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-zinc-400">{t.subtitle}</p>
      </FadeUp>

      <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Card 1: 5 Sites x 5 Scenes Interactive */}
        <SpotlightCard className="p-6 sm:p-7 lg:col-span-7">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 font-mono text-[11.5px] font-medium text-emerald-300">
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            {t.cards.matrix.badge}
          </span>
          <h3 className="mt-4 text-[20px] font-semibold tracking-tight text-white">
            {t.cards.matrix.title}
          </h3>
          <p className="mt-2 text-[14px] leading-relaxed text-zinc-400">
            {t.cards.matrix.body}
          </p>
          <div className="mt-6 rounded-xl border border-white/[0.08] bg-black/40 p-4">
            <div className="flex flex-wrap gap-2">
              {t.cards.matrix.sites.map((site) => (
                <span
                  key={site.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[12px] font-medium text-zinc-200"
                >
                  <SiteLogo site={site.id} className="h-3.5 w-3.5 text-emerald-400" />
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
                        ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-200"
                        : "border-white/[0.07] bg-white/[0.02] text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    <span>{scene}</span>
                    <EyeOff className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        </SpotlightCard>

        {/* Card 2: 0ms Timeline Comparison */}
        <SpotlightCard className="p-6 sm:p-7 lg:col-span-5">
          <div className="flex h-full flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 font-mono text-[11.5px] font-medium text-emerald-300">
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                {t.cards.speed.badge}
              </span>
              <h3 className="mt-4 text-[20px] font-semibold tracking-tight text-white">
                {t.cards.speed.title}
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-zinc-400">
                {t.cards.speed.body}
              </p>
            </div>
            <div className="mt-6 space-y-2.5 rounded-xl border border-white/[0.08] bg-black/40 p-4">
              <div className="flex items-center justify-between text-[11.5px]">
                <span className="font-mono text-emerald-300">Exscind (document_start)</span>
                <span className="font-mono font-semibold text-emerald-300">0 ms</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                <div className="h-full w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]" />
              </div>
              <div className="flex items-center justify-between pt-1 text-[11.5px]">
                <span className="font-mono text-zinc-500">Legacy JS-hide extensions</span>
                <span className="font-mono text-amber-300">~380 ms flicker</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                <div className="h-full w-3/4 rounded-full bg-amber-400/70" />
              </div>
            </div>
          </div>
        </SpotlightCard>

        {/* Card 3: Focus Lock */}
        <SpotlightCard className="p-6 sm:p-7 lg:col-span-5">
          <div className="flex h-full flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-1 font-mono text-[11.5px] font-medium text-amber-300">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                {t.cards.lock.badge}
              </span>
              <h3 className="mt-4 text-[20px] font-semibold tracking-tight text-white">
                {t.cards.lock.title}
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-zinc-400">
                {t.cards.lock.body}
              </p>
            </div>
            <div className="mt-6 flex items-baseline justify-between rounded-xl border border-white/[0.08] bg-black/40 px-5 py-4">
              <span className="font-mono text-[32px] font-semibold tracking-tight text-amber-300">
                {t.cards.lock.metric}
              </span>
              <span className="text-[12.5px] font-medium text-zinc-400">
                {t.cards.lock.metricLabel}
              </span>
            </div>
          </div>
        </SpotlightCard>

        {/* Card 4: Local-first Privacy Terminal */}
        <SpotlightCard className="p-6 sm:p-7 lg:col-span-7">
          <div className="flex h-full flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 font-mono text-[11.5px] font-medium text-emerald-300">
                <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                {t.cards.privacy.badge}
              </span>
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
                  className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-black/40 px-3.5 py-3 text-[13px] font-medium text-zinc-200"
                >
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}
