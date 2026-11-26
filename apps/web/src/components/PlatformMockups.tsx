import { Flame, Heart, MessageCircle, Play, Repeat2, Tv } from "lucide-react";
import type { SiteCopy } from "../copy/landing";

export type SandboxSiteId = "bilibili" | "youtube" | "zhihu" | "x" | "xiaohongshu";

const MINERAL_FRAMES = [
  "from-[#ECE8DF] via-[#E3DED3] to-[#D9D3C7]",
  "from-[#E5EAE8] via-[#DCE3E0] to-[#D1DAD6]",
  "from-[#EEEAE4] via-[#E5DFD6] to-[#DBD4C9]",
  "from-[#E8E9EC] via-[#DFE1E6] to-[#D4D7DE]",
  "from-[#EAE8E2] via-[#E1DDD5] to-[#D7D2C8]",
  "from-[#ECE7E7] via-[#E4DDDD] to-[#DAD1D1]",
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
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-black/[0.08] bg-[#F7F7F8] px-3 py-1.5">
            <div className="flex items-center gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1 font-medium text-[#FB7299]">
                <Tv className="h-3.5 w-3.5" aria-hidden="true" />
                推荐流
              </span>
              <span className="rounded bg-white px-1.5 py-0.5 text-zinc-600 ring-1 ring-black/[0.06]">
                番剧
              </span>
              <span className="rounded bg-white px-1.5 py-0.5 text-zinc-600 ring-1 ring-black/[0.06]">
                直播
              </span>
              <span className="rounded bg-white px-1.5 py-0.5 text-zinc-600 ring-1 ring-black/[0.06]">
                热门
              </span>
            </div>
            <span className="rounded bg-[#FB7299]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#FB7299]">
              算法瀑布流
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {current.cards.map((card, idx) => (
              <article
                key={card.title}
                className="overflow-hidden rounded-[6px] border border-black/[0.08] bg-white p-2"
              >
                <div
                  className={`relative flex h-20 items-center justify-center rounded-[4px] bg-gradient-to-br ${MINERAL_FRAMES[idx % MINERAL_FRAMES.length]}`}
                >
                  <EditorialFrameArt index={idx} />
                  <span className="relative z-[1] inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#18181B]/75 text-white">
                    <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                  </span>
                  <span className="absolute bottom-1 left-1.5 rounded bg-[#18181B]/75 px-1.5 py-0.5 font-mono text-[9.5px] text-white">
                    ▶ {(idx + 1) * 24}.8万
                  </span>
                  <span className="absolute bottom-1 right-1.5 rounded bg-[#18181B]/75 px-1.5 py-0.5 font-mono text-[9.5px] text-white">
                    {`${idx + 4}:1${idx}`}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-[11.5px] font-medium leading-[1.35] text-[#18181B]">
                  {card.title}
                </p>
                <div className="mt-1.5 flex items-center justify-between gap-1">
                  <span className="truncate text-[10px] text-[#71717A]">{card.meta}</span>
                  <span className="shrink-0 rounded bg-[#FB7299]/10 px-1.5 py-0.5 text-[9.5px] font-medium text-[#FB7299]">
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
                    ? "rounded-[5px] bg-[#18181B] px-2.5 py-1 text-[10.5px] font-medium text-white"
                    : i === 1
                      ? "rounded-[5px] border border-[#DC2626]/25 bg-[#DC2626]/[0.08] px-2.5 py-1 text-[10.5px] font-medium text-[#DC2626]"
                      : "rounded-[5px] bg-[#F4F4F5] px-2.5 py-1 text-[10.5px] text-[#52525B]"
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
                className="overflow-hidden rounded-[6px] border border-black/[0.08] bg-white p-2"
              >
                <div
                  className={`relative flex h-20 items-center justify-center overflow-hidden rounded-[4px] bg-gradient-to-br ${MINERAL_FRAMES[(idx + 2) % MINERAL_FRAMES.length]}`}
                >
                  <EditorialFrameArt index={idx + 1} />
                  <span className="relative z-[1] inline-flex h-6 w-9 items-center justify-center rounded-[4px] bg-[#DC2626] text-white">
                    <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                  </span>
                  <span className="absolute bottom-1.5 right-1.5 rounded bg-[#18181B]/80 px-1.5 py-0.5 font-mono text-[9.5px] text-white">
                    {`${idx + 11}:2${idx}`}
                  </span>
                  <span
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[#DC2626]"
                    style={{ width: `${30 + idx * 11}%` }}
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-2 line-clamp-2 text-[11.5px] font-medium leading-[1.35] text-[#18181B]">
                  {card.title}
                </p>
                <div className="mt-1 flex items-center justify-between gap-1">
                  <span className="truncate text-[10px] text-[#71717A]">{card.meta}</span>
                  <span className="shrink-0 rounded bg-[#DC2626]/10 px-1.5 py-0.5 text-[9.5px] font-medium text-[#DC2626]">
                    {card.badge}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
        <TrendingRail current={current} accentClass="text-[#DC2626]" />
      </div>
    );
  }

  if (site === "zhihu") {
    return (
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_196px]">
        <div className="space-y-2">
          <div className="flex items-center gap-4 border-b border-black/[0.08] pb-2 text-[11.5px]">
            <span className="text-[#71717A]">关注</span>
            <span className="border-b-2 border-[#0066FF] pb-1 font-semibold text-[#0066FF]">
              推荐
            </span>
            <span className="text-[#52525B]">热榜</span>
            <span className="text-[#52525B]">视频</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {current.cards.map((card, idx) => (
              <article
                key={card.title}
                className="flex flex-col justify-between rounded-[6px] border border-black/[0.08] bg-white p-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[#0066FF]/10 px-1.5 py-0.5 text-[9.5px] font-medium text-[#0066FF]">
                      {card.badge}
                    </span>
                    <span className="font-mono text-[9.5px] text-[#71717A]">{card.meta}</span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[12px] font-medium leading-[1.4] text-[#18181B]">
                    {card.title}
                  </p>
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <span className="rounded bg-[#0066FF]/10 px-2 py-0.5 text-[10px] font-medium text-[#0066FF]">
                    ▲ 赞同 {(idx + 1) * 2.1}k
                  </span>
                  <span className="text-[10px] text-[#71717A]">💬 {(idx + 2) * 84} 评论</span>
                </div>
              </article>
            ))}
          </div>
        </div>
        <TrendingRail current={current} accentClass="text-[#0066FF]" />
      </div>
    );
  }

  if (site === "x") {
    return (
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_196px]">
        <div className="space-y-2">
          <div className="grid grid-cols-2 border-b border-black/[0.08] text-center text-[11.5px]">
            <span className="border-b-2 border-[#0F1419] py-1.5 font-semibold text-[#0F1419]">
              For you · 为你推荐
            </span>
            <span className="py-1.5 text-[#71717A]">Following · 正在关注</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {current.cards.map((card, idx) => (
              <article
                key={card.title}
                className="rounded-[6px] border border-black/[0.08] bg-white p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="h-5 w-5 rounded-full bg-[#E4E4E7] ring-1 ring-black/10" />
                    <span className="text-[11px] font-medium text-[#18181B]">
                      @feed_pulse_{idx + 1}
                    </span>
                  </div>
                  <span className="rounded bg-[#F4F4F5] px-1.5 py-0.5 text-[9.5px] text-[#0F1419]">
                    {card.badge}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-[11.5px] leading-[1.45] text-[#27272A]">
                  {card.title}
                </p>
                <div className="mt-2.5 flex items-center gap-4 text-[10px] text-[#71717A]">
                  <span className="inline-flex items-center gap-1">
                    <MessageCircle className="h-3 w-3" /> {18 + idx * 7}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Repeat2 className="h-3 w-3" /> {42 + idx * 13}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#52525B]">
                    <Heart className="h-3 w-3" /> {310 + idx * 95}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
        <TrendingRail current={current} accentClass="text-[#0F1419]" />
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
                  ? "rounded-full bg-[#FF2442] px-2.5 py-0.5 text-[10.5px] font-medium text-white"
                  : "rounded-full bg-[#F4F4F5] px-2.5 py-0.5 text-[10.5px] text-[#52525B]"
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
              className="overflow-hidden rounded-[8px] border border-black/[0.08] bg-white"
            >
              <div
                className={`relative h-20 bg-gradient-to-br ${MINERAL_FRAMES[(idx + 4) % MINERAL_FRAMES.length]} p-2`}
              >
                <EditorialFrameArt index={idx + 2} />
                <span className="relative z-[1] inline-block rounded-full bg-[#18181B]/75 px-1.5 py-0.5 text-[9px] font-medium text-white">
                  {card.badge}
                </span>
              </div>
              <div className="p-2">
                <p className="line-clamp-2 text-[11px] font-medium leading-[1.35] text-[#18181B]">
                  {card.title}
                </p>
                <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#71717A]">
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

function EditorialFrameArt({ index }: { readonly index: number }) {
  return (
    <svg
      viewBox="0 0 160 80"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
    >
      <circle
        cx={40 + (index % 3) * 35}
        cy={38 + (index % 2) * 8}
        r={24}
        stroke="#141413"
        strokeOpacity="0.22"
        strokeWidth="0.8"
      />
      <line x1="0" y1="62" x2="160" y2="20" stroke="#141413" strokeOpacity="0.14" strokeWidth="0.7" />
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
    <div className="flex flex-col justify-between rounded-[6px] border border-black/[0.07] bg-[#FAFAFA] p-3">
      <div>
        <p className={`flex items-center gap-1.5 font-mono text-[11px] font-semibold ${accentClass}`}>
          <Flame className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{current.trendingTitle}</span>
        </p>
        <ul className="mt-2.5 space-y-1.5">
          {current.trending.map((item, i) => (
            <li
              key={item}
              className="flex items-center gap-1.5 rounded-[4px] border border-black/[0.05] bg-white px-2 py-1.5 text-[10.5px] leading-[1.35] text-[#27272A]"
            >
              <span className={`font-mono text-[9.5px] font-semibold ${i < 2 ? accentClass : "text-[#71717A]"}`}>
                {i + 1}
              </span>
              <span className="truncate">{item.replace(/^\d+\.\s*/, "")}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-3 border-t border-black/[0.06] pt-2 font-mono text-[9.5px] text-[#71717A]">
        {current.notices}
      </p>
    </div>
  );
}
