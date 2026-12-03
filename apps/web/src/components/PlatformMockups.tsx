import { lazy, Suspense } from "react";
import type { CopyLocale } from "@aegis/core";
import { Play } from "lucide-react";
import type { SandboxSiteId, SiteCopy } from "../copy/landing";

export type { SandboxSiteId };

const PlatformExtraNoiseView = lazy(() =>
  import("./PlatformExtraMockups").then((m) => ({ default: m.PlatformExtraNoiseView })),
);

/* Restrained editorial thumbnail surfaces — realistic, never rainbow clipart */
export const FILM_FRAMES = [
  "from-[#EAECEF] to-[#DCE1E8]",
  "from-[#EFEBE6] to-[#E3DDD5]",
  "from-[#E6ECF3] to-[#D8E2EE]",
  "from-[#EDEAEF] to-[#E0DBE6]",
  "from-[#E8EEEC] to-[#DAE4E0]",
  "from-[#EFEAE8] to-[#E4DCDA]",
] as const;

const BILI_VIEWS_ZH = ["128.4万", "46.2万", "89.7万", "31.5万", "64.1万", "19.8万"] as const;
const BILI_VIEWS_EN = ["1.28M", "462K", "897K", "315K", "641K", "198K"] as const;
const BILI_DURATIONS = ["08:24", "14:06", "05:42", "11:18", "06:55", "19:30"] as const;
const YT_DURATIONS = ["12:41", "08:19", "24:05", "15:32", "09:47", "18:14"] as const;

const FEATURED_UI_COPY = {
  zh: {
    biliChips: ["推荐", "番剧", "直播", "热门"],
    ytChips: ["全部", "Shorts", "音乐", "游戏", "播客", "最新推荐"],
  },
  en: {
    biliChips: ["For You", "Anime", "Live", "Popular"],
    ytChips: ["All", "Shorts", "Music", "Gaming", "Podcasts", "Recently uploaded"],
  },
} as const;

export function PlatformNoiseView({
  site,
  locale,
  current,
}: {
  readonly site: SandboxSiteId;
  readonly locale: CopyLocale;
  readonly current: SiteCopy;
}) {
  if (site !== "bilibili" && site !== "youtube") {
    return (
      <Suspense fallback={<div className="min-h-[300px]" />}>
        <PlatformExtraNoiseView site={site} locale={locale} current={current} />
      </Suspense>
    );
  }

  const isZh = locale === "zh-CN";
  const ui = isZh ? FEATURED_UI_COPY.zh : FEATURED_UI_COPY.en;

  if (site === "youtube") {
    return (
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_188px]">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {ui.ytChips.map((chip, i) => (
              <span
                key={chip}
                className={
                  i === 0
                    ? "rounded-lg bg-[#111111] px-2.5 py-1 text-[11px] font-medium text-white"
                    : "rounded-lg bg-black/[0.05] px-2.5 py-1 text-[11px] text-neutral-600"
                }
              >
                {chip}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {current.cards.map((card, idx) => (
              <article key={card.title} className="overflow-hidden rounded-xl bg-white p-2">
                <div
                  className={`relative flex h-24 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br ${FILM_FRAMES[(idx + 2) % FILM_FRAMES.length]}`}
                >
                  <FilmComposition index={idx + 1} />
                  <span className="relative z-[1] inline-flex h-6 w-9 items-center justify-center rounded-md bg-black/75 text-white">
                    <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                  </span>
                  <span className="absolute bottom-1.5 right-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[9.5px] font-medium text-white tabular-nums">
                    {YT_DURATIONS[idx % YT_DURATIONS.length]}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-[12px] font-medium leading-[1.4] text-[#111111]">
                  {card.title}
                </p>
                <p className="mt-1 truncate text-[10.5px] text-neutral-500">
                  {card.meta} · {card.badge}
                </p>
              </article>
            ))}
          </div>
        </div>
        <TrendingRail current={current} />
      </div>
    );
  }

  const views = isZh ? BILI_VIEWS_ZH : BILI_VIEWS_EN;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_188px]">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {ui.biliChips.map((chip, i) => (
            <span
              key={chip}
              className={
                i === 0
                  ? "rounded-lg bg-[#111111] px-2.5 py-1 text-[11px] font-medium text-white"
                  : "rounded-lg bg-black/[0.05] px-2.5 py-1 text-[11px] text-neutral-600"
              }
            >
              {chip}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {current.cards.map((card, idx) => (
            <article key={card.title} className="overflow-hidden rounded-xl bg-white p-2">
              <div
                className={`relative flex h-24 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br ${FILM_FRAMES[idx % FILM_FRAMES.length]}`}
              >
                <FilmComposition index={idx} />
                <span className="relative z-[1] inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-white">
                  <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                </span>
                <span className="absolute bottom-1.5 left-1.5 rounded bg-black/65 px-1.5 py-0.5 text-[9.5px] text-white tabular-nums">
                  {views[idx % views.length]}
                </span>
                <span className="absolute bottom-1.5 right-1.5 rounded bg-black/65 px-1.5 py-0.5 text-[9.5px] text-white tabular-nums">
                  {BILI_DURATIONS[idx % BILI_DURATIONS.length]}
                </span>
              </div>
              <p className="mt-2 line-clamp-2 text-[12px] font-medium leading-[1.4] text-[#111111]">
                {card.title}
              </p>
              <p className="mt-1 truncate text-[10.5px] text-neutral-500">
                {card.meta} · {card.badge}
              </p>
            </article>
          ))}
        </div>
      </div>
      <TrendingRail current={current} />
    </div>
  );
}

const FILM_VARIANTS = [
  <g key="0">
    <rect x="20" y="16" width="72" height="44" rx="5" strokeOpacity="0.18" />
    <path d="M104 26H142M104 36H132M104 46H122" strokeOpacity="0.16" strokeWidth="1.5" />
  </g>,
  <g key="1">
    <circle cx="80" cy="40" r="24" strokeOpacity="0.16" />
    <line x1="20" y1="64" x2="140" y2="64" strokeOpacity="0.12" />
  </g>,
  <g key="2" stroke="none" fill="currentColor">
    {[
      [24, 34, 30, 0.08],
      [44, 24, 40, 0.12],
      [64, 30, 34, 0.09],
      [84, 18, 46, 0.14],
      [104, 28, 36, 0.1],
      [124, 22, 42, 0.11],
    ].map(([x, y, h, o]) => (
      <rect key={x} x={x} y={y} width="12" height={h} rx="2" fillOpacity={o} />
    ))}
  </g>,
  <g key="3">
    <rect x="18" y="14" width="124" height="52" rx="6" strokeOpacity="0.14" />
    <path d="M32 30H128M32 42H108" strokeOpacity="0.14" strokeWidth="1.5" />
  </g>,
  <g key="4">
    <path d="M0 54Q40 28 80 46T160 34" strokeOpacity="0.18" strokeWidth="1.3" />
    <circle cx="118" cy="24" r="9" strokeOpacity="0.16" />
  </g>,
  <g key="5">
    <rect x="44" y="18" width="72" height="44" rx="6" strokeOpacity="0.16" />
    <circle cx="80" cy="40" r="10" strokeOpacity="0.18" />
  </g>,
] as const;

export function FilmComposition({ index }: { readonly index: number }) {
  return (
    <svg
      viewBox="0 0 160 80"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-neutral-900"
    >
      {FILM_VARIANTS[index % 6]}
    </svg>
  );
}

export function TrendingRail({
  current,
}: {
  readonly current: SiteCopy;
  readonly accentClass?: string;
}) {
  return (
    <div className="flex flex-col justify-between rounded-xl bg-white p-3.5">
      <div>
        <p className="text-[11.5px] font-medium text-neutral-500">
          {current.trendingTitle}
        </p>
        <ul className="mt-2.5 space-y-2">
          {current.trending.map((item, i) => (
            <li
              key={item}
              className="flex items-center gap-2 text-[11.5px] leading-[1.35] text-neutral-700"
            >
              <span className="w-3 text-[10.5px] text-neutral-400 tabular-nums">
                {i + 1}
              </span>
              <span className="truncate">{item.replace(/^\d+\.\s*/, "")}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-3 border-t border-black/[0.06] pt-2 text-[10.5px] text-neutral-400">
        {current.notices}
      </p>
    </div>
  );
}
