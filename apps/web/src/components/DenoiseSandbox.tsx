import { useState } from "react";
import { motion } from "framer-motion";
import { Bookmark, EyeOff, MoveHorizontal, Search } from "lucide-react";
import type { LandingCopy, SiteCopy } from "../copy/landing";
import { cx } from "../lib/cx";
import { SiteLogo } from "./MotionPrimitives";
import { PlatformNoiseView, type SandboxSiteId } from "./PlatformMockups";

const SITE_ORDER = [
  "bilibili",
  "youtube",
  "zhihu",
  "x",
  "xiaohongshu",
  "douyin",
] as const satisfies readonly SandboxSiteId[];

const SITE_HOST: Record<SandboxSiteId, string> = {
  bilibili: "www.bilibili.com",
  youtube: "www.youtube.com",
  zhihu: "www.zhihu.com",
  x: "x.com/home",
  xiaohongshu: "www.xiaohongshu.com/explore",
  douyin: "www.douyin.com",
};

const SITE_RULE_SNIPPET: Record<SandboxSiteId, string> = {
  bilibili: 'html[data-aegis-site="bilibili"] .bili-feed4 .feed-card { display: none !important }',
  youtube: 'html[data-aegis-site="youtube"] ytd-rich-grid-renderer { display: none !important }',
  zhihu: 'html[data-aegis-site="zhihu"] .Topstory-recommend { display: none !important }',
  x: 'html[data-aegis-site="x"] [data-testid="primaryColumn"] section { display: none !important }',
  xiaohongshu: 'html[data-aegis-site="xiaohongshu"] #exploreFeeds { display: none !important }',
  douyin: 'html[data-aegis-site="douyin"] #slidelist { display: none !important }',
};

const SITE_BRAND_COLOR: Record<SandboxSiteId, string> = {
  bilibili: "text-[#FB7299]",
  youtube: "text-[#EF4444]",
  zhihu: "text-[#3B82F6]",
  x: "text-white",
  xiaohongshu: "text-[#F43F5E]",
  douyin: "text-[#2EECE6]",
};

const EXTRA_SITES_ZH: Record<"zhihu" | "xiaohongshu" | "douyin", SiteCopy> = {
  zhihu: {
    tab: "知乎",
    search: "搜索问题、专栏或话题",
    subsTitle: "我的关注",
    subs: ["关注动态", "收藏夹", "我的回答", "技术专栏"],
    bookmarks: "稍后阅读",
    cards: [
      { title: "为什么越来越多人感到信息过载？", meta: "1.4 万赞同", badge: "热榜 #1" },
      { title: "如何评价某明星最新回应（持续发酵）", meta: "8,920 浏览", badge: "算法推荐" },
      { title: "月薪三万是一种什么体验？", meta: "3,412 回答", badge: "猜你喜欢" },
      { title: "2026 年最值得入手的桌面好物清单", meta: "盐选推广", badge: "推广" },
      { title: "深度长文：算法推荐的成瘾机制", meta: "612 赞同", badge: "算法推荐" },
      { title: "某训练营限时免费领取资料包", meta: "商业推广", badge: "广告" },
    ],
    trendingTitle: "知乎热榜",
    trending: [
      "1. 某事件引发全网热议",
      "2. 职场内卷的新变化",
      "3. 深夜 emo 高赞回答合集",
      "4. 为什么年轻人不再熬夜",
      "5. 今日热门圆桌讨论",
    ],
    notices: "4 处盐选弹窗与信息流广告已标记",
  },
  xiaohongshu: {
    tab: "小红书",
    search: "搜索笔记、教程或作者",
    subsTitle: "个人主页",
    subs: ["我的收藏", "关注作者", "学习清单", "灵感图库"],
    bookmarks: "灵感夹",
    cards: [
      { title: "绝美氛围感桌面改造攻略！", meta: "桌面美学", badge: "算法推荐" },
      { title: "月入过万副业踩坑实录", meta: "热门笔记", badge: "猜你喜欢" },
      { title: "今天也是精致自律的一天✨", meta: "日常打卡", badge: "算法推荐" },
      { title: "千万别买！这些东西全是智商税", meta: "避坑合集", badge: "热议" },
      { title: "3 分钟学会极简工作流", meta: "效率工具", badge: "猜你喜欢" },
      { title: "赞助 · 爆款好物限时直降", meta: "品牌合作", badge: "广告" },
    ],
    trendingTitle: "猜你想搜",
    trending: [
      "效率神器推荐",
      "周末去哪儿玩",
      "平价好物合集",
      "极简桌面清单",
      "今日热门笔记",
    ],
    notices: "4 处商品卡片与推广笔记已标记",
  },
  douyin: {
    tab: "抖音",
    search: "搜索视频、直播或作者",
    subsTitle: "我的关注",
    subs: ["关注更新", "我的主页", "朋友动态", "收藏夹"],
    bookmarks: "喜欢与收藏",
    cards: [
      { title: "上滑立刻看下一条高能反转！", meta: "推荐流 · 自动连播", badge: "猜你喜欢" },
      { title: "直播间福利秒杀最后 10 秒", meta: "live.douyin.com", badge: "直播导流" },
      { title: "24 小时全网爆款热点混剪", meta: "抖音热点榜", badge: "热榜 #1" },
      { title: "往下滑还有更多同类短视频", meta: "滚轮切换", badge: "连播诱饵" },
      { title: "猜你想看 · 深夜情绪短片", meta: "算法瀑布流", badge: "为你推荐" },
      { title: "赞助 · 直播间好物限时直降", meta: "商业推广", badge: "广告" },
    ],
    trendingTitle: "抖音热榜",
    trending: [
      "今日爆款挑战合集",
      "热搜榜实时第 1 名",
      "热门直播广场",
      "你可能认识的人",
      "无限下拉下一条",
    ],
    notices: "推荐瀑布流与滚轮切集连播已锁定",
  },
};

const EXTRA_SITES_EN: Record<"zhihu" | "xiaohongshu" | "douyin", SiteCopy> = {
  zhihu: {
    tab: "Zhihu",
    search: "Search questions, topics, or columns",
    subsTitle: "Following",
    subs: ["Following Feed", "Collections", "My Answers", "Tech Columns"],
    bookmarks: "Reading List",
    cards: [
      { title: "Why everyone feels burned out by feeds", meta: "14k upvotes", badge: "Hot #1" },
      { title: "Trending celebrity debate explained", meta: "8.9k views", badge: "Recommended" },
      { title: "What does $150k/yr actually feel like?", meta: "3.4k answers", badge: "For You" },
      { title: "Best minimal desk gadgets of 2026", meta: "Sponsored", badge: "Promoted" },
      { title: "Deep dive: algorithmic attention hooks", meta: "612 upvotes", badge: "Recommended" },
      { title: "BootCamp limited free study pack", meta: "Sponsored", badge: "Ad" },
    ],
    trendingTitle: "Hot List",
    trending: [
      "1. Viral topic of the hour",
      "2. Workplace debate",
      "3. Late-night thread",
      "4. Why people quit doomscrolling",
      "5. Today's roundtable",
    ],
    notices: "4 promoted cards & popups flagged",
  },
  xiaohongshu: {
    tab: "Xiaohongshu",
    search: "Search notes, guides, or creators",
    subsTitle: "Library",
    subs: ["Saved Notes", "Following", "Study List", "Moodboard"],
    bookmarks: "Bookmarks",
    cards: [
      { title: "Aesthetic minimal desk setup tour", meta: "Desk Setup", badge: "For You" },
      { title: "Side-hustle lessons I learned late", meta: "Trending", badge: "Trending" },
      { title: "Romanticizing my Sunday routine ✨", meta: "Daily Vlog", badge: "For You" },
      { title: "Stop buying these overrated items!", meta: "24k likes", badge: "Viral" },
      { title: "3-minute minimalist workflow", meta: "Productivity", badge: "Recommended" },
      { title: "Ad · Flash deal ends tonight", meta: "Sponsored", badge: "Ad" },
    ],
    trendingTitle: "Trending Tags",
    trending: [
      "Desk Setup",
      "Weekend Trip",
      "Productivity",
      "Minimalist Gear",
      "Today's Viral Notes",
    ],
    notices: "4 shopping tags & ad notes flagged",
  },
  douyin: {
    tab: "Douyin",
    search: "Search videos, lives, or creators",
    subsTitle: "Following",
    subs: ["Following Feed", "My Profile", "Friends", "Saved Videos"],
    bookmarks: "Liked & Saved",
    cards: [
      { title: "Scroll down for the next viral twist!", meta: "For You · Autoplay", badge: "For You" },
      { title: "Live flash deal ending in 10 seconds", meta: "live.douyin.com", badge: "Live Bait" },
      { title: "Top trending 24h viral compilation", meta: "Douyin Hot List", badge: "Hot #1" },
      { title: "Keep scrolling for endless clips", meta: "Wheel switch", badge: "Next Switch" },
      { title: "Recommended based on late-night watch", meta: "Algorithmic Feed", badge: "Recommended" },
      { title: "Ad · Live stream bundle offer", meta: "Sponsored", badge: "Ad" },
    ],
    trendingTitle: "Douyin Hot",
    trending: [
      "Trending challenge mix",
      "Live Hot Rank #1",
      "Live Square Hall",
      "Suggested creators",
      "Infinite scroll next clip",
    ],
    notices: "Feed silenced & wheel/key switching locked",
  },
};

interface DenoiseSandboxProps {
  readonly copy: LandingCopy;
}

export function DenoiseSandbox({ copy }: DenoiseSandboxProps) {
  const [site, setSite] = useState<SandboxSiteId>("bilibili");
  const [split, setSplit] = useState<number>(0);
  const on = split >= 50;
  const current = siteCopy(copy, site);

  return (
    <section
      id="sandbox"
      aria-label={copy.sandbox.label}
      data-testid="denoise-sandbox"
      data-site={site}
      data-denoised={on ? "true" : "false"}
      className="geist-surface relative mx-auto w-full overflow-hidden rounded-[14px]"
    >
      {/* Top Browser Chrome */}
      <div className="flex flex-wrap items-center gap-3 border-b border-white/[0.08] bg-[#0A0A0C] px-4 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        </div>

        <div
          role="tablist"
          aria-label={copy.sandbox.sitesLabel}
          className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto overflow-y-hidden py-0.5"
        >
          {SITE_ORDER.map((id) => {
            const item = siteCopy(copy, id);
            const selected = id === site;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                id={`site-tab-${id}`}
                aria-selected={selected}
                aria-controls="sandbox-stage"
                onClick={() => setSite(id)}
                className={cx(
                  "relative inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors",
                  selected ? "text-white" : "text-zinc-400 hover:text-zinc-100",
                )}
              >
                {selected ? (
                  <motion.span
                    layoutId="sandbox-tab-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg border border-white/12 bg-white/[0.08]"
                  />
                ) : null}
                <SiteLogo
                  site={id}
                  className={cx("relative z-[1] h-3.5 w-3.5", selected ? SITE_BRAND_COLOR[id] : "")}
                />
                <span className="relative z-[1]">{item.tab}</span>
              </button>
            );
          })}
        </div>

        <div className="hidden items-center gap-2 rounded-md border border-white/[0.08] bg-[#050506] px-2.5 py-1 font-mono text-[11px] text-zinc-400 lg:flex">
          <span
            className={cx("h-1.5 w-1.5 rounded-full", on ? "bg-emerald-400" : "bg-amber-400/90")}
            aria-hidden="true"
          />
          <span>{SITE_HOST[site]}</span>
        </div>

        <p className="hidden shrink-0 items-center gap-2 font-mono text-[11px] sm:flex">
          <span
            className={cx("h-1.5 w-1.5 rounded-full", on ? "bg-emerald-400" : "bg-amber-400/90")}
            aria-hidden="true"
          />
          <span className={on ? "font-medium text-emerald-300" : "font-medium text-amber-300/90"}>
            {on ? copy.sandbox.active : copy.sandbox.exposed}
          </span>
        </p>
      </div>

      {/* Browser Stage */}
      <div id="sandbox-stage" role="tabpanel" aria-labelledby={`site-tab-${site}`} className="relative">
        {/* Preserved Search Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] bg-[#0B0B0E] px-4 py-3">
          <label className="mx-auto flex h-9 w-full max-w-xl items-center gap-2.5 rounded-lg border border-white/10 bg-[#050506] px-3 transition-colors focus-within:border-white/35">
            <Search className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
            <input
              className="w-full bg-transparent text-[13px] text-zinc-100 outline-none placeholder:text-zinc-500"
              placeholder={current.search}
              aria-label={current.search}
            />
            <span className="hidden rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 sm:inline">
              ⌘K
            </span>
          </label>
        </div>

        <div className="grid min-h-[360px] md:grid-cols-[206px_minmax(0,1fr)]">
          {/* Preserved Left Subscriptions Sidebar */}
          <aside className="border-b border-white/[0.06] bg-[#08080A] p-4 text-left md:border-b-0 md:border-r">
            <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-zinc-500">
              {current.subsTitle}
            </p>
            <ul className="mt-3 space-y-1">
              {current.subs.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 rounded-md px-2 py-1.5 text-[12.5px] font-medium text-zinc-200 transition-colors hover:bg-white/[0.05]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-2 text-[12px] font-medium text-zinc-100">
              <Bookmark className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
              <span>{current.bookmarks}</span>
            </p>
          </aside>

          {/* Interactive Optical Blade Arena */}
          <div className="relative min-h-[320px] overflow-hidden bg-[#050506] p-4 text-left">
            {/* Layer A: Platform Noisy Feed */}
            <div
              className="noise-layer relative z-[1]"
              data-testid="noise-layer"
              data-state={on ? "dissolved" : "exposed"}
              aria-hidden={on}
              style={
                split > 0 && split < 100
                  ? { clipPath: `inset(0 0 0 ${split}%)`, opacity: 1, filter: "none", transform: "none" }
                  : undefined
              }
            >
              <PlatformNoiseView site={site} current={current} />
            </div>

            {/* Layer B: Purified Monochrome Calm Sanctuary */}
            <div
              className={cx(
                "pointer-events-none absolute inset-0 z-[2] flex items-center justify-center bg-[#070709] p-6",
                split === 0 ? "opacity-0" : "opacity-100",
              )}
              style={
                split > 0 && split < 100
                  ? { clipPath: `inset(0 ${100 - split}% 0 0)` }
                  : undefined
              }
            >
              <div className="max-w-lg rounded-xl border border-white/12 bg-[#0D0D10] p-6 text-center shadow-[0_24px_64px_-24px_rgba(0,0,0,0.9)]">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 font-mono text-[11px] font-medium text-zinc-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                  EXSCIND 静默入口
                </span>
                <p
                  data-state={on ? "on" : "off"}
                  aria-hidden={!on}
                  className="calm-line mt-3 font-editorial text-[19px] leading-[1.6] text-zinc-100"
                >
                  {copy.sandbox.calm}
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {current.subs.slice(0, 3).map((s) => (
                    <span
                      key={s}
                      className="rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11.5px] text-zinc-300"
                    >
                      {s} →
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Pure White 1px Optical Blade */}
            {split > 0 && split < 100 ? (
              <div
                aria-hidden="true"
                className="blade-line pointer-events-none absolute inset-y-0 z-[3] w-px"
                style={{ left: `${split}%` }}
              >
                <span className="absolute left-1/2 top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-[#0A0A0C] text-white shadow-lg">
                  <MoveHorizontal className="h-3.5 w-3.5" />
                </span>
              </div>
            ) : null}

            {/* Smooth Drag + Keyboard Accessible Range Input */}
            <input
              type="range"
              min={0}
              max={100}
              value={split}
              aria-label="拖拽对比净化前后"
              onChange={(e) => setSplit(Number(e.target.value))}
              className="absolute inset-0 z-[4] h-full w-full cursor-ew-resize opacity-0"
            />
          </div>
        </div>
      </div>

      {/* Live Rule Injection Telemetry Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] bg-[#070709] px-5 py-2 font-mono text-[10.5px] text-zinc-500">
        <code className="truncate text-zinc-400">{SITE_RULE_SNIPPET[site]}</code>
        <span className={on ? "shrink-0 text-emerald-400" : "shrink-0 text-zinc-500"}>
          {on ? "ACTIVE · 0.00ms" : "STANDBY"}
        </span>
      </div>

      {/* Surgical Control Dock */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] bg-[#0A0A0C] px-5 py-3.5">
        <div className="flex items-center gap-2.5 text-[12.5px]">
          <EyeOff
            className={cx("h-4 w-4", on ? "text-emerald-400" : "text-amber-400/90")}
            aria-hidden="true"
          />
          <span className={on ? "font-medium text-zinc-200" : "font-medium text-amber-300/90"}>
            {on ? copy.sandbox.trapsOn : copy.sandbox.trapsOff}
          </span>
          <span className="hidden rounded border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[10.5px] text-zinc-500 md:inline">
            ↔ 支持左右拖拽刀锋对比
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[13px] font-medium text-zinc-100">{copy.sandbox.toggle}</span>
          <button
            type="button"
            role="switch"
            aria-label={copy.sandbox.toggle}
            aria-checked={on}
            onClick={() => setSplit(on ? 0 : 100)}
            className={cx(
              "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-colors",
              on ? "border-white bg-white" : "border-white/15 bg-zinc-800",
            )}
          >
            <span
              className={cx(
                "block h-4 w-4 rounded-full shadow-sm transition-transform",
                on ? "translate-x-5 bg-black" : "translate-x-0 bg-white",
              )}
            />
          </button>
        </div>
      </div>
    </section>
  );
}

function siteCopy(copy: LandingCopy, site: SandboxSiteId): SiteCopy {
  const isZh = copy.sandbox.label === "交互沙盒";
  switch (site) {
    case "bilibili":
      return copy.sandbox.bilibili;
    case "youtube":
      return copy.sandbox.youtube;
    case "x":
      return copy.sandbox.x;
    case "zhihu":
      return isZh ? EXTRA_SITES_ZH.zhihu : EXTRA_SITES_EN.zhihu;
    case "xiaohongshu":
      return isZh ? EXTRA_SITES_ZH.xiaohongshu : EXTRA_SITES_EN.xiaohongshu;
    case "douyin":
      return isZh ? EXTRA_SITES_ZH.douyin : EXTRA_SITES_EN.douyin;
  }
}
