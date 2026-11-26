import { useState } from "react";
import type { CopyLocale, SiteId } from "@aegis/core";
import { Check, EyeOff } from "lucide-react";
import { FadeUp, SectionIndex, SiteLogo } from "./MotionPrimitives";

interface FeatureBentoProps {
  locale: CopyLocale;
}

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
      className="border-b border-[#141413]/10 bg-[#F6F4EE]"
    >
      <div className="mx-auto max-w-[1160px] px-5 py-24 sm:px-8 sm:py-28">
        <FadeUp className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionIndex index="02" label={t.eyebrow} />
            <h2 className="font-editorial mt-4 text-[32px] font-normal leading-[1.18] tracking-[-0.02em] text-[#141413] sm:text-[44px]">
              {t.title}
            </h2>
          </div>
          <p className="text-[15px] leading-[1.8] text-[#5C5A54] lg:col-span-5">{t.subtitle}</p>
        </FadeUp>

        <div className="mt-14 grid grid-cols-1 border-l border-t border-[#141413]/12 lg:grid-cols-12">
          {/* Cell 01 */}
          <article className="border-b border-r border-[#141413]/12 bg-[#F6F4EE] p-7 transition-colors duration-200 hover:bg-[#FCFBF8] sm:p-9 lg:col-span-7">
            <div className="flex items-center justify-between font-mono text-[11px] text-[#8A877F]">
              <span>{t.cards.matrix.index}</span>
              <span className="rounded-[4px] border border-[#141413]/12 px-2 py-0.5 text-[#5C5A54]">
                {t.cards.matrix.badge}
              </span>
            </div>
            <h3 className="mt-5 text-[20px] font-medium tracking-[-0.015em] text-[#141413]">
              {t.cards.matrix.title}
            </h3>
            <p className="mt-2.5 text-[14px] leading-[1.7] text-[#5C5A54]">
              {t.cards.matrix.body}
            </p>
            <div className="mt-7 border-t border-[#141413]/10 pt-5">
              <div className="flex flex-wrap gap-2">
                {t.cards.matrix.sites.map((site) => (
                  <span
                    key={site.id}
                    className="inline-flex items-center gap-1.5 rounded-[5px] border border-[#141413]/12 bg-[#FCFBF8] px-2.5 py-1 text-[12px] text-[#3E3D39]"
                  >
                    <SiteLogo site={site.id} className="h-3.5 w-3.5 text-[#5C5A54]" />
                    {site.label}
                  </span>
                ))}
              </div>
              <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-5">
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
                      className={`btn-tactile flex items-center justify-between rounded-[5px] border px-2.5 py-2 text-[11.5px] font-medium ${
                        enabled
                          ? "border-[#141413] bg-[#141413] text-[#F6F4EE]"
                          : "border-[#141413]/15 bg-transparent text-[#5C5A54] hover:border-[#141413]/35 hover:text-[#141413]"
                      }`}
                    >
                      <span>{scene}</span>
                      <EyeOff className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>
          </article>

          {/* Cell 02 */}
          <article className="flex flex-col justify-between border-b border-r border-[#141413]/12 bg-[#F6F4EE] p-7 transition-colors duration-200 hover:bg-[#FCFBF8] sm:p-9 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between font-mono text-[11px] text-[#8A877F]">
                <span>{t.cards.speed.index}</span>
                <span className="rounded-[4px] border border-[#141413]/12 px-2 py-0.5 text-[#5C5A54]">
                  {t.cards.speed.badge}
                </span>
              </div>
              <h3 className="mt-5 text-[20px] font-medium tracking-[-0.015em] text-[#141413]">
                {t.cards.speed.title}
              </h3>
              <p className="mt-2.5 text-[14px] leading-[1.7] text-[#5C5A54]">
                {t.cards.speed.body}
              </p>
            </div>
            <div className="mt-7 space-y-3 border-t border-[#141413]/10 pt-5">
              <div className="flex items-center justify-between font-mono text-[11.5px]">
                <span className="text-[#141413]">Exscind (document_start)</span>
                <span className="font-medium text-[#141413]">0 ms</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E6E2D8]">
                <div className="h-full w-1.5 rounded-full bg-[#141413]" />
              </div>
              <div className="flex items-center justify-between pt-1 font-mono text-[11.5px]">
                <span className="text-[#7A7770]">Legacy JS-hide extensions</span>
                <span className="text-[#A45B2A]">~380 ms flicker</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E6E2D8]">
                <div className="h-full w-3/4 rounded-full bg-[#A45B2A]/75" />
              </div>
            </div>
          </article>

          {/* Cell 03 */}
          <article className="flex flex-col justify-between border-b border-r border-[#141413]/12 bg-[#F6F4EE] p-7 transition-colors duration-200 hover:bg-[#FCFBF8] sm:p-9 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between font-mono text-[11px] text-[#8A877F]">
                <span>{t.cards.lock.index}</span>
                <span className="rounded-[4px] border border-[#141413]/12 px-2 py-0.5 text-[#5C5A54]">
                  {t.cards.lock.badge}
                </span>
              </div>
              <h3 className="mt-5 text-[20px] font-medium tracking-[-0.015em] text-[#141413]">
                {t.cards.lock.title}
              </h3>
              <p className="mt-2.5 text-[14px] leading-[1.7] text-[#5C5A54]">
                {t.cards.lock.body}
              </p>
            </div>
            <div className="mt-7 flex items-baseline justify-between border-t border-[#141413]/10 pt-5">
              <span className="font-editorial text-[52px] leading-none tracking-[-0.02em] text-[#141413]">
                {t.cards.lock.metric}
              </span>
              <span className="font-mono text-[11.5px] text-[#7A7770]">
                {t.cards.lock.metricLabel}
              </span>
            </div>
          </article>

          {/* Cell 04 */}
          <article className="flex flex-col justify-between border-b border-r border-[#141413]/12 bg-[#F6F4EE] p-7 transition-colors duration-200 hover:bg-[#FCFBF8] sm:p-9 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between font-mono text-[11px] text-[#8A877F]">
                <span>{t.cards.privacy.index}</span>
                <span className="rounded-[4px] border border-[#141413]/12 px-2 py-0.5 text-[#5C5A54]">
                  {t.cards.privacy.badge}
                </span>
              </div>
              <h3 className="mt-5 text-[20px] font-medium tracking-[-0.015em] text-[#141413]">
                {t.cards.privacy.title}
              </h3>
              <p className="mt-2.5 text-[14px] leading-[1.7] text-[#5C5A54]">
                {t.cards.privacy.body}
              </p>
            </div>
            <div className="mt-7 grid grid-cols-1 gap-2.5 border-t border-[#141413]/10 pt-5 sm:grid-cols-3">
              {t.cards.privacy.points.map((point) => (
                <div
                  key={point}
                  className="flex items-center gap-2 rounded-[5px] border border-[#141413]/10 bg-[#FCFBF8] px-3.5 py-2.5 text-[12.5px] font-medium text-[#272725]"
                >
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#2F5D4E]" aria-hidden="true" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
