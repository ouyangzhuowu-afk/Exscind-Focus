import { useState } from "react";
import type { CopyLocale, SiteId } from "@aegis/core";
import { Check, EyeOff, Lock, ShieldCheck, Terminal, Zap } from "lucide-react";
import { CrosshairCorners, FadeUp, SiteLogo, SpecularCell } from "./MotionPrimitives";

interface FeatureBentoProps {
  locale: CopyLocale;
}

const SCENE_IDS = ["home", "section", "sidebar", "search", "nav"] as const;
type SceneId = (typeof SCENE_IDS)[number];

const BENTO_COPY = {
  zh: {
    eyebrow: "ARCHITECTURE",
    title: "不只是隐藏首页，而是全站级的注意力边界。",
    subtitle:
      "从首页推荐流到专题分区、侧边栏与搜索结果，Exscind 在浏览器渲染第一帧前完成结构级剔除，并在首页给出克制的静默入口。",
    cards: {
      matrix: {
        index: "01",
        badge: "6 平台 × 5 场景",
        title: "进入专题与频道页，依然保持克制",
        body: "支持 B 站、YouTube、知乎、X、小红书、抖音六大平台。点选下方场景即可预览各模块独立控制能力。",
        sites: [
          { id: "bilibili" as SiteId, label: "B站" },
          { id: "youtube" as SiteId, label: "YouTube" },
          { id: "zhihu" as SiteId, label: "知乎" },
          { id: "x" as SiteId, label: "X" },
          { id: "xiaohongshu" as SiteId, label: "小红书" },
          { id: "douyin" as SiteId, label: "抖音" },
        ],
        scenes: {
          home: "首页流",
          section: "专题/频道",
          sidebar: "侧边栏",
          search: "搜索净化",
          nav: "导航诱饵",
        } satisfies Record<SceneId, string>,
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
        badge: "6 Sites × 5 Scenes",
        title: "Quiet even inside topic sections & channels",
        body: "Covers Bilibili, YouTube, Zhihu, X, Xiaohongshu, and Douyin with independent switches per route scene.",
        sites: [
          { id: "bilibili" as SiteId, label: "Bilibili" },
          { id: "youtube" as SiteId, label: "YouTube" },
          { id: "zhihu" as SiteId, label: "Zhihu" },
          { id: "x" as SiteId, label: "X" },
          { id: "xiaohongshu" as SiteId, label: "Xiaohongshu" },
          { id: "douyin" as SiteId, label: "Douyin" },
        ],
        scenes: {
          home: "Home Feed",
          section: "Sections",
          sidebar: "Sidebar",
          search: "Search",
          nav: "Nav Bait",
        } satisfies Record<SceneId, string>,
      },
      speed: {
        index: "02",
        badge: "≤ 8.2 KB Instant Load",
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
        body: "Your browsing history, block counts, and focus sessions stay strictly on this device. Auditable on GitHub.",
        points: ["Zero telemetry", "Device-only storage", "Open-source rules"],
      },
    },
  },
} as const;

export function FeatureBento({ locale }: FeatureBentoProps) {
  const t = locale === "zh-CN" ? BENTO_COPY.zh : BENTO_COPY.en;
  const [activeScenes, setActiveScenes] = useState<SceneId[]>([...SCENE_IDS]);
  const isShielded = (scene: SceneId) => activeScenes.includes(scene);

  return (
    <section
      id="features"
      aria-label={t.eyebrow}
      className="border-b border-white/[0.08] bg-[#08080A]"
    >
      <div className="relative mx-auto max-w-[1120px] border-x border-white/[0.08] px-5 py-24 sm:px-8">
        <CrosshairCorners />

        <FadeUp className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-zinc-500">
              {t.eyebrow}
            </p>
            <h2 className="font-editorial silver-ink mt-3 text-[32px] font-normal leading-[1.18] tracking-[-0.02em] sm:text-[42px]">
              {t.title}
            </h2>
          </div>
          <p className="text-[14.5px] leading-[1.8] text-zinc-400 lg:col-span-5">{t.subtitle}</p>
        </FadeUp>

        <div className="mt-12 grid grid-cols-1 border-l border-t border-white/[0.08] lg:grid-cols-12">
          {/* Cell 01: Interactive Live Wireframe Route Matrix */}
          <SpecularCell className="p-6 sm:p-8 lg:col-span-7">
            <div className="flex items-center justify-between font-mono text-[11px] text-zinc-500">
              <span>{t.cards.matrix.index}</span>
              <span className="rounded border border-white/10 bg-white/[0.03] px-2 py-0.5 text-zinc-400">
                {t.cards.matrix.badge}
              </span>
            </div>
            <h3 className="mt-4 text-[19px] font-medium tracking-[-0.015em] text-white">
              {t.cards.matrix.title}
            </h3>
            <p className="mt-2 text-[13.5px] leading-[1.7] text-zinc-400">
              {t.cards.matrix.body}
            </p>

            {/* Live Interactive Browser Wireframe Schematic */}
            <div className="mt-6 rounded-lg border border-white/[0.08] bg-[#050506] p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {t.cards.matrix.sites.map((site) => (
                    <span
                      key={site.id}
                      className="inline-flex items-center gap-1.5 rounded border border-white/[0.08] bg-[#0B0B0E] px-2 py-0.5 text-[11px] text-zinc-300"
                    >
                      <SiteLogo site={site.id} locale={locale} className="h-3 w-3 text-zinc-400" />
                      {site.label}
                    </span>
                  ))}
                </div>
                <span className="font-mono text-[10px] text-zinc-500">
                  {activeScenes.length} / 5 SHIELDED
                </span>
              </div>

              {/* Miniature Wireframe */}
              <div className="rounded-md border border-white/[0.08] bg-[#08080A] p-2.5">
                {/* Top Nav + Search */}
                <div className="flex items-center gap-2 border-b border-white/[0.06] pb-2">
                  <div className="h-5 flex-1 rounded border border-white/25 bg-white/[0.08] px-2 flex items-center">
                    <span className="font-mono text-[9.5px] text-zinc-200">
                      SEARCH · {isShielded("search") ? "CLEAN" : "SUGGESTIONS"}
                    </span>
                  </div>
                  <div
                    className={`h-5 w-20 rounded border px-1.5 flex items-center justify-center font-mono text-[9px] transition-all duration-200 ${
                      isShielded("nav")
                        ? "border-white/[0.05] bg-white/[0.01] text-zinc-600 line-through opacity-45"
                        : "border-white/15 bg-white/[0.05] text-zinc-300"
                    }`}
                  >
                    NAV BAIT
                  </div>
                </div>
                {/* Body: Sidebar + Feed + Sections */}
                <div className="mt-2 grid grid-cols-12 gap-2">
                  <div
                    className={`col-span-3 rounded border p-2 font-mono text-[9px] transition-all duration-200 ${
                      isShielded("sidebar")
                        ? "border-white/[0.05] bg-white/[0.01] text-zinc-600 opacity-45"
                        : "border-white/15 bg-white/[0.04] text-zinc-300"
                    }`}
                  >
                    SIDEBAR
                  </div>
                  <div
                    className={`col-span-5 rounded border p-2 font-mono text-[9px] transition-all duration-200 ${
                      isShielded("home")
                        ? "border-white/[0.05] bg-white/[0.01] text-zinc-600 opacity-45"
                        : "border-white/15 bg-white/[0.04] text-zinc-300"
                    }`}
                  >
                    HOME FEED
                  </div>
                  <div
                    className={`col-span-4 rounded border p-2 font-mono text-[9px] transition-all duration-200 ${
                      isShielded("section")
                        ? "border-white/[0.05] bg-white/[0.01] text-zinc-600 opacity-45"
                        : "border-white/15 bg-white/[0.04] text-zinc-300"
                    }`}
                  >
                    SECTIONS
                  </div>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-5">
                {SCENE_IDS.map((sceneId) => {
                  const label = t.cards.matrix.scenes[sceneId];
                  const enabled = isShielded(sceneId);
                  return (
                    <button
                      key={sceneId}
                      type="button"
                      aria-pressed={enabled}
                      onClick={() =>
                        setActiveScenes((prev) =>
                          prev.includes(sceneId) ? prev.filter((x) => x !== sceneId) : [...prev, sceneId],
                        )
                      }
                      className={`btn-tactile flex items-center justify-between rounded border px-2.5 py-1.5 text-[11px] font-medium ${
                        enabled
                          ? "border-white bg-white text-black"
                          : "border-white/[0.09] bg-[#0B0B0E] text-zinc-500 hover:border-white/25 hover:text-zinc-200"
                      }`}
                    >
                      <span>{label}</span>
                      <EyeOff className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>
          </SpecularCell>

          {/* Cell 02: Animated 0ms Paint Frame Ruler */}
          <SpecularCell className="p-6 sm:p-8 lg:col-span-5">
            <div className="flex h-full flex-col justify-between">
              <div>
                <div className="flex items-center justify-between font-mono text-[11px] text-zinc-500">
                  <span>{t.cards.speed.index}</span>
                  <span className="inline-flex items-center gap-1 rounded border border-white/10 bg-white/[0.03] px-2 py-0.5 text-zinc-400">
                    <Zap className="h-3 w-3" aria-hidden="true" />
                    {t.cards.speed.badge}
                  </span>
                </div>
                <h3 className="mt-4 text-[19px] font-medium tracking-[-0.015em] text-white">
                  {t.cards.speed.title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-[1.7] text-zinc-400">
                  {t.cards.speed.body}
                </p>
              </div>

              <div className="relative mt-6 overflow-hidden rounded-lg border border-white/[0.08] bg-[#050506] p-4">
                <div className="mb-3 flex justify-between font-mono text-[9.5px] text-zinc-600">
                  <span>0ms</span>
                  <span>16ms</span>
                  <span>120ms</span>
                  <span>380ms</span>
                </div>
                <div className="relative space-y-3">
                  <div
                    aria-hidden="true"
                    className="playhead-sweep pointer-events-none absolute inset-y-0 left-0 w-px bg-gradient-to-b from-white/70 via-white/30 to-transparent"
                  />
                  <div>
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="text-white">
                        {locale === "zh-CN" ? "Exscind (首帧防护)" : "Exscind (First-frame shield)"}
                      </span>
                      <span className="font-medium text-emerald-400">0 ms</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div className="h-full w-1.5 rounded-full bg-white" />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="text-zinc-500">Legacy JS-hide extensions</span>
                      <span className="text-zinc-400">~380 ms flicker</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div className="h-full w-3/4 rounded-full bg-zinc-600" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </SpecularCell>

          {/* Cell 03: Tactile Mechanical Focus Aperture */}
          <SpecularCell className="p-6 sm:p-8 lg:col-span-5">
            <div className="flex h-full flex-col justify-between">
              <div>
                <div className="flex items-center justify-between font-mono text-[11px] text-zinc-500">
                  <span>{t.cards.lock.index}</span>
                  <span className="inline-flex items-center gap-1 rounded border border-white/10 bg-white/[0.03] px-2 py-0.5 text-zinc-400">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    {t.cards.lock.badge}
                  </span>
                </div>
                <h3 className="mt-4 text-[19px] font-medium tracking-[-0.015em] text-white">
                  {t.cards.lock.title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-[1.7] text-zinc-400">
                  {t.cards.lock.body}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between rounded-lg border border-white/[0.08] bg-[#050506] px-5 py-4">
                <div>
                  <p className="font-editorial text-[42px] leading-none tracking-[-0.02em] text-white">
                    {t.cards.lock.metric}
                  </p>
                  <p className="mt-1.5 font-mono text-[11px] text-zinc-500">
                    {t.cards.lock.metricLabel}
                  </p>
                </div>
                <svg viewBox="0 0 84 84" className="h-16 w-16 shrink-0" aria-hidden="true">
                  <circle cx="42" cy="42" r="34" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                  <circle
                    cx="42"
                    cy="42"
                    r="27"
                    fill="none"
                    stroke="rgba(255,255,255,0.22)"
                    strokeWidth="1"
                    strokeDasharray="2 5"
                  />
                  <circle
                    cx="42"
                    cy="42"
                    r="34"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeDasharray="145 214"
                    transform="rotate(-90 42 42)"
                  />
                  <circle cx="42" cy="42" r="2.5" fill="#FFFFFF" />
                </svg>
              </div>
            </div>
          </SpecularCell>

          {/* Cell 04: Local-First Zero-Egress Boundary Diagram */}
          <SpecularCell className="p-6 sm:p-8 lg:col-span-7">
            <div className="flex h-full flex-col justify-between">
              <div>
                <div className="flex items-center justify-between font-mono text-[11px] text-zinc-500">
                  <span>{t.cards.privacy.index}</span>
                  <span className="inline-flex items-center gap-1 rounded border border-white/10 bg-white/[0.03] px-2 py-0.5 text-zinc-400">
                    <Terminal className="h-3 w-3" aria-hidden="true" />
                    {t.cards.privacy.badge}
                  </span>
                </div>
                <h3 className="mt-4 text-[19px] font-medium tracking-[-0.015em] text-white">
                  {t.cards.privacy.title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-[1.7] text-zinc-400">
                  {t.cards.privacy.body}
                </p>
              </div>

              <div className="mt-6 space-y-3">
                {/* Zero-Egress Flow Diagram */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#050506] px-4 py-3 font-mono text-[10.5px]">
                  <span className="rounded border border-white/15 bg-white/[0.04] px-2 py-1 text-zinc-200">
                    {locale === "zh-CN" ? "浏览器页面" : "Browser Page"}
                  </span>
                  <div className="relative h-px min-w-[48px] flex-1 bg-white/15">
                    <span
                      aria-hidden="true"
                      className="pulse-orbit absolute -top-[2.5px] left-0 h-1.5 w-1.5 rounded-full bg-white"
                    />
                  </div>
                  <span className="rounded border border-white/20 bg-white/[0.06] px-2 py-1 text-white">
                    {locale === "zh-CN" ? "本地浏览器存储" : "Local Storage"}
                  </span>
                  <span className="px-1.5 text-zinc-600">||</span>
                  <span className="inline-flex items-center gap-1 text-zinc-500 line-through">
                    <ShieldCheck className="h-3 w-3 text-emerald-400 no-underline" aria-hidden="true" />
                    Cloud (0 B/s)
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {t.cards.privacy.points.map((point) => (
                    <div
                      key={point}
                      className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#050506] px-3 py-2.5 text-[12.5px] font-medium text-zinc-200"
                    >
                      <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </SpecularCell>
        </div>
      </div>
    </section>
  );
}
