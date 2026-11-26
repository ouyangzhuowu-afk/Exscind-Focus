import { Flame, Heart, MessageCircle, Play, Repeat2, Tv } from "lucide-react";
import type { SiteCopy } from "../copy/landing";

export type SandboxSiteId = "bilibili" | "youtube" | "zhihu" | "x" | "xiaohongshu";

const ART_GRADIENTS = [
  "from-rose-500/35 via-fuchsia-500/20 to-indigo-500/30",
  "from-sky-500/35 via-cyan-400/20 to-emerald-500/25",
  "from-amber-500/35 via-orange-500/20 to-rose-500/30",
  "from-violet-500/35 via-purple-500/20 to-sky-500/25",
  "from-emerald-500/30 via-teal-400/20 to-cyan-500/30",
  "from-pink-500/35 via-rose-400/20 to-amber-500/25",
] as const;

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
          {/* Authentic Bilibili Channel Pills + Carousel Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-pink-500/20 bg-[#12131A] px-3 py-1.5">
            <div className="flex items-center gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1 font-semibold text-[#FB7299]">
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
                className="overflow-hidden rounded-lg border border-white/[0.08] bg-[#12131A] p-2"
              >
                <div
                  className={`relative flex h-20 items-center justify-center rounded-md bg-gradient-to-br ${ART_GRADIENTS[idx % ART_GRADIENTS.length]}`}
                >
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm">
                    <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                  </span>
                  <span className="absolute bottom-1 left-1.5 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[9.5px] text-zinc-200">
                    ▶ {(idx + 1) * 24}.8万
                  </span>
                  <span className="absolute bottom-1 right-1.5 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[9.5px] text-zinc-200">
                    {`${idx + 4}:1${idx}`}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-[11.5px] font-medium leading-[1.35] text-zinc-100">
                  {card.title}
                </p>
                <div className="mt-1.5 flex items-center justify-between gap-1">
                  <span className="truncate text-[10px] text-zinc-400">{card.meta}</span>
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
                      ? "rounded-md border border-red-500/30 bg-red-500/15 px-2.5 py-1 text-[10.5px] font-medium text-red-400"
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
                className="overflow-hidden rounded-lg border border-white/[0.08] bg-[#12131A] p-2"
              >
                <div
                  className={`relative flex h-20 items-center justify-center overflow-hidden rounded-md bg-gradient-to-br ${ART_GRADIENTS[(idx + 2) % ART_GRADIENTS.length]}`}
                >
                  <span className="inline-flex h-6 w-9 items-center justify-center rounded-md bg-[#FF0000] text-white shadow">
                    <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                  </span>
                  <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[9.5px] text-white">
                    {`${idx + 11}:2${idx}`}
                  </span>
                  <span
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[#FF0000]"
                    style={{ width: `${30 + idx * 11}%` }}
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-2 line-clamp-2 text-[11.5px] font-medium leading-[1.35] text-zinc-100">
                  {card.title}
                </p>
                <div className="mt-1 flex items-center justify-between gap-1">
                  <span className="truncate text-[10px] text-zinc-400">{card.meta}</span>
                  <span className="shrink-0 rounded bg-red-500/15 px-1.5 py-0.5 text-[9.5px] font-medium text-red-400">
                    {card.badge}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
        <TrendingRail current={current} accentClass="text-red-400" />
      </div>
    );
  }

  if (site === "zhihu") {
    return (
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_196px]">
        <div className="space-y-2">
          <div className="flex items-center gap-4 border-b border-white/[0.08] pb-2 text-[11.5px]">
            <span className="text-zinc-500">关注</span>
            <span className="border-b-2 border-[#0066FF] pb-1 font-semibold text-[#3B82F6]">
              推荐
            </span>
            <span className="text-zinc-400">热榜</span>
            <span className="text-zinc-400">视频</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {current.cards.map((card, idx) => (
              <article
                key={card.title}
                className="flex flex-col justify-between rounded-lg border border-white/[0.08] bg-[#12131A] p-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[#0066FF]/15 px-1.5 py-0.5 text-[9.5px] font-medium text-[#60A5FA]">
                      {card.badge}
                    </span>
                    <span className="font-mono text-[9.5px] text-zinc-500">{card.meta}</span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[12px] font-semibold leading-[1.4] text-zinc-100">
                    {card.title}
                  </p>
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <span className="rounded bg-[#0066FF]/20 px-2 py-0.5 text-[10px] font-medium text-[#60A5FA]">
                    ▲ 赞同 {(idx + 1) * 2.1}k
                  </span>
                  <span className="text-[10px] text-zinc-500">💬 {(idx + 2) * 84} 评论</span>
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
            <span className="border-b-2 border-[#1D9BF0] py-1.5 font-semibold text-white">
              For you · 为你推荐
            </span>
            <span className="py-1.5 text-zinc-500">Following · 正在关注</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {current.cards.map((card, idx) => (
              <article
                key={card.title}
                className="rounded-lg border border-white/[0.08] bg-[#12131A] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="h-5 w-5 rounded-full bg-gradient-to-br from-sky-400 to-indigo-500" />
                    <span className="text-[11px] font-semibold text-zinc-200">
                      @feed_pulse_{idx + 1}
                    </span>
                  </div>
                  <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-[9.5px] text-sky-400">
                    {card.badge}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-[11.5px] leading-[1.45] text-zinc-200">
                  {card.title}
                </p>
                <div className="mt-2.5 flex items-center gap-4 text-[10px] text-zinc-500">
                  <span className="inline-flex items-center gap-1">
                    <MessageCircle className="h-3 w-3" /> {18 + idx * 7}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Repeat2 className="h-3 w-3" /> {42 + idx * 13}
                  </span>
                  <span className="inline-flex items-center gap-1 text-rose-400">
                    <Heart className="h-3 w-3" /> {310 + idx * 95}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
        <TrendingRail current={current} accentClass="text-sky-400" />
      </div>
    );
  }

  // xiaohongshu
  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_196px]">
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {["推荐", "穿搭", "数码", "美食", "职场", "好物"].map((chip, i) => (
            <span
              key={chip}
              className={
                i === 0
                  ? "rounded-full bg-[#FF2442] px-2.5 py-0.5 text-[10.5px] font-semibold text-white"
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
              className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#12131A]"
            >
              <div
                className={`h-20 bg-gradient-to-br ${ART_GRADIENTS[(idx + 4) % ART_GRADIENTS.length]} p-2`}
              >
                <span className="inline-block rounded-full bg-black/55 px-1.5 py-0.5 text-[9px] font-medium text-white">
                  {card.badge}
                </span>
              </div>
              <div className="p-2">
                <p className="line-clamp-2 text-[11px] font-medium leading-[1.35] text-zinc-100">
                  {card.title}
                </p>
                <div className="mt-1.5 flex items-center justify-between text-[10px] text-zinc-400">
                  <span className="truncate">{card.meta}</span>
                  <span className="inline-flex shrink-0 items-center gap-0.5 text-[#FF2442]">
                    <Heart className="h-2.5 w-2.5 fill-current" /> {(idx + 1) * 1.2}w
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
      <TrendingRail current={current} accentClass="text-[#FF2442]" />
    </div>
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
    <div className="flex flex-col justify-between rounded-lg border border-white/[0.08] bg-[#12131A] p-3">
      <div>
        <p className={`flex items-center gap-1.5 font-mono text-[11px] font-semibold ${accentClass}`}>
          <Flame className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{current.trendingTitle}</span>
        </p>
        <ul className="mt-2.5 space-y-1.5">
          {current.trending.map((item, i) => (
            <li
              key={item}
              className="flex items-center gap-1.5 rounded border border-white/[0.05] bg-black/50 px-2 py-1.5 text-[10.5px] leading-[1.35] text-zinc-300"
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
