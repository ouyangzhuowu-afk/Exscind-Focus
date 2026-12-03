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
    douyinChips: ["精选", "推荐", "直播", "热点", "放映厅"],
    douyinWheel: "↑↓ 上下滑动连播",
    redditTabs: ["首页", "Popular", "All"],
    redditComments: "评论",
  },
  en: {
    zhihuTabs: ["Following", "Recommend", "Hot", "Video"],
    zhihuUpvote: "Upvote",
    zhihuComments: "comments",
    xTabs: ["For you", "Following"],
    xhsChips: ["For You", "Style", "Tech", "Food", "Career", "Deals"],
    douyinChips: ["Featured", "For You", "Live", "Hot", "Cinema"],
    douyinWheel: "↑↓ Swipe auto-next",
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
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_196px]">
        <div className="space-y-2">
          <div className="flex items-center gap-4 border-b border-slate-200 pb-2 text-[11.5px]">
            <span className="text-slate-500">{ui.zhihuTabs[0]}</span>
            <span className="border-b-2 border-[#2563EB] pb-1 font-semibold text-[#2563EB]">
              {ui.zhihuTabs[1]}
            </span>
            <span className="text-slate-500">{ui.zhihuTabs[2]}</span>
            <span className="text-slate-500">{ui.zhihuTabs[3]}</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {current.cards.map((card, idx) => (
              <article
                key={card.title}
                className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-3 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[9.5px] font-semibold text-[#2563EB]">
                      {card.badge}
                    </span>
                    <span className="font-mono text-[9.5px] text-slate-500">{card.meta}</span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[12px] font-medium leading-[1.4] text-slate-900">
                    {card.title}
                  </p>
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#2563EB]">
                    ▲ {ui.zhihuUpvote} {upvotes[idx % upvotes.length]}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    💬 {ZHIHU_COMMENTS[idx % ZHIHU_COMMENTS.length]} {ui.zhihuComments}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
        <TrendingRail current={current} accentClass="text-[#2563EB]" />
      </div>
    );
  }

  if (site === "x") {
    return (
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_196px]">
        <div className="space-y-2">
          <div className="grid grid-cols-2 border-b border-slate-200 text-center text-[11.5px]">
            <span className="border-b-2 border-[#111318] py-1.5 font-semibold text-[#111318]">
              {ui.xTabs[0]}
            </span>
            <span className="py-1.5 text-slate-500">{ui.xTabs[1]}</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {current.cards.map((card, idx) => (
              <article
                key={card.title}
                className="rounded-xl border border-slate-200/90 bg-white p-3 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="h-5 w-5 rounded-full bg-slate-200 ring-1 ring-slate-300" />
                    <span className="text-[11px] font-semibold text-slate-800">
                      @feed_pulse_{idx + 1}
                    </span>
                  </div>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9.5px] font-medium text-slate-600">
                    {card.badge}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-[11.5px] leading-[1.45] text-slate-800">
                  {card.title}
                </p>
                <div className="mt-2.5 flex items-center gap-4 text-[10px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <MessageCircle className="h-3 w-3" /> {X_REPLIES[idx % X_REPLIES.length]}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Repeat2 className="h-3 w-3" /> {X_REPOSTS[idx % X_REPOSTS.length]}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-700">
                    <Heart className="h-3 w-3" /> {X_LIKES[idx % X_LIKES.length]}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
        <TrendingRail current={current} accentClass="text-[#111318]" />
      </div>
    );
  }

  if (site === "xiaohongshu") {
    const likes = isZh ? XHS_LIKES_ZH : XHS_LIKES_EN;
    return (
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_196px]">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {ui.xhsChips.map((chip, i) => (
              <span
                key={chip}
                className={
                  i === 0
                    ? "rounded-full bg-[#E11D48] px-2.5 py-0.5 text-[10.5px] font-semibold text-white"
                    : "rounded-full bg-slate-200/75 px-2.5 py-0.5 text-[10.5px] text-slate-700"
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
                className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-xs"
              >
                <div
                  className={`relative h-20 bg-gradient-to-br ${FILM_FRAMES[(idx + 4) % FILM_FRAMES.length]} p-2`}
                >
                  <FilmComposition index={idx + 2} />
                  <span className="relative z-[1] inline-block rounded-full bg-slate-900/70 px-1.5 py-0.5 text-[9px] font-medium text-white">
                    {card.badge}
                  </span>
                </div>
                <div className="p-2">
                  <p className="line-clamp-2 text-[11px] font-medium leading-[1.35] text-slate-900">
                    {card.title}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500">
                    <span className="truncate">{card.meta}</span>
                    <span className="inline-flex shrink-0 items-center gap-0.5 font-medium text-[#E11D48]">
                      <Heart className="h-2.5 w-2.5 fill-current" />{" "}
                      {likes[idx % likes.length]}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
        <TrendingRail current={current} accentClass="text-[#E11D48]" />
      </div>
    );
  }

  if (site === "reddit") {
    return (
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_196px]">
        <div className="space-y-2">
          <div className="flex items-center gap-4 border-b border-slate-200 pb-2 text-[11.5px]">
            <span className="border-b-2 border-[#EA580C] pb-1 font-semibold text-[#EA580C]">
              {ui.redditTabs[0]}
            </span>
            <span className="text-slate-500">{ui.redditTabs[1]}</span>
            <span className="text-slate-500">{ui.redditTabs[2]}</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {current.cards.map((card, idx) => (
              <article
                key={card.title}
                className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-3 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-orange-50 px-1.5 py-0.5 text-[9.5px] font-semibold text-[#EA580C]">
                      {card.badge}
                    </span>
                    <span className="font-mono text-[9.5px] text-slate-500">{card.meta}</span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[12px] font-medium leading-[1.4] text-slate-900">
                    {card.title}
                  </p>
                </div>
                <div className="mt-2.5 flex items-center gap-2 text-[10px]">
                  <span className="rounded bg-orange-50 px-2 py-0.5 font-semibold text-[#EA580C]">
                    ▲ {REDDIT_VOTES[idx % REDDIT_VOTES.length]}
                  </span>
                  <span className="text-slate-500">
                    💬 {REDDIT_COMMENTS[idx % REDDIT_COMMENTS.length]} {ui.redditComments}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
        <TrendingRail current={current} accentClass="text-[#EA580C]" />
      </div>
    );
  }

  const dyLikes = isZh ? DOUYIN_LIKES_ZH : DOUYIN_LIKES_EN;
  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_196px]">
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-200/70 bg-white px-3 py-1.5 shadow-xs">
          <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
            {ui.douyinChips.map((chip, i) => (
              <span
                key={chip}
                className={
                  i <= 1
                    ? "rounded-full bg-cyan-50 px-2 py-0.5 font-semibold text-cyan-800"
                    : "rounded-full bg-slate-100 px-2 py-0.5 text-slate-700"
                }
              >
                {chip}
              </span>
            ))}
          </div>
          <span className="rounded bg-cyan-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-cyan-800">
            {ui.douyinWheel}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {current.cards.map((card, idx) => (
            <article
              key={card.title}
              className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-xs"
            >
              <div
                className={`relative flex h-24 items-end justify-between bg-gradient-to-br ${FILM_FRAMES[(idx + 1) % FILM_FRAMES.length]} p-2`}
              >
                <FilmComposition index={idx + 3} />
                <span className="relative z-[1] rounded bg-slate-900/75 px-1.5 py-0.5 font-mono text-[9px] text-cyan-200">
                  {card.badge}
                </span>
                <span className="relative z-[1] inline-flex items-center gap-0.5 rounded bg-slate-900/75 px-1.5 py-0.5 font-mono text-[9px] text-white">
                  <Heart className="h-2.5 w-2.5 fill-current text-rose-400" />
                  {dyLikes[idx % dyLikes.length]}
                </span>
              </div>
              <div className="p-2">
                <p className="line-clamp-2 text-[11px] font-medium leading-[1.35] text-slate-900">
                  {card.title}
                </p>
                <p className="mt-1 truncate text-[10px] text-slate-500">{card.meta}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
      <TrendingRail current={current} accentClass="text-cyan-700" />
    </div>
  );
}
