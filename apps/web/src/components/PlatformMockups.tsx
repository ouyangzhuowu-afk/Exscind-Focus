import { lazy, Suspense } from "react";
import type { CopyLocale } from "@aegis/core";
import { Flame, Play, Tv } from "lucide-react";
import type { SandboxSiteId, SiteCopy } from "../copy/landing";

export type { SandboxSiteId };

const PlatformExtraNoiseView = lazy(() =>
  import("./PlatformExtraMockups").then((m) => ({ default: m.PlatformExtraNoiseView })),
);

/* Vivid, noisy thumbnail palettes so "before" genuinely feels visually busy against the calm white "after" */
export const FILM_FRAMES = [
  "from-rose-200 via-pink-100 to-orange-100",
  "from-amber-200 via-yellow-100 to-rose-100",
  "from-sky-200 via-indigo-100 to-purple-100",
  "from-orange-200 via-amber-100 to-pink-100",
  "from-fuchsia-200 via-rose-100 to-amber-100",
  "from-cyan-200 via-sky-100 to-indigo-100",
] as const;

const BILI_VIEWS_ZH = ["128.4万", "46.2万", "89.7万", "31.5万", "64.1万", "19.8万"] as const;
const BILI_VIEWS_EN = ["1.28M", "462K", "897K", "315K", "641K", "198K"] as const;
const BILI_DURATIONS = ["08:24", "14:06", "05:42", "11:18", "06:55", "19:30"] as const;
const YT_DURATIONS = ["12:41", "08:19", "24:05", "15:32", "09:47", "18:14"] as const;

const FEATURED_UI_COPY = {
  zh: {
    biliHeader: "推荐流",
    biliChips: ["番剧", "直播", "热门"],
    biliTag: "猜你喜欢",
    ytChips: ["全部", "Shorts", "音乐", "游戏", "播客", "最新推荐"],
  },
  en: {
    biliHeader: "For You",
    biliChips: ["Anime", "Live", "Popular"],
    biliTag: "For you feed",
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
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_196px]">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {ui.ytChips.map((chip, i) => (
              <span
                key={chip}
                className={
                  i === 0
                    ? "rounded-lg bg-[#111318] px-2.5 py-1 text-[10.5px] font-semibold text-white"
                    : i === 1
                      ? "rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[10.5px] font-semibold text-red-600"
                      : "rounded-lg bg-slate-200/75 px-2.5 py-1 text-[10.5px] text-slate-700"
                }
              >
                {chip}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {current.cards.map((card, idx) => (
              <article
                key={card.title}
                className="overflow-hidden rounded-xl border border-slate-200/90 bg-white p-2 shadow-xs"
              >
                <div
                  className={`relative flex h-20 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br ${FILM_FRAMES[(idx + 2) % FILM_FRAMES.length]}`}
                >
                  <FilmComposition index={idx + 1} />
                  <span className="relative z-[1] inline-flex h-6 w-9 items-center justify-center rounded-md bg-[#DC2626] text-white shadow-sm">
                    <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                  </span>
                  <span className="absolute bottom-1.5 right-1.5 rounded bg-slate-900/80 px-1.5 py-0.5 font-mono text-[9.5px] text-white">
                    {YT_DURATIONS[idx % YT_DURATIONS.length]}
                  </span>
                  <span
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[#DC2626]"
                    style={{ width: `${30 + idx * 11}%` }}
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-2 line-clamp-2 text-[11.5px] font-medium leading-[1.35] text-slate-900">
                  {card.title}
                </p>
                <div className="mt-1 flex items-center justify-between gap-1">
                  <span className="truncate text-[10px] text-slate-500">{card.meta}</span>
                  <span className="shrink-0 rounded bg-red-50 px-1.5 py-0.5 text-[9.5px] font-semibold text-red-600">
                    {card.badge}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
        <TrendingRail current={current} accentClass="text-red-600" />
      </div>
    );
  }

  const views = isZh ? BILI_VIEWS_ZH : BILI_VIEWS_EN;

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_196px]">
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-pink-200/70 bg-white px-3 py-1.5 shadow-xs">
          <div className="flex items-center gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1 font-semibold text-[#E11D6C]">
              <Tv className="h-3.5 w-3.5" aria-hidden="true" />
              {ui.biliHeader}
            </span>
            {ui.biliChips.map((chip) => (
              <span key={chip} className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">
                {chip}
              </span>
            ))}
          </div>
          <span className="rounded bg-pink-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#E11D6C]">
            {ui.biliTag}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {current.cards.map((card, idx) => (
            <article
              key={card.title}
              className="overflow-hidden rounded-xl border border-slate-200/90 bg-white p-2 shadow-xs"
            >
              <div
                className={`relative flex h-20 items-center justify-center rounded-lg bg-gradient-to-br ${FILM_FRAMES[idx % FILM_FRAMES.length]}`}
              >
                <FilmComposition index={idx} />
                <span className="relative z-[1] inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-900/75 text-white shadow-sm">
                  <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                </span>
                <span className="absolute bottom-1 left-1.5 rounded bg-slate-900/75 px-1.5 py-0.5 font-mono text-[9.5px] text-white">
                  ▶ {views[idx % views.length]}
                </span>
                <span className="absolute bottom-1 right-1.5 rounded bg-slate-900/75 px-1.5 py-0.5 font-mono text-[9.5px] text-white">
                  {BILI_DURATIONS[idx % BILI_DURATIONS.length]}
                </span>
              </div>
              <p className="mt-2 line-clamp-2 text-[11.5px] font-medium leading-[1.35] text-slate-900">
                {card.title}
              </p>
              <div className="mt-1.5 flex items-center justify-between gap-1">
                <span className="truncate text-[10px] text-slate-500">{card.meta}</span>
                <span className="shrink-0 rounded bg-pink-50 px-1.5 py-0.5 text-[9.5px] font-semibold text-[#E11D6C]">
                  {card.badge}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
      <TrendingRail current={current} accentClass="text-[#E11D6C]" />
    </div>
  );
}

const FILM_VARIANTS = [
  <g key="0">
    <rect x="18" y="14" width="76" height="44" rx="4" strokeOpacity="0.24" />
    <path d="M24 46 L42 30 L56 42 L74 24 L88 38" strokeOpacity="0.32" strokeWidth="1.2" />
    <path d="M104 22H144" strokeOpacity="0.22" strokeWidth="2" />
    <path d="M104 32H136" strokeOpacity="0.16" strokeWidth="2" />
    <path d="M104 42H128" strokeOpacity="0.14" strokeWidth="2" />
  </g>,
  <g key="1">
    <circle cx="80" cy="40" r="26" strokeOpacity="0.22" />
    <circle cx="80" cy="40" r="14" strokeOpacity="0.18" strokeDasharray="3 3" />
    <path d="M16 62H144" strokeOpacity="0.16" />
  </g>,
  <g key="2" stroke="none" fill="currentColor">
    {[
      [20, 34, 32, 0.16],
      [40, 22, 44, 0.24],
      [60, 28, 38, 0.18],
      [80, 14, 52, 0.26],
      [100, 26, 40, 0.18],
      [120, 18, 48, 0.22],
    ].map(([x, y, h, o]) => (
      <rect key={x} x={x} y={y} width="12" height={h} rx="2" fillOpacity={o} />
    ))}
  </g>,
  <g key="3">
    <rect x="14" y="12" width="132" height="56" rx="5" strokeOpacity="0.18" />
    <rect x="24" y="20" width="52" height="30" rx="3" stroke="none" fill="currentColor" fillOpacity="0.1" />
    <path d="M86 24H134" strokeOpacity="0.24" strokeWidth="2" />
    <path d="M86 34H124" strokeOpacity="0.18" strokeWidth="2" />
    <path d="M86 44H116" strokeOpacity="0.14" strokeWidth="2" />
  </g>,
  <g key="4">
    <path d="M0 54Q40 24 80 46T160 32" strokeOpacity="0.26" strokeWidth="1.5" />
    <path d="M0 64Q45 36 90 54T160 44" strokeOpacity="0.16" />
    <circle cx="118" cy="22" r="10" strokeOpacity="0.24" />
  </g>,
  <g key="5">
    <path d="M20 16L140 64M20 64L140 16" strokeOpacity="0.14" />
    <rect x="44" y="18" width="72" height="44" rx="6" strokeOpacity="0.24" strokeWidth="1.1" />
    <circle cx="80" cy="40" r="10" strokeOpacity="0.3" strokeWidth="1.2" />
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
      className="pointer-events-none absolute inset-0 h-full w-full text-slate-900 opacity-35"
    >
      {FILM_VARIANTS[index % 6]}
    </svg>
  );
}

export function TrendingRail({
  current,
  accentClass,
}: {
  readonly current: SiteCopy;
  readonly accentClass: string;
}) {
  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-3 shadow-xs">
      <div>
        <p className={`flex items-center gap-1.5 font-mono text-[11px] font-semibold ${accentClass}`}>
          <Flame className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{current.trendingTitle}</span>
        </p>
        <ul className="mt-2.5 space-y-1.5">
          {current.trending.map((item, i) => (
            <li
              key={item}
              className="flex items-center gap-1.5 rounded-lg border border-slate-100 bg-slate-50 px-2 py-1.5 text-[10.5px] leading-[1.35] text-slate-700"
            >
              <span className={`font-mono text-[9.5px] font-semibold ${i < 2 ? accentClass : "text-slate-400"}`}>
                {i + 1}
              </span>
              <span className="truncate">{item.replace(/^\d+\.\s*/, "")}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-3 border-t border-slate-100 pt-2 text-[10px] text-slate-500">{current.notices}</p>
    </div>
  );
}
