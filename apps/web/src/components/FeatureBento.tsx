import type { CopyLocale } from "@aegis/core";
import { EyeOff, Globe, Lock, ShieldCheck, SlidersHorizontal, Zap } from "lucide-react";

interface FeatureBentoProps {
  locale: CopyLocale;
}

const BENTO_COPY = {
  zh: {
    eyebrow: "核心架构",
    title: "不只是隐藏首页，而是全站级的注意力边界。",
    subtitle:
      "从首页推荐流到专题分区、侧边栏与搜索结果，Exscind 在浏览器渲染第一帧前完成结构级剔除。",
    cards: {
      matrix: {
        badge: "5 平台 × 5 场景",
        title: "进入专题与频道页，依然保持克制",
        body: "支持 B 站、YouTube、知乎、X、小红书五大平台。不仅净化首页，还为专题/分区、侧边栏、搜索与导航提供独立开关。",
        sites: ["B站", "YouTube", "知乎", "X", "小红书"],
        scenes: ["首页流", "专题/频道", "侧边栏", "搜索净化", "导航诱饵"],
      },
      speed: {
        badge: "≤ 8.2 KB 极简内核",
        title: "首帧 0ms 零闪烁",
        body: "在 document_start 阶段直接注入声明式 CSS 规则，不依赖重型前端框架运行时，页面绝不先闪出推荐再消失。",
        metric: "0 ms",
        metricLabel: "首帧布局抖动",
      },
      lock: {
        badge: "认知摩擦防护",
        title: "专注锁与意图防火墙",
        body: "开启专注后，即使在浏览器后台或新标签页也无法轻易绕过。支持 150 字理性说明 + 60 秒冷静期与本地/BYOK 意图校验。",
        metric: "60 s",
        metricLabel: "冷静期强制缓冲",
      },
      privacy: {
        badge: "Local-First",
        title: "0 字节行为上传，账本完全留在本地",
        body: "你的浏览记录、拦截统计与专注时长仅存于本地 IndexedDB。无遥测埋点、无账号强制绑定，源码在 GitHub 公开可审计。",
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
        body: "Covers Bilibili, YouTube, Zhihu, X, and Xiaohongshu with independent toggles for home, section/channel, sidebar, search, and nav.",
        sites: ["Bilibili", "YouTube", "Zhihu", "X", "Xiaohongshu"],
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
        body: "Your browsing history, block counts, and focus sessions never leave local IndexedDB. Zero telemetry, auditable on GitHub.",
        points: ["Zero telemetry", "Local IndexedDB ledger", "Open-source rules"],
      },
    },
  },
} as const;

export function FeatureBento({ locale }: FeatureBentoProps) {
  const t = locale === "zh-CN" ? BENTO_COPY.zh : BENTO_COPY.en;

  return (
    <section
      id="features"
      aria-label={t.eyebrow}
      className="mx-auto max-w-[1120px] px-6 py-24"
    >
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-[12px] font-medium text-sage shadow-aegis-xs">
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          {t.eyebrow}
        </span>
        <h2 className="mt-4 text-[28px] font-semibold leading-[1.2] tracking-display text-ink sm:text-[36px]">
          {t.title}
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{t.subtitle}</p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Card 1: 5 Sites x 5 Scenes */}
        <article className="aegis-card-elevated rounded-2xl p-6 sm:p-7 lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-2.5 py-1 text-[12px] font-medium text-sage">
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              {t.cards.matrix.badge}
            </span>
          </div>
          <h3 className="mt-4 text-[20px] font-semibold tracking-tight text-ink">
            {t.cards.matrix.title}
          </h3>
          <p className="mt-2 text-[14px] leading-relaxed text-muted">
            {t.cards.matrix.body}
          </p>
          <div className="mt-6 rounded-xl border border-border bg-surface-subtle p-4">
            <div className="flex flex-wrap gap-2">
              {t.cards.matrix.sites.map((site) => (
                <span
                  key={site}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-[12px] font-medium text-ink shadow-aegis-xs"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-sage" aria-hidden="true" />
                  {site}
                </span>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
              {t.cards.matrix.scenes.map((scene) => (
                <div
                  key={scene}
                  className="flex items-center justify-between rounded-lg border border-border bg-card px-2.5 py-2 text-[11.5px] font-medium text-muted"
                >
                  <span>{scene}</span>
                  <EyeOff className="h-3 w-3 text-sage" aria-hidden="true" />
                </div>
              ))}
            </div>
          </div>
        </article>

        {/* Card 2: 0ms First Frame */}
        <article className="aegis-card-elevated flex flex-col justify-between rounded-2xl p-6 sm:p-7 lg:col-span-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-2.5 py-1 text-[12px] font-medium text-sage">
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              {t.cards.speed.badge}
            </span>
            <h3 className="mt-4 text-[20px] font-semibold tracking-tight text-ink">
              {t.cards.speed.title}
            </h3>
            <p className="mt-2 text-[14px] leading-relaxed text-muted">
              {t.cards.speed.body}
            </p>
          </div>
          <div className="mt-6 flex items-baseline justify-between rounded-xl border border-border bg-surface-subtle px-5 py-4">
            <span className="font-mono text-[32px] font-semibold tracking-tight text-sage">
              {t.cards.speed.metric}
            </span>
            <span className="text-[12.5px] font-medium text-muted">
              {t.cards.speed.metricLabel}
            </span>
          </div>
        </article>

        {/* Card 3: Focus Lock */}
        <article className="aegis-card-elevated flex flex-col justify-between rounded-2xl p-6 sm:p-7 lg:col-span-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ochre-soft px-2.5 py-1 text-[12px] font-medium text-ochre">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              {t.cards.lock.badge}
            </span>
            <h3 className="mt-4 text-[20px] font-semibold tracking-tight text-ink">
              {t.cards.lock.title}
            </h3>
            <p className="mt-2 text-[14px] leading-relaxed text-muted">
              {t.cards.lock.body}
            </p>
          </div>
          <div className="mt-6 flex items-baseline justify-between rounded-xl border border-border bg-surface-subtle px-5 py-4">
            <span className="font-mono text-[32px] font-semibold tracking-tight text-ochre">
              {t.cards.lock.metric}
            </span>
            <span className="text-[12.5px] font-medium text-muted">
              {t.cards.lock.metricLabel}
            </span>
          </div>
        </article>

        {/* Card 4: Local-first Privacy */}
        <article className="aegis-card-elevated flex flex-col justify-between rounded-2xl p-6 sm:p-7 lg:col-span-7">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-2.5 py-1 text-[12px] font-medium text-sage">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {t.cards.privacy.badge}
            </span>
            <h3 className="mt-4 text-[20px] font-semibold tracking-tight text-ink">
              {t.cards.privacy.title}
            </h3>
            <p className="mt-2 text-[14px] leading-relaxed text-muted">
              {t.cards.privacy.body}
            </p>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {t.cards.privacy.points.map((point) => (
              <div
                key={point}
                className="flex items-center gap-2 rounded-xl border border-border bg-surface-subtle px-3.5 py-3 text-[13px] font-medium text-ink"
              >
                <ShieldCheck className="h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}
