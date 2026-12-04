import type { CopyLocale } from "@aegis/core";

interface PlatformRow {
  readonly name: string;
  readonly cut: string;
  readonly keep: string;
  readonly state: string;
}

const SHELF_COPY: Record<"zh" | "en", {
  readonly heading: string;
  readonly lead: string;
  readonly colSite: string;
  readonly colCut: string;
  readonly colKeep: string;
  readonly colStatus: string;
  readonly rows: readonly PlatformRow[];
}> = {
  zh: {
    heading: "10 个常用平台，一套本地规则。",
    lead: "每个网站只切掉拉人刷屏的推荐算法入口，搜索框、订阅关注与个人收藏完整留着。",
    colSite: "平台",
    colCut: "默认收起",
    colKeep: "完整保留",
    colStatus: "状态",
    rows: [
      { name: "B 站", cut: "首页推荐瀑布流、大轮播图、右侧相关推荐、热搜词", keep: "搜索框、关注动态、收藏夹、分 P 与评论区", state: "已适配" },
      { name: "YouTube", cut: "首页推荐网、右侧接下来播放、Shorts 货架", keep: "搜索框、订阅频道、稍后观看、Shorts 自动转横屏", state: "已适配" },
      { name: "知乎", cut: "首页推荐流、全站热榜、右侧广告与盐选引流", keep: "搜索问答、关注列表、收藏夹与专栏正文", state: "已适配" },
      { name: "X", cut: "为你推荐时间线、趋势热搜、推荐关注栏", keep: "正在关注时间线、搜索帖子、书签与私信", state: "已适配" },
      { name: "小红书", cut: "发现页瀑布流、猜你喜欢弹窗与热门话题", keep: "搜索攻略、个人收藏夹、关注笔记与评论区", state: "已适配" },
      { name: "抖音", cut: "首页自动连播、滚轮上下滑切短视频", keep: "搜索框、关注与朋友页、评论区照常翻看", state: "已适配" },
      { name: "Reddit", cut: "首页与 Popular 算法流、右侧热门社区", keep: "站内搜索、已加入板块、帖子正文与讨论楼", state: "已适配" },
      { name: "Instagram", cut: "信息流推荐、Explore 发现与 Reels 滚轮连播", keep: "私信收件箱、个人主页与搜索", state: "已适配" },
      { name: "LinkedIn", cut: "首页动态流与右上角推荐资讯", keep: "职位搜索、站内消息与人脉档案", state: "已适配" },
      { name: "TikTok", cut: "For You 无限流与滚轮连播切换", keep: "站内搜索、已关注创作者与评论区", state: "已适配" },
    ],
  },
  en: {
    heading: "Ten platforms under one local rulebook.",
    lead: "Every rule hides algorithmic feeds while leaving search, subscriptions, and saved libraries untouched.",
    colSite: "Platform",
    colCut: "Hidden before paint",
    colKeep: "Kept intact",
    colStatus: "Status",
    rows: [
      { name: "YouTube", cut: "Home grid, Up Next sidebar, Shorts shelf", keep: "Search, Subscriptions, Watch Later, Shorts to watch page", state: "Included" },
      { name: "X", cut: "For You feed, Trending sidebar, Who to follow", keep: "Following timeline, Search, Bookmarks, Direct Messages", state: "Included" },
      { name: "Reddit", cut: "Home and Popular algorithmic feeds, Trending cards", keep: "Search, joined subreddits, full threads and comments", state: "Included" },
      { name: "Instagram", cut: "Algorithmic home feed, Explore grid, Reels scroll skip", keep: "Direct Messages, profiles, Search", state: "Included" },
      { name: "LinkedIn", cut: "Home feed posts and right-rail news prompts", keep: "Jobs, Messaging, profiles, and search", state: "Included" },
      { name: "TikTok", cut: "For You autoplay stream and wheel skipping", keep: "Search, Following, and comment threads", state: "Included" },
      { name: "Bilibili", cut: "Home feed, carousel banners, watch sidebar", keep: "Search, Following feed, bookmarks, comments", state: "Included" },
      { name: "Zhihu", cut: "Recommended feed, Hot list, sidebar prompts", keep: "Search, Following, saved answers, articles", state: "Included" },
      { name: "Xiaohongshu", cut: "Explore waterfall and suggested popups", keep: "Search, saved boards, Following, comments", state: "Included" },
      { name: "Douyin", cut: "Home autoplay stream and swipe skipping", keep: "Search, Following, and comment threads", state: "Included" },
    ],
  },
};

export function PlatformShelf({ locale }: { readonly locale: CopyLocale }) {
  const isZh = locale === "zh-CN";
  const shelf = isZh ? SHELF_COPY.zh : SHELF_COPY.en;

  return (
    <section className="border-t border-rule bg-paper-2 py-24 sm:py-32">
      <div className="ink-container">
        <div className="grid items-end gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="ink-section-title">{shelf.heading}</h2>
          </div>
          <div className="lg:col-span-6">
            <p className="text-base leading-relaxed text-ink-2">{shelf.lead}</p>
          </div>
        </div>

        {/* Ink signature ruled catalogue shelf */}
        <div className="mt-10 overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-t border-b border-ink text-sm text-muted">
                <th scope="col" className="whitespace-nowrap py-3 pr-6 font-semibold text-ink">
                  {shelf.colSite}
                </th>
                <th scope="col" className="whitespace-nowrap py-3 pr-6 font-normal">
                  {shelf.colCut}
                </th>
                <th scope="col" className="whitespace-nowrap py-3 pr-6 font-normal">
                  {shelf.colKeep}
                </th>
                <th scope="col" className="whitespace-nowrap py-3 text-right font-normal">
                  {shelf.colStatus}
                </th>
              </tr>
            </thead>
            <tbody>
              {shelf.rows.map((row) => (
                <tr key={row.name} className="border-b border-rule align-baseline">
                  <th scope="row" className="whitespace-nowrap py-4 pr-6 text-base font-semibold text-ink">
                    {row.name}
                  </th>
                  <td className="min-w-[220px] py-4 pr-6 text-sm leading-relaxed text-ink-2">
                    {row.cut}
                  </td>
                  <td className="min-w-[220px] py-4 pr-6 text-sm leading-relaxed text-muted">
                    {row.keep}
                  </td>
                  <td className="whitespace-nowrap py-4 text-right">
                    <span className="ink-tag ink-tag--in">{row.state}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
