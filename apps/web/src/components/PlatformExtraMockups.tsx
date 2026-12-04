import type { CopyLocale } from "@aegis/core";
import { Heart, MessageCircle, Repeat2 } from "lucide-react";
import type { SiteCopy } from "../copy/landing";
import { FILM_FRAMES, FilmComposition, TrendingRail, type SandboxSiteId } from "./PlatformMockups";

const ZHIHU_UPVOTES_ZH = ["1.4万", "8,620", "3,412", "1,890", "612", "428"] as const;
const ZHIHU_UPVOTES_EN = ["14K", "8,620", "3,412", "1,890", "612", "428"] as const;
const ZHIHU_COMMENTS = [428, 319, 186, 94, 73, 41] as const;
const X_REPLIES = [42, 19, 86, 31, 14, 27] as const;
const X_REPOSTS = [128, 64, 310, 92, 48, 75] as const;
const X_LIKES = ["1.2k", "486", "2.8k", "730", "395", "610"] as const;
const XHS_LIKES_ZH = ["2.4万", "8,910", "1.3万", "5,640", "3,280", "1,920"] as const;
const XHS_LIKES_EN = ["24K", "8.9K", "13K", "5.6K", "3.3K", "1.9K"] as const;
const DOUYIN_LIKES_ZH = ["4.2万", "1.9万", "8,740", "3.1万", "1.4万", "6,320"] as const;
const DOUYIN_LIKES_EN = ["42K", "19K", "8.7K", "31K", "14K", "6.3K"] as const;
const REDDIT_VOTES = ["42.1k", "8.4k", "3.9k", "14.2k", "Ad", "5.1k"] as const;
const REDDIT_COMMENTS = ["1.4k", "612", "289", "2.1k", "0", "340"] as const;

const EXTRA_UI_COPY = {
  zh: {
    zhihuTabs: ["关注", "推荐", "热榜", "视频"],
    zhihuUpvote: "赞同",
    zhihuComments: "评论",
    xTabs: ["为你推荐", "正在关注"],
    xhsChips: ["推荐", "穿搭", "数码", "美食", "职场", "好物"],
    douyinChips: ["精选", "推荐", "直播", "热点"],
    douyinWheel: "上下滑连播",
    redditTabs: ["首页", "Popular", "All"],
    redditComments: "评论",
  },
  en: {
    zhihuTabs: ["Following", "Recommend", "Hot", "Video"],
    zhihuUpvote: "Upvote",
    zhihuComments: "comments",
    xTabs: ["For you", "Following"],
    xhsChips: ["For You", "Style", "Tech", "Food", "Career", "Deals"],
    douyinChips: ["Featured", "For You", "Live", "Hot"],
    douyinWheel: "Swipe auto-next",
    redditTabs: ["Home", "Popular", "All"],
    redditComments: "comments",
  },
} as const;

export function PlatformExtraNoiseView({
  site,
  locale,
  current,
}: {
  readonly site: Exclude<SandboxSiteId, "bilibili" | "youtube">;
  readonly locale: CopyLocale;
  readonly current: SiteCopy;
}) {
  const isZh = locale === "zh-CN";
  const ui = isZh ? EXTRA_UI_COPY.zh : EXTRA_UI_COPY.en;

  if (site === "zhihu") {
    const upvotes = isZh ? ZHIHU_UPVOTES_ZH : ZHIHU_UPVOTES_EN;
    return (
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_188px]">
        <div className="space-y-2.5">
          <div className="flex items-center gap-4 border-b border-black/[0.06] pb-2 text-[12px]">
            <span className="text-neutral-400">{ui.zhihuTabs[0]}</span>
            <span className="font-medium text-[#111111]">{ui.zhihuTabs[1]}</span>
            <span className="text-neutral-400">{ui.zhihuTabs[2]}</span>
            <span className="text-neutral-400">{ui.zhihuTabs[3]}</span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {current.cards.map((card, idx) => (
              <article
                key={card.title}
                className="flex flex-col justify-between rounded-xl bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_0_0_1px_rgba(15,23,42,0.045)]"
              >
                <div>
                  <p className="text-[10.5px] text-neutral-400">{card.badge} · {card.meta}</p>
                  <p className="mt-1 line-clamp-2 text-[12.5px] font-medium leading-[1.45] text-[#111111]">
                    {card.title}
                  </p>
                </div>
                <p className="mt-2.5 text-[10.5px] text-neutral-500">
                  {ui.zhihuUpvote} {upvotes[idx % upvotes.length]} · {ZHIHU_COMMENTS[idx % ZHIHU_COMMENTS.length]} {ui.zhihuComments}
                </p>
              </article>
            ))}
          </div>
        </div>
        <TrendingRail current={current} />
      </div>
    );
  }

  if (site === "x") {
    return (
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_188px]">
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 border-b border-black/[0.06] text-center text-[12px]">
            <span className="border-b-2 border-[#111111] py-1.5 font-medium text-[#111111]">
              {ui.xTabs[0]}
            </span>
            <span className="py-1.5 text-neutral-400">{ui.xTabs[1]}</span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {current.cards.map((card, idx) => (
              <article
                key={card.title}
                className="rounded-xl bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_0_0_1px_rgba(15,23,42,0.045)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-medium text-[#111111]">
                    @feed_pulse_{idx + 1}
                  </span>
                  <span className="text-[10.5px] text-neutral-400">{card.badge}</span>
                </div>
                <p className="mt-2 line-clamp-2 text-[12px] leading-[1.5] text-neutral-700">
                  {card.title}
                </p>
                <div className="mt-2.5 flex items-center gap-4 text-[10.5px] text-neutral-400">
                  <span className="inline-flex items-center gap-1">
                    <MessageCircle className="h-3 w-3" /> {X_REPLIES[idx % X_REPLIES.length]}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Repeat2 className="h-3 w-3" /> {X_REPOSTS[idx % X_REPOSTS.length]}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Heart className="h-3 w-3" /> {X_LIKES[idx % X_LIKES.length]}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
        <TrendingRail current={current} />
      </div>
    );
  }

  if (site === "xiaohongshu") {
    const likes = isZh ? XHS_LIKES_ZH : XHS_LIKES_EN;
    return (
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_188px]">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {ui.xhsChips.map((chip, i) => (
              <span
                key={chip}
                className={
                  i === 0
                    ? "rounded-full bg-[#111111] px-2.5 py-0.5 text-[11px] font-medium text-white"
                    : "rounded-full bg-black/[0.05] px-2.5 py-0.5 text-[11px] text-neutral-600"
                }
              >
                {chip}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {current.cards.map((card, idx) => (
              <article
                key={card.title}
                className="overflow-hidden rounded-xl bg-white shadow-[0_1px_2px_rgba(15,23,42,0.05),0_0_0_1px_rgba(15,23,42,0.045)]"
              >
                <div
                  className={`relative h-20 bg-gradient-to-br ${FILM_FRAMES[(idx + 4) % FILM_FRAMES.length]} p-2`}
                >
                  <FilmComposition index={idx + 2} />
                </div>
                <div className="p-2.5">
                  <p className="line-clamp-2 text-[11.5px] font-medium leading-[1.4] text-[#111111]">
                    {card.title}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-[10px] text-neutral-500">
                    <span className="truncate">{card.meta}</span>
                    <span className="shrink-0">{likes[idx % likes.length]}</span>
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

  if (site === "reddit") {
    return (
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_188px]">
        <div className="space-y-2.5">
          <div className="flex items-center gap-4 border-b border-black/[0.06] pb-2 text-[12px]">
            <span className="font-medium text-[#111111]">{ui.redditTabs[0]}</span>
            <span className="text-neutral-400">{ui.redditTabs[1]}</span>
            <span className="text-neutral-400">{ui.redditTabs[2]}</span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {current.cards.map((card, idx) => (
              <article
                key={card.title}
                className="flex flex-col justify-between rounded-xl bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_0_0_1px_rgba(15,23,42,0.045)]"
              >
                <div>
                  <p className="text-[10.5px] text-neutral-400">{card.badge} · {card.meta}</p>
                  <p className="mt-1 line-clamp-2 text-[12.5px] font-medium leading-[1.45] text-[#111111]">
                    {card.title}
                  </p>
                </div>
                <p className="mt-2.5 text-[10.5px] text-neutral-500">
                  ▲ {REDDIT_VOTES[idx % REDDIT_VOTES.length]} · {REDDIT_COMMENTS[idx % REDDIT_COMMENTS.length]} {ui.redditComments}
                </p>
              </article>
            ))}
          </div>
        </div>
        <TrendingRail current={current} />
      </div>
    );
  }

  const dyLikes = isZh ? DOUYIN_LIKES_ZH : DOUYIN_LIKES_EN;
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_188px]">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            {ui.douyinChips.map((chip, i) => (
              <span
                key={chip}
                className={
                  i === 0
                    ? "rounded-full bg-[#111111] px-2.5 py-0.5 font-medium text-white"
                    : "rounded-full bg-black/[0.05] px-2.5 py-0.5 text-neutral-600"
                }
              >
                {chip}
              </span>
            ))}
          </div>
          <span className="text-[11px] text-neutral-400">{ui.douyinWheel}</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {current.cards.map((card, idx) => (
            <article key={card.title} className="overflow-hidden rounded-xl bg-white">
              <div
                className={`relative flex h-24 items-end justify-between bg-gradient-to-br ${FILM_FRAMES[(idx + 1) % FILM_FRAMES.length]} p-2`}
              >
                <FilmComposition index={idx + 3} />
                <span className="relative z-[1] rounded bg-black/65 px-1.5 py-0.5 text-[9.5px] text-white">
                  {dyLikes[idx % dyLikes.length]}
                </span>
              </div>
              <div className="p-2.5">
                <p className="line-clamp-2 text-[11.5px] font-medium leading-[1.4] text-[#111111]">
                  {card.title}
                </p>
                <p className="mt-1 truncate text-[10px] text-neutral-500">{card.meta}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
      <TrendingRail current={current} />
    </div>
  );
}
