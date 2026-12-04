import { lazy, Suspense } from "react";
import type { CopyLocale } from "@aegis/core";
import { Play } from "lucide-react";
import type { SandboxSiteId, SiteCopy } from "../copy/landing";

export type { SandboxSiteId };

const PlatformExtraNoiseView = lazy(() =>
  import("./PlatformExtraMockups").then((m) => ({ default: m.PlatformExtraNoiseView })),
);

/* Studio-lit atmospheric thumbnail palettes — rich real-world video feel, never flat gray wireframes */
export const FILM_FRAMES = [
  "from-[#2B334E] via-[#4A5378] to-[#D99B78]",
  "from-[#17253B] via-[#27446B] to-[#5689B5]",
  "from-[#1E332E] via-[#345950] to-[#87B3A3]",
  "from-[#3B2336] via-[#6D3B5E] to-[#D48A79]",
  "from-[#402D24] via-[#805540] to-[#DFB38D]",
  "from-[#1B1F30] via-[#353D5E] to-[#7483B8]",
] as const;

const AVATAR_TONES = [
  "bg-indigo-100 text-indigo-700",
  "bg-amber-100 text-amber-800",
  "bg-emerald-100 text-emerald-800",
  "bg-rose-100 text-rose-700",
  "bg-sky-100 text-sky-800",
  "bg-violet-100 text-violet-700",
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
                    ? "rounded-lg bg-[#0F1115] px-2.5 py-1 text-[11px] font-medium text-white shadow-sm"
                    : "rounded-lg bg-black/[0.05] px-2.5 py-1 text-[11px] text-neutral-600"
                }
              >
                {chip}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {current.cards.map((card, idx) => (
              <article
                key={card.title}
                className="group overflow-hidden rounded-xl bg-white p-2 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_0_0_1px_rgba(15,23,42,0.045)]"
              >
                <div
                  className={`relative flex h-24 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br ${FILM_FRAMES[(idx + 1) % FILM_FRAMES.length]}`}
                >
                  <FilmComposition index={idx + 1} />
                  <span className="relative z-[1] inline-flex h-6 w-9 items-center justify-center rounded-md bg-black/55 text-white backdrop-blur-sm ring-1 ring-white/20">
                    <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                  </span>
                  <span className="absolute bottom-1.5 right-1.5 z-[1] rounded bg-black/75 px-1.5 py-0.5 text-[9.5px] font-medium text-white tabular-nums backdrop-blur-sm">
                    {YT_DURATIONS[idx % YT_DURATIONS.length]}
                  </span>
                  {idx % 3 === 0 ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 z-[2] h-[2px] bg-white/25"
                    >
                      <span className="block h-full w-2/3 bg-[#FF2E4D]" />
                    </span>
                  ) : null}
                </div>
                <div className="mt-2 flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold ${AVATAR_TONES[idx % AVATAR_TONES.length]}`}
                  >
                    {card.meta.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-[11.5px] font-medium leading-[1.38] text-[#111111]">
                      {card.title}
                    </p>
                    <p className="mt-1 truncate text-[10px] text-neutral-500">
                      {card.meta} · {card.badge}
                    </p>
                  </div>
                </div>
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
                  ? "rounded-lg bg-[#0F1115] px-2.5 py-1 text-[11px] font-medium text-white shadow-sm"
                  : "rounded-lg bg-black/[0.05] px-2.5 py-1 text-[11px] text-neutral-600"
              }
            >
              {chip}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {current.cards.map((card, idx) => (
            <article
              key={card.title}
              className="group overflow-hidden rounded-xl bg-white p-2 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_0_0_1px_rgba(15,23,42,0.045)]"
            >
              <div
                className={`relative flex h-24 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br ${FILM_FRAMES[idx % FILM_FRAMES.length]}`}
              >
                <FilmComposition index={idx} />
                <span className="relative z-[1] inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm ring-1 ring-white/25">
                  <Play className="h-3 w-3 translate-x-[0.5px] fill-current" aria-hidden="true" />
                </span>
                <span className="absolute bottom-1.5 left-1.5 z-[1] rounded bg-black/55 px-1.5 py-0.5 text-[9.5px] text-white/95 tabular-nums backdrop-blur-sm">
                  {views[idx % views.length]}
                </span>
                <span className="absolute bottom-1.5 right-1.5 z-[1] rounded bg-black/55 px-1.5 py-0.5 text-[9.5px] text-white/95 tabular-nums backdrop-blur-sm">
                  {BILI_DURATIONS[idx % BILI_DURATIONS.length]}
                </span>
              </div>
              <div className="mt-2 flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold ${AVATAR_TONES[(idx + 2) % AVATAR_TONES.length]}`}
                >
                  {card.meta.slice(0, 1)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-[11.5px] font-medium leading-[1.38] text-[#111111]">
                    {card.title}
                  </p>
                  <p className="mt-1 truncate text-[10px] text-neutral-500">
                    {card.meta} · {card.badge}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
      <TrendingRail current={current} />
    </div>
  );
}

/* Layered atmospheric studio-lit compositions — photographic depth instead of empty outlines */
const FILM_VARIANTS = [
  <g key="0">
    <circle cx="122" cy="24" r="24" fill="white" fillOpacity="0.18" />
    <path d="M0 64 Q42 36 86 52 T160 44 L160 80 L0 80 Z" fill="#161C2E" fillOpacity="0.45" />
    <path d="M0 72 Q60 54 112 66 T160 60 L160 80 L0 80 Z" fill="#0F1422" fillOpacity="0.55" />
    <rect x="12" y="12" width="46" height="6" rx="3" fill="white" fillOpacity="0.22" />
  </g>,
  <g key="1">
    <ellipse cx="44" cy="22" rx="44" ry="26" fill="#93C5FD" fillOpacity="0.24" />
    <rect x="24" y="16" width="112" height="48" rx="7" fill="white" fillOpacity="0.12" stroke="white" strokeOpacity="0.24" strokeWidth="1" />
    <rect x="34" y="26" width="52" height="5" rx="2.5" fill="white" fillOpacity="0.45" />
    <rect x="34" y="36" width="38" height="4" rx="2" fill="white" fillOpacity="0.24" />
    <circle cx="116" cy="40" r="10" fill="white" fillOpacity="0.18" />
  </g>,
  <g key="2">
    <circle cx="36" cy="22" r="20" fill="#FEF3C7" fillOpacity="0.28" />
    <path d="M0 58 Q48 28 96 50 T160 36 L160 80 L0 80 Z" fill="#0D201B" fillOpacity="0.42" />
    <path d="M0 68 Q56 46 116 62 T160 54 L160 80 L0 80 Z" fill="#0A1714" fillOpacity="0.52" />
  </g>,
  <g key="3">
    <polygon points="18,0 78,80 0,80" fill="white" fillOpacity="0.1" />
    <polygon points="142,0 160,80 90,80" fill="#FDE68A" fillOpacity="0.14" />
    <circle cx="80" cy="40" r="22" fill="white" fillOpacity="0.12" />
    <path d="M0 64 H160 L160 80 H0 Z" fill="#1F101C" fillOpacity="0.45" />
  </g>,
  <g key="4">
    <path d="M98 0 L160 0 L160 80 L64 80 Z" fill="white" fillOpacity="0.11" />
    <rect x="20" y="18" width="54" height="62" rx="27" fill="#231712" fillOpacity="0.32" />
    <circle cx="122" cy="26" r="14" fill="#FEF3C7" fillOpacity="0.24" />
  </g>,
  <g key="5">
    <rect x="16" y="14" width="128" height="52" rx="8" fill="#0C1020" fillOpacity="0.38" stroke="white" strokeOpacity="0.16" />
    <path d="M26 52 Q52 24 80 42 T134 26" stroke="#93C5FD" strokeOpacity="0.65" strokeWidth="2" fill="none" strokeLinecap="round" />
    <circle cx="134" cy="26" r="3" fill="#BAE6FD" />
  </g>,
] as const;

export function FilmComposition({ index }: { readonly index: number }) {
  return (
    <svg
      viewBox="0 0 160 80"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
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
    <div className="flex flex-col justify-between rounded-xl bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_0_0_1px_rgba(15,23,42,0.045)]">
      <div>
        <div className="flex items-center justify-between">
          <p className="text-[11.5px] font-medium text-neutral-600">{current.trendingTitle}</p>
          <span className="h-1.5 w-1.5 rounded-full bg-rose-400/80" aria-hidden="true" />
        </div>
        <ul className="mt-2.5 space-y-2">
          {current.trending.map((item, i) => (
            <li
              key={item}
              className="flex items-center gap-2 text-[11.5px] leading-[1.35] text-neutral-700"
            >
              <span
                className={
                  i < 3
                    ? "w-3.5 text-[10.5px] font-semibold text-amber-600 tabular-nums"
                    : "w-3.5 text-[10.5px] text-neutral-400 tabular-nums"
                }
              >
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
