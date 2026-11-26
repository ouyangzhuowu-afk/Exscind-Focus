import { Flame, Heart, MessageCircle, Play, Repeat2, Tv } from "lucide-react";
import type { SiteCopy } from "../copy/landing";

export type SandboxSiteId = "bilibili" | "youtube" | "zhihu" | "x" | "xiaohongshu" | "douyin";

const FILM_FRAMES = [
  "from-[#27272A] via-[#1C1C20] to-[#141417]",
  "from-[#232629] via-[#1A1C1F] to-[#121316]",
  "from-[#2A2624] via-[#1E1B1A] to-[#141212]",
  "from-[#242429] via-[#1B1B20] to-[#121216]",
  "from-[#262726] via-[#1C1D1C] to-[#131413]",
  "from-[#282527] via-[#1D1B1D] to-[#141214]",
] as const;

const BILI_VIEWS = ["128.4万", "46.2万", "89.7万", "31.5万", "64.1万", "19.8万"] as const;
const BILI_DURATIONS = ["08:24", "14:06", "05:42", "11:18", "06:55", "19:30"] as const;
const YT_DURATIONS = ["12:41", "08:19", "24:05", "15:32", "09:47", "18:14"] as const;
const ZHIHU_UPVOTES = ["1.4 万", "8,620", "3,412", "1,890", "612", "428"] as const;
const ZHIHU_COMMENTS = [428, 319, 186, 94, 73, 41] as const;
const X_REPLIES = [42, 19, 86, 31, 14, 27] as const;
const X_REPOSTS = [128, 64, 310, 92, 48, 75] as const;
const X_LIKES = ["1.2k", "486", "2.8k", "730", "395", "610"] as const;
const XHS_LIKES = ["2.4万", "8,910", "1.3万", "5,640", "3,280", "1,920"] as const;
const DOUYIN_LIKES = ["4.2万", "1.9万", "8,740", "3.1万", "1.4万", "6,320"] as const;

export function PlatformNoiseView({
  site,
  current,
}: {
  readonly site: SandboxSiteId;
  readonly current: SiteCopy;
}) {
  if (site === "bilibili") {
    return (
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_196px]">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#111114] px-3 py-1.5">
            <div className="flex items-center gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1 font-medium text-[#FB7299]">
                <Tv className="h-3.5 w-3.5" aria-hidden="true" />
                推荐流
              </span>
              <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-zinc-300">番剧</span>
              <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-zinc-300">直播</span>
              <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-zinc-300">热门</span>
            </div>
            <span className="rounded bg-[#FB7299]/15 px-1.5 py-0.5 font-mono text-[10px] text-[#FB7299]">
              算法瀑布流
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {current.cards.map((card, idx) => (
              <article
                key={card.title}
                className="overflow-hidden rounded-lg border border-white/[0.08] bg-[#111114] p-2"
              >
                <div
                  className={`relative flex h-20 items-center justify-center rounded-md border border-white/[0.05] bg-gradient-to-br ${FILM_FRAMES[idx % FILM_FRAMES.length]}`}
                >
                  <FilmComposition index={idx} />
                  <span className="relative z-[1] inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-white ring-1 ring-white/15">
                    <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                  </span>
                  <span className="absolute bottom-1 left-1.5 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[9.5px] text-zinc-200">
                    ▶ {BILI_VIEWS[idx % BILI_VIEWS.length]}
                  </span>
                  <span className="absolute bottom-1 right-1.5 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[9.5px] text-zinc-200">
                    {BILI_DURATIONS[idx % BILI_DURATIONS.length]}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-[11.5px] font-medium leading-[1.35] text-zinc-100">
                  {card.title}
                </p>
                <div className="mt-1.5 flex items-center justify-between gap-1">
                  <span className="truncate text-[10px] text-zinc-500">{card.meta}</span>
                  <span className="shrink-0 rounded bg-[#FB7299]/15 px-1.5 py-0.5 text-[9.5px] font-medium text-[#FB7299]">
                    {card.badge}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
        <TrendingRail current={current} accentClass="text-[#FB7299]" />
      </div>
    );
  }

  if (site === "youtube") {
    return (
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_196px]">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {["全部", "Shorts", "音乐", "游戏", "播客", "最新推荐"].map((chip, i) => (
              <span
                key={chip}
                className={
                  i === 0
                    ? "rounded-md bg-white px-2.5 py-1 text-[10.5px] font-semibold text-black"
                    : i === 1
                      ? "rounded-md border border-[#EF4444]/30 bg-[#EF4444]/15 px-2.5 py-1 text-[10.5px] font-medium text-[#EF4444]"
                      : "rounded-md bg-white/[0.06] px-2.5 py-1 text-[10.5px] text-zinc-300"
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
                className="overflow-hidden rounded-lg border border-white/[0.08] bg-[#111114] p-2"
              >
                <div
                  className={`relative flex h-20 items-center justify-center overflow-hidden rounded-md border border-white/[0.05] bg-gradient-to-br ${FILM_FRAMES[(idx + 2) % FILM_FRAMES.length]}`}
                >
                  <FilmComposition index={idx + 1} />
                  <span className="relative z-[1] inline-flex h-6 w-9 items-center justify-center rounded-md bg-[#EF4444] text-white">
                    <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                  </span>
                  <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[9.5px] text-white">
                    {YT_DURATIONS[idx % YT_DURATIONS.length]}
                  </span>
                  <span
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[#EF4444]"
                    style={{ width: `${30 + idx * 11}%` }}
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-2 line-clamp-2 text-[11.5px] font-medium leading-[1.35] text-zinc-100">
                  {card.title}
                </p>
                <div className="mt-1 flex items-center justify-between gap-1">
                  <span className="truncate text-[10px] text-zinc-500">{card.meta}</span>
                  <span className="shrink-0 rounded bg-[#EF4444]/15 px-1.5 py-0.5 text-[9.5px] font-medium text-[#EF4444]">
                    {card.badge}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
        <TrendingRail current={current} accentClass="text-[#EF4444]" />
      </div>
    );
  }

  if (site === "zhihu") {
    return (
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_196px]">
        <div className="space-y-2">
          <div className="flex items-center gap-4 border-b border-white/[0.08] pb-2 text-[11.5px]">
            <span className="text-zinc-500">关注</span>
            <span className="border-b-2 border-[#3B82F6] pb-1 font-semibold text-[#3B82F6]">
              推荐
            </span>
            <span className="text-zinc-400">热榜</span>
            <span className="text-zinc-400">视频</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {current.cards.map((card, idx) => (
              <article
                key={card.title}
                className="flex flex-col justify-between rounded-lg border border-white/[0.08] bg-[#111114] p-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[#3B82F6]/15 px-1.5 py-0.5 text-[9.5px] font-medium text-[#60A5FA]">
                      {card.badge}
                    </span>
                    <span className="font-mono text-[9.5px] text-zinc-500">{card.meta}</span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[12px] font-medium leading-[1.4] text-zinc-100">
                    {card.title}
                  </p>
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <span className="rounded bg-[#3B82F6]/15 px-2 py-0.5 text-[10px] font-medium text-[#60A5FA]">
                    ▲ 赞同 {ZHIHU_UPVOTES[idx % ZHIHU_UPVOTES.length]}
                  </span>
                  <span className="text-[10px] text-zinc-500">
                    💬 {ZHIHU_COMMENTS[idx % ZHIHU_COMMENTS.length]} 评论
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
        <TrendingRail current={current} accentClass="text-[#60A5FA]" />
      </div>
    );
  }

  if (site === "x") {
    return (
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_196px]">
        <div className="space-y-2">
          <div className="grid grid-cols-2 border-b border-white/[0.08] text-center text-[11.5px]">
            <span className="border-b-2 border-[#E4E4E7] py-1.5 font-semibold text-white">
              For you · 为你推荐
            </span>
            <span className="py-1.5 text-zinc-500">Following · 正在关注</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {current.cards.map((card, idx) => (
              <article
                key={card.title}
                className="rounded-lg border border-white/[0.08] bg-[#111114] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="h-5 w-5 rounded-full bg-zinc-700 ring-1 ring-white/15" />
                    <span className="text-[11px] font-semibold text-zinc-200">
                      @feed_pulse_{idx + 1}
                    </span>
                  </div>
                  <span className="rounded bg-white/[0.08] px-1.5 py-0.5 text-[9.5px] text-zinc-300">
                    {card.badge}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-[11.5px] leading-[1.45] text-zinc-200">
                  {card.title}
                </p>
                <div className="mt-2.5 flex items-center gap-4 text-[10px] text-zinc-500">
                  <span className="inline-flex items-center gap-1">
                    <MessageCircle className="h-3 w-3" /> {X_REPLIES[idx % X_REPLIES.length]}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Repeat2 className="h-3 w-3" /> {X_REPOSTS[idx % X_REPOSTS.length]}
                  </span>
                  <span className="inline-flex items-center gap-1 text-zinc-400">
                    <Heart className="h-3 w-3" /> {X_LIKES[idx % X_LIKES.length]}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
        <TrendingRail current={current} accentClass="text-[#E4E4E7]" />
      </div>
    );
  }

  if (site === "xiaohongshu") {
    return (
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_196px]">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {["推荐", "穿搭", "数码", "美食", "职场", "好物"].map((chip, i) => (
              <span
                key={chip}
                className={
                  i === 0
                    ? "rounded-full bg-[#F43F5E] px-2.5 py-0.5 text-[10.5px] font-semibold text-white"
                    : "rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[10.5px] text-zinc-300"
                }
              >
                {chip}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {current.cards.map((card, idx) => (
              <article
                key={card.title}
                className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#111114]"
              >
                <div
                  className={`relative h-20 border-b border-white/[0.05] bg-gradient-to-br ${FILM_FRAMES[(idx + 4) % FILM_FRAMES.length]} p-2`}
                >
                  <FilmComposition index={idx + 2} />
                  <span className="relative z-[1] inline-block rounded-full bg-black/60 px-1.5 py-0.5 text-[9px] font-medium text-white">
                    {card.badge}
                  </span>
                </div>
                <div className="p-2">
                  <p className="line-clamp-2 text-[11px] font-medium leading-[1.35] text-zinc-100">
                    {card.title}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-[10px] text-zinc-500">
                    <span className="truncate">{card.meta}</span>
                    <span className="inline-flex shrink-0 items-center gap-0.5 text-[#F43F5E]">
                      <Heart className="h-2.5 w-2.5 fill-current" />{" "}
                      {XHS_LIKES[idx % XHS_LIKES.length]}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
        <TrendingRail current={current} accentClass="text-[#F43F5E]" />
      </div>
    );
  }

  // douyin
  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_196px]">
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#111114] px-3 py-1.5">
          <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
            {["精选", "推荐", "直播", "热点", "放映厅"].map((chip, i) => (
              <span
                key={chip}
                className={
                  i <= 1
                    ? "rounded-full bg-[#2EECE6]/15 px-2 py-0.5 font-medium text-[#2EECE6]"
                    : "rounded-full bg-white/[0.06] px-2 py-0.5 text-zinc-300"
                }
              >
                {chip}
              </span>
            ))}
          </div>
          <span className="rounded bg-[#2EECE6]/15 px-1.5 py-0.5 font-mono text-[10px] text-[#2EECE6]">
            ↑↓ 滚轮切集连播
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {current.cards.map((card, idx) => (
            <article
              key={card.title}
              className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#111114]"
            >
              <div
                className={`relative flex h-24 items-end justify-between border-b border-white/[0.05] bg-gradient-to-br ${FILM_FRAMES[(idx + 1) % FILM_FRAMES.length]} p-2`}
              >
                <FilmComposition index={idx + 3} />
                <span className="relative z-[1] rounded bg-black/70 px-1.5 py-0.5 font-mono text-[9px] text-[#2EECE6]">
                  {card.badge}
                </span>
                <span className="relative z-[1] inline-flex items-center gap-0.5 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[9px] text-zinc-200">
                  <Heart className="h-2.5 w-2.5 fill-current text-[#2EECE6]" />
                  {DOUYIN_LIKES[idx % DOUYIN_LIKES.length]}
                </span>
              </div>
              <div className="p-2">
                <p className="line-clamp-2 text-[11px] font-medium leading-[1.35] text-zinc-100">
                  {card.title}
                </p>
                <p className="mt-1 truncate text-[10px] text-zinc-500">{card.meta}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
      <TrendingRail current={current} accentClass="text-[#2EECE6]" />
    </div>
  );
}

function FilmComposition({ index }: { readonly index: number }) {
  return (
    <svg
      viewBox="0 0 160 80"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
    >
      <circle
        cx={42 + (index % 3) * 34}
        cy={38 + (index % 2) * 8}
        r={24}
        stroke="#FFFFFF"
        strokeOpacity="0.16"
        strokeWidth="0.8"
      />
      <line x1="0" y1="62" x2="160" y2="20" stroke="#FFFFFF" strokeOpacity="0.1" strokeWidth="0.7" />
    </svg>
  );
}

function TrendingRail({
  current,
  accentClass,
}: {
  readonly current: SiteCopy;
  readonly accentClass: string;
}) {
  return (
    <div className="flex flex-col justify-between rounded-lg border border-white/[0.08] bg-[#111114] p-3">
      <div>
        <p className={`flex items-center gap-1.5 font-mono text-[11px] font-semibold ${accentClass}`}>
          <Flame className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{current.trendingTitle}</span>
        </p>
        <ul className="mt-2.5 space-y-1.5">
          {current.trending.map((item, i) => (
            <li
              key={item}
              className="flex items-center gap-1.5 rounded border border-white/[0.05] bg-black/45 px-2 py-1.5 text-[10.5px] leading-[1.35] text-zinc-300"
            >
              <span className={`font-mono text-[9.5px] font-semibold ${i < 2 ? accentClass : "text-zinc-500"}`}>
                {i + 1}
              </span>
              <span className="truncate">{item.replace(/^\d+\.\s*/, "")}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-3 border-t border-white/[0.06] pt-2 font-mono text-[9.5px] text-zinc-500">
        {current.notices}
      </p>
    </div>
  );
}
