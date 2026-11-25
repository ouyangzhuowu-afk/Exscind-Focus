import { useState } from "react";
import { Bookmark, EyeOff, Flame, Play, Search, ShieldCheck } from "lucide-react";
import type { LandingCopy, SiteCopy } from "../copy/landing";
import { cx } from "../lib/cx";

type SiteId = "bilibili" | "youtube" | "zhihu" | "x" | "xiaohongshu";

const SITE_ORDER = [
  "bilibili",
  "youtube",
  "zhihu",
  "x",
  "xiaohongshu",
] as const satisfies readonly SiteId[];

const SITE_HOST: Record<SiteId, string> = {
  bilibili: "www.bilibili.com",
  youtube: "www.youtube.com",
  zhihu: "www.zhihu.com",
  x: "x.com/home",
  xiaohongshu: "www.xiaohongshu.com/explore",
};

const EXTRA_SITES_ZH: Record<"zhihu" | "xiaohongshu", SiteCopy> = {
  zhihu: {
    tab: "知乎",
    search: "搜索问题、专栏或话题",
    subsTitle: "我的关注",
    subs: ["关注动态", "收藏夹", "我的回答", "技术专栏"],
    bookmarks: "稍后阅读",
    cards: [
      { title: "为什么越来越多人感到信息过载？", meta: "1.4 万赞同 · 2 小时前", badge: "热榜 #1" },
      { title: "如何评价某明星最新回应（持续发酵）", meta: "8,920 浏览 · 刚刚", badge: "算法推荐" },
      { title: "月薪三万是一种什么体验？", meta: "3,412 回答 · 猜你喜欢", badge: "猜你喜欢" },
      { title: "2026 年最值得入手的桌面好物清单", meta: "盐选专栏 · 推广", badge: "推广" },
      { title: "深度长文：算法推荐的成瘾机制", meta: "612 赞同 · 相关阅读", badge: "算法推荐" },
      { title: "某训练营限时免费领取资料包", meta: "商业推广 · 立即报名", badge: "广告" },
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
      { title: "绝美氛围感桌面改造攻略！", meta: "1.2 万点赞 · 推荐", badge: "算法推荐" },
      { title: "月入过万副业踩坑实录", meta: "5,320 收藏 · 热门", badge: "猜你喜欢" },
      { title: "今天也是精致自律的一天✨", meta: "8,100 点赞 · 发现", badge: "算法推荐" },
      { title: "千万别买！这些东西全是智商税", meta: "2.4 万点赞 · 爆款", badge: "热议" },
      { title: "3 分钟学会极简工作流", meta: "4,190 收藏 · 推荐", badge: "猜你喜欢" },
      { title: "赞助 · 爆款好物限时直降", meta: "品牌合作 · 推广", badge: "广告" },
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
};

const EXTRA_SITES_EN: Record<"zhihu" | "xiaohongshu", SiteCopy> = {
  zhihu: {
    tab: "Zhihu",
    search: "Search questions, topics, or columns",
    subsTitle: "Following",
    subs: ["Following Feed", "Collections", "My Answers", "Tech Columns"],
    bookmarks: "Reading List",
    cards: [
      { title: "Why everyone feels burned out by feeds", meta: "14k upvotes · 2h ago", badge: "Hot #1" },
      { title: "Trending celebrity debate explained", meta: "8.9k views · Just now", badge: "Recommended" },
      { title: "What does $150k/yr actually feel like?", meta: "3.4k answers · For You", badge: "For You" },
      { title: "Best minimal desk gadgets of 2026", meta: "Sponsored column", badge: "Promoted" },
      { title: "Deep dive: algorithmic attention hooks", meta: "612 upvotes · Related", badge: "Recommended" },
      { title: "BootCamp limited free study pack", meta: "Sponsored · Sign up", badge: "Ad" },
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
      { title: "Aesthetic minimal desk setup tour", meta: "12k likes · Explore", badge: "For You" },
      { title: "Side-hustle lessons I learned late", meta: "5.3k saves · Trending", badge: "Trending" },
      { title: "Romanticizing my Sunday routine ✨", meta: "8.1k likes · Explore", badge: "For You" },
      { title: "Stop buying these overrated items!", meta: "24k likes · Viral", badge: "Viral" },
      { title: "3-minute minimalist workflow", meta: "4.1k saves · Explore", badge: "Recommended" },
      { title: "Ad · Flash deal ends tonight", meta: "Sponsored · Brand", badge: "Ad" },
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
};

interface DenoiseSandboxProps {
  readonly copy: LandingCopy;
}

export function DenoiseSandbox({ copy }: DenoiseSandboxProps) {
  const [site, setSite] = useState<SiteId>("bilibili");
  const [on, setOn] = useState(false);
  const current = siteCopy(copy, site);

  return (
    <section
      id="sandbox"
      aria-label={copy.sandbox.label}
      data-testid="denoise-sandbox"
      data-site={site}
      data-denoised={on ? "true" : "false"}
      className="mx-auto w-full max-w-[1040px] overflow-hidden rounded-2xl border border-border bg-card shadow-aegis-lg"
    >
      {/* macOS Browser Chrome Header */}
      <div className="flex flex-wrap items-center gap-3 border-b border-border bg-surface-subtle px-4 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#E56B60]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#E8B24A]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#5BB974]/80" />
        </div>

        <div
          role="tablist"
          aria-label={copy.sandbox.sitesLabel}
          className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto"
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
                  "shrink-0 rounded-lg px-3 py-1.5 text-[12px] font-medium transition-all",
                  selected
                    ? "border border-border bg-card text-ink shadow-aegis-xs"
                    : "text-muted hover:bg-card/60 hover:text-ink",
                )}
              >
                {item.tab}
              </button>
            );
          })}
        </div>

        <div className="hidden items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1 font-mono text-[11px] text-muted lg:flex">
          <span
            className={cx("h-1.5 w-1.5 rounded-full", on ? "bg-sage" : "bg-ochre")}
            aria-hidden="true"
          />
          <span>{SITE_HOST[site]}</span>
        </div>

        <p className="hidden shrink-0 items-center gap-2 font-mono text-[11.5px] sm:flex">
          <span
            className={cx("h-1.5 w-1.5 rounded-full", on ? "bg-sage" : "bg-ochre")}
            aria-hidden="true"
          />
          <span className={on ? "font-medium text-sage" : "font-medium text-ochre"}>
            {on ? copy.sandbox.active : copy.sandbox.exposed}
          </span>
        </p>
      </div>

      {/* Browser Stage */}
      <div id="sandbox-stage" role="tabpanel" aria-labelledby={`site-tab-${site}`} className="relative">
        {/* Preserved Search Bar */}
        <div className="border-b border-border bg-card px-4 py-3">
          <label className="mx-auto flex h-10 max-w-xl items-center gap-2.5 rounded-xl border border-border bg-surface-subtle px-3.5 transition-colors focus-within:border-sage focus-within:bg-card">
            <Search className="h-4 w-4 text-muted" aria-hidden="true" />
            <input
              className="w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-muted"
              placeholder={current.search}
              aria-label={current.search}
            />
            <span className="hidden rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] text-muted sm:inline">
              ⌘K
            </span>
          </label>
        </div>

        <div className="grid min-h-[340px] md:grid-cols-[210px_minmax(0,1fr)]">
          {/* Preserved Left Subscriptions Sidebar */}
          <aside className="border-b border-border bg-surface-subtle/50 p-4 md:border-b-0 md:border-r">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
              {current.subsTitle}
            </p>
            <ul className="mt-3 space-y-1.5">
              {current.subs.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] font-medium text-ink transition-colors hover:bg-card"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-sage" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 flex items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-2 text-[12.5px] font-medium text-ink shadow-aegis-xs">
              <Bookmark className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
              <span>{current.bookmarks}</span>
            </p>
          </aside>

          {/* Main Feed / Noise Layer */}
          <div className="relative min-h-[300px] bg-canvas/40 p-4">
            <p
              data-state={on ? "on" : "off"}
              aria-hidden={!on}
              className="calm-line pointer-events-none absolute inset-x-0 top-12 z-[2] mx-auto max-w-md rounded-xl border border-border bg-card/95 px-6 py-4 text-center font-mono text-[12.5px] leading-6 text-ink shadow-aegis-md"
            >
              <ShieldCheck className="mx-auto mb-2 h-5 w-5 text-sage" aria-hidden="true" />
              {copy.sandbox.calm}
            </p>

            <div
              className="noise-layer relative z-[1] grid gap-3 lg:grid-cols-[minmax(0,1fr)_205px]"
              data-testid="noise-layer"
              data-state={on ? "dissolved" : "exposed"}
              aria-hidden={on}
            >
              {/* Realistic Wireframe Feed Cards (No flat solid color blocks) */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {current.cards.map((card, idx) => (
                  <article
                    key={card.title}
                    className="overflow-hidden rounded-xl border border-border bg-card p-2.5 shadow-aegis-xs"
                  >
                    <div className="relative flex h-20 items-center justify-center rounded-lg border border-border/70 bg-gradient-to-br from-surface-subtle via-card to-surface-subtle">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-border bg-card/90 text-muted">
                        <Play className="h-3 w-3" aria-hidden="true" />
                      </span>
                      <span className="absolute bottom-1.5 right-1.5 rounded bg-ink/75 px-1.5 py-0.5 font-mono text-[10px] text-white">
                        {`${idx + 4}:1${idx}`}
                      </span>
                    </div>
                    <div className="mt-2.5 flex items-start gap-2">
                      <span
                        className="mt-0.5 h-5 w-5 shrink-0 rounded-full border border-border bg-surface-subtle"
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-[12px] font-medium leading-[1.35] text-ink">
                          {card.title}
                        </p>
                        <p className="mt-0.5 truncate text-[10.5px] text-muted">{card.meta}</p>
                        <span className="mt-1 inline-flex items-center rounded bg-ochre-soft px-1.5 py-0.5 text-[10px] font-medium text-ochre">
                          {card.badge}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Right-hand Hot / Trending Sidebar Bait */}
              <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-3 shadow-aegis-xs">
                <div>
                  <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-ochre">
                    <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{current.trendingTitle}</span>
                  </p>
                  <ul className="mt-3 space-y-2">
                    {current.trending.map((item) => (
                      <li
                        key={item}
                        className="rounded-lg border border-border/70 bg-surface-subtle px-2.5 py-1.5 text-[11px] leading-[1.4] text-muted"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="mt-3 border-t border-border pt-2 font-mono text-[10.5px] text-ochre">
                  {current.notices}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Surgical Control Dock */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border bg-card px-5 py-3.5">
        <div className="flex items-center gap-2.5 text-[12.5px]">
          <EyeOff
            className={cx("h-4 w-4", on ? "text-sage" : "text-ochre")}
            aria-hidden="true"
          />
          <span className={on ? "font-medium text-sage" : "font-medium text-ochre"}>
            {on ? copy.sandbox.trapsOn : copy.sandbox.trapsOff}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[13px] font-medium text-ink">{copy.sandbox.toggle}</span>
          <button
            type="button"
            role="switch"
            aria-label={copy.sandbox.toggle}
            aria-checked={on}
            onClick={() => setOn((prev) => !prev)}
            className={cx(
              "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-colors",
              on ? "border-sage bg-sage" : "border-border bg-surface-subtle",
            )}
          >
            <span
              className={cx(
                "block h-4 w-4 rounded-full bg-white shadow-sm transition-transform",
                on ? "translate-x-5" : "translate-x-0",
              )}
            />
          </button>
        </div>
      </div>
    </section>
  );
}

function siteCopy(copy: LandingCopy, site: SiteId): SiteCopy {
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
  }
}
