import type { CopyLocale } from "@aegis/core";
import type { CompareSlug } from "../lib/routes";
import type { SeoFaqItem, SeoRelatedLink } from "./enSeoPages";

export interface CompareRow {
  readonly dimension: string;
  readonly exscind: string;
  readonly alternative: string;
}

export interface ComparePageCopy {
  readonly locale: CopyLocale;
  readonly slug: string;
  readonly compareKey: CompareSlug;
  readonly title: string;
  readonly description: string;
  readonly updatedAt: string;
  readonly eyebrow: string;
  readonly h1: string;
  readonly answerFirst: string;
  readonly colDimension: string;
  readonly colExscind: string;
  readonly colAlternative: string;
  readonly rows: readonly CompareRow[];
  readonly bestForExscind: readonly string[];
  readonly bestForAlternative: readonly string[];
  readonly faqs: readonly SeoFaqItem[];
  readonly related: readonly SeoRelatedLink[];
}

export const COMPARE_PAGES: Record<string, ComparePageCopy> = {
  "zh-CN:hub": {
    locale: "zh-CN",
    slug: "/compare/",
    compareKey: "hub",
    title: "去推荐流与专注工具对比总览 — Exscind Focus 剔刃",
    description:
      "客观对比 Exscind Focus 剔刃与整站屏蔽器（Cold Turkey / Freedom）、单平台去推荐插件（Unhook）以及油猴用户脚本在首帧防闪烁、短视频防滑切、专注锁和隐私上的差异。",
    updatedAt: "2026-11-29",
    eyebrow: "客观选型对比 · 2026-11-29",
    h1: "去推荐算法插件、整站拦截器与油猴脚本怎么选？",
    answerFirst:
      "如果你完全不想打开社交或视频网站，传统整站屏蔽器更干脆；如果你需要保留搜索、已关注动态、播放列表和评论区去查资料或学习，Exscind Focus 剔刃通过 document_start 0ms 首帧规则同时覆盖 B 站、YouTube、知乎、X、小红书、抖音、Reddit、Instagram、LinkedIn、TikTok 十站，并内置 50 字冷静解锁专注锁与 v1.8 意图过滤。",
    colDimension: "对比维度",
    colExscind: "Exscind Focus 剔刃",
    colAlternative: "传统方案（整站屏蔽 / 油猴 / 单站插件）",
    rows: [
      {
        dimension: "核心机制",
        exscind: "不封死网站，仅在 document_start 藏起首页推荐、热榜、侧栏与自动连播",
        alternative: "整站拦截器直接阻断域名访问；油猴脚本在页面加载后用 JS 删除 DOM",
      },
      {
        dimension: "跨平台覆盖",
        exscind: "1 套声明式规则统一覆盖 10 大中英文平台（42 条路由规则）",
        alternative: "单站插件只管 1 个站点；油猴需自行拼装并维护多份脚本",
      },
      {
        dimension: "首帧闪屏",
        exscind: "静态生成 purify.css 在渲染前注入，0ms 无闪烁",
        alternative: "多数 DOM 清理脚本需等容器渲染后隐藏，刷新时容易先闪一下封面",
      },
      {
        dimension: "短视频防连刷",
        exscind: "YouTube Shorts 自动转普通播放页；抖音 / TikTok / IG Reels 锁滚轮且保留评论区",
        alternative: "多数同类工具仅藏掉入口图标，未对滚轮/方向键切集做独立控制",
      },
      {
        dimension: "防破戒专注锁",
        exscind: "25/45/60 分钟定时锁 + 写 50 字原因 + 60 秒激活窗口倒计时",
        alternative: "无锁或可随手点击暂停；部分硬拦截器需要完全锁死浏览器",
      },
      {
        dimension: "隐私与数据",
        exscind: "不读 Cookie、不上传浏览历史；意图语义过滤支持本机 Ollama 或自带密钥",
        alternative: "视具体插件作者而定，部分云端拦截器需登录账号同步规则",
      },
    ],
    bestForExscind: [
      "日常需要用 B 站、YouTube、知乎、小红书、Reddit 查教程和资料，不能直接把网站拉黑。",
      "同时刷多个中英文平台，希望用一个轻量扩展统一管理，不想装五六个会互相打架的插件。",
      "容易在抖音 / TikTok / YouTube Shorts 里不知不觉滑掉半小时，需要锁滚轮与冷静专注锁。",
    ],
    bestForAlternative: [
      "你处于备考/冲刺阶段，根本不需要任何视频或社区搜索，只想把域名彻底封死（选 Cold Turkey / LeechBlock）。",
      "你是重度开发者，只针对某一个冷门小站想自己写几行 CSS 或 Tampermonkey 脚本完全魔改页面布局。",
      "你需要手机 App 端（iOS / Android）屏幕时间控制，而 Exscind Focus 目前专注桌面端 Chrome / Edge 浏览器。",
    ],
    faqs: [
      {
        question: "为什么不直接把 B 站和知乎全站拉黑？",
        answer:
          "因为绝大多数学习与工作场景都需要打开它们查问题、看教程或回私信。整站封锁会逼你在查资料时亲手关掉拦截器，往往导致报复性刷屏。",
      },
      {
        question: "Exscind Focus 和只屏蔽广告的 uBlock Origin 冲突吗？",
        answer:
          "不冲突。uBlock Origin 擅长拦截网络层广告与追踪器，Exscind Focus 专注藏起平台自带的算法推荐流、Shorts 货架与专注锁，两者配合使用很干净。",
      },
    ],
    related: [
      { href: "/compare/website-blockers/", label: "对比 Cold Turkey / Freedom 整站屏蔽" },
      { href: "/compare/userscripts/", label: "对比油猴 Tampermonkey 脚本" },
      { href: "/en/compare/unhook/", label: "Exscind Focus vs Unhook (EN)" },
      { href: "/docs/", label: "查看完整使用手册" },
    ],
  },
  "en-US:hub": {
    locale: "en-US",
    slug: "/en/compare/",
    compareKey: "hub",
    title: "Compare Feed Purifiers, Website Blockers & YouTube Extensions — Exscind Focus",
    description:
      "An honest comparison of Exscind Focus vs website blockers (Cold Turkey, Freedom, LeechBlock) and single-site feed removers (Unhook, News Feed Eradicator).",
    updatedAt: "2026-11-29",
    eyebrow: "Objective Tool Comparison · Updated 2026-11-29",
    h1: "Feed purifiers vs. website blockers vs. single-site extensions.",
    answerFirst:
      "Hard website blockers cut off entire domains—breaking search and tutorials. Single-site extensions only clean one site at a time. Exscind Focus sits in the middle: it hides algorithmic feeds across 10 platforms at document_start with zero flash, locks short-video binge loops, and adds a reflective Focus Lock—while keeping Search, Subscriptions, and comments intact.",
    colDimension: "Dimension",
    colExscind: "Exscind Focus",
    colAlternative: "Website Blockers / Single-Site Tools",
    rows: [
      {
        dimension: "Approach",
        exscind: "Surgical feed removal at document_start; search, subscriptions & DMs stay live",
        alternative: "Blockers kill the whole domain; single-site tools clean 1–4 sites only",
      },
      {
        dimension: "Supported Platforms",
        exscind: "10 sites unified: YouTube, X, Reddit, Instagram, LinkedIn, TikTok + Bilibili, Zhihu, Xiaohongshu, Douyin",
        alternative: "Usually 1 site (YouTube only) or 3–4 Western sites without TikTok/Douyin/Bilibili",
      },
      {
        dimension: "Flicker Prevention",
        exscind: "Declarative purify.css injected before first paint (0ms)",
        alternative: "MutationObserver-based blockers often flash thumbnails before removing them",
      },
      {
        dimension: "Short-Video Binge Guard",
        exscind: "Redirects YouTube Shorts to /watch; wheel/arrow-lock on TikTok, IG Reels & Douyin (comments scroll)",
        alternative: "Typically hides Shorts links only; rarely locks wheel skipping while keeping comments",
      },
      {
        dimension: "Anti-Impulse Friction",
        exscind: "Focus Lock + 50-char typed reflection + 60s active-tab cooldown + Intent Guard",
        alternative: "Either easy one-click toggle off or hard OS-level lockout",
      },
      {
        dimension: "Pricing & Privacy",
        exscind: "7-day no-card Pro trial + 2 sites free forever; optional $39 V1.x buyout; 100% local",
        alternative: "Free single-site OSS tools or $39–$99 subscriptions for multi-device blockers",
      },
    ],
    bestForExscind: [
      "You rely on YouTube, Reddit, X, or LinkedIn for research, coding, recruiting, or studying and cannot hard-block the domain.",
      "You want one lightweight MV3 extension for both Western and Chinese platforms without stacking conflicting add-ons.",
      "You want short-video swipe protection plus a deliberate friction cooldown before pausing cleanup.",
    ],
    bestForAlternative: [
      "You want zero access to any social or video domain across mobile + desktop (choose Freedom or Cold Turkey).",
      "You only ever need YouTube cleaned and want a 100% free single-site toggle (choose Unhook).",
      "You need mobile iOS/Android app blocking; Exscind Focus focuses on desktop Chrome and Edge.",
    ],
    faqs: [
      {
        question: "Why not just use a hard site blocker like Cold Turkey or LeechBlock?",
        answer:
          "Hard blockers work great until you need to watch one lecture on YouTube or look up a bug thread on Reddit—forcing you to pause the blocker and reopening the whole feed.",
      },
      {
        question: "Does Exscind Focus work alongside uBlock Origin?",
        answer:
          "Yes. uBlock Origin handles network-level ads and trackers; Exscind Focus removes first-party algorithmic feeds, Shorts/Reels loops, and enforces Focus Locks.",
      },
    ],
    related: [
      { href: "/en/compare/unhook/", label: "Exscind Focus vs Unhook" },
      { href: "/en/compare/news-feed-eradicator/", label: "Exscind Focus vs News Feed Eradicator" },
      { href: "/en/compare/website-blockers/", label: "Exscind Focus vs Website Blockers" },
      { href: "/en/docs/", label: "Read Architecture & Intent Guard Docs" },
    ],
  },
  "zh-CN:website-blockers": {
    locale: "zh-CN",
    slug: "/compare/website-blockers/",
    compareKey: "website-blockers",
    title: "Exscind Focus 剔刃 vs 整站网站屏蔽器（Cold Turkey / LeechBlock）— Exscind Focus 剔刃",
    description:
      "为什么学习与工作场景下「只切掉推荐流」比「整站拉黑」更有效？客观对比 Exscind Focus 剔刃与 Cold Turkey、Freedom、LeechBlock 的适用边界。",
    updatedAt: "2026-11-29",
    eyebrow: "深度对比 · 2026-11-29",
    h1: "只切推荐算法 vs 整站屏蔽器：哪种更容易长期坚持？",
    answerFirst:
      "整站屏蔽器（Cold Turkey、Freedom、LeechBlock）会在设定时段直接把 B 站、YouTube、知乎封成 403/拦截页，适合完全不需要上网查资料的考前闭关；但当你必须用它们搜教程、看关注更新或查报错时，Exscind Focus 剔刃只隐藏推荐与热榜并保留搜索，避免你因为查资料而解封整个网站。",
    colDimension: "对比维度",
    colExscind: "Exscind Focus 剔刃",
    colAlternative: "整站屏蔽器（Cold Turkey / Freedom / LeechBlock）",
    rows: [
      {
        dimension: "查资料时能否打开网站",
        exscind: "可以，顶栏搜索、站内筛选、订阅与收藏夹随时可用",
        alternative: "默认整个域名被拦截，查一个问题也要先暂停或等锁到期",
      },
      {
        dimension: "拦截粒度和防走神",
        exscind: "隐藏 10 站首页/侧栏/热搜 + v1.8 任务意图过滤（偏离任务才提醒或拦截）",
        alternative: "按域名/URL 规则整页拦截，不区分“在学数据库”还是“在刷八卦”",
      },
      {
        dimension: "解锁摩擦设计",
        exscind: "写 50 字真实理由（禁粘贴/过滤水字）+ 60 秒注视倒计时",
        alternative: "硬锁到期前不可解（Cold Turkey）或支持密码/随机字符解锁",
      },
      {
        dimension: "平台与系统范围",
        exscind: "专注桌面 Chrome / Edge 浏览器扩展，轻量零后台常驻进程",
        alternative: "Cold Turkey / Freedom 支持 OS 级客户端拦截与手机端跨设备封锁",
      },
    ],
    bestForExscind: [
      "日常开发、设计、运营、学习高度依赖 B 站/YouTube/知乎/Reddit/小红书检索。",
      "希望通过「保留功能 + 写字冷静」建立可持续习惯，而不是靠极端硬锁对抗意志力。",
    ],
    bestForAlternative: [
      "冲刺考试或戒断期需要把整个桌面软件与手机 App 一并硬锁（推荐 Cold Turkey / Freedom）。",
      "需要封锁游戏客户端或本地桌面应用，而不仅仅是网页推荐流。",
    ],
    faqs: [
      {
        question: "开启 Exscind Focus 的专注锁之后，会不会一不小心又切去无痕模式刷？",
        answer:
          "我们在引导第 3 步会提示你在浏览器扩展详情中开启「在无痕模式下启用」；同时在专注锁期间访问扩展管理页也会被直接拦截到冷静页，防止随手卸载或暂停。",
      },
      {
        question: "能不能两者一起用？",
        answer:
          "完全可以。许多用户白天工作用 Exscind Focus 保留检索、夜间 23 点后用定时专注锁或系统屏蔽器配合。",
      },
    ],
    related: [
      { href: "/compare/", label: "返回对比总览" },
      { href: "/compare/userscripts/", label: "对比油猴脚本" },
      { href: "/bilibili/", label: "B 站净化详情" },
      { href: "/zhihu/", label: "知乎净化详情" },
    ],
  },
  "en-US:website-blockers": {
    locale: "en-US",
    slug: "/en/compare/website-blockers/",
    compareKey: "website-blockers",
    title: "Exscind Focus vs Website Blockers (Cold Turkey, Freedom, LeechBlock)",
    description:
      "Should you block the entire website or remove the recommendation feed? Compare Exscind Focus against Cold Turkey, Freedom, and LeechBlock for research and study workflows.",
    updatedAt: "2026-11-29",
    eyebrow: "Comparison · Updated 2026-11-29",
    h1: "Exscind Focus vs. Hard Website Blockers (Cold Turkey / Freedom / LeechBlock).",
    answerFirst:
      "Hard website blockers shine when you want zero access to a domain across desktop and mobile. Exscind Focus is built for knowledge workers and students who still need YouTube lectures, Reddit troubleshooting threads, X search, or LinkedIn Jobs—cutting the algorithmic feed at document_start while keeping intentional search intact.",
    colDimension: "Comparison Point",
    colExscind: "Exscind Focus",
    colAlternative: "Hard Website Blockers (Cold Turkey / Freedom)",
    rows: [
      {
        dimension: "Research & Search Access",
        exscind: "Search bars, subscriptions, playlists, and direct post permalinks stay usable",
        alternative: "Entire domain is blocked; searching one error forces you to bypass the block",
      },
      {
        dimension: "Task-Aware Drift Guard",
        exscind: "v1.8 Intent Guard lets you state a goal and catches off-topic detours",
        alternative: "Domain allow/block lists only; cannot tell a tutorial from entertainment",
      },
      {
        dimension: "Friction When Unlocking",
        exscind: "50-char hand-typed reason + 60s active-tab cooldown + 2 monthly passes",
        alternative: "Strict timer lockout (Cold Turkey) or password/random-string bypass",
      },
      {
        dimension: "Cross-OS / Mobile Blocking",
        exscind: "Desktop Chromium extension (Chrome Web Store & Edge Add-ons live)",
        alternative: "System-wide desktop apps & iOS/Android mobile blocking",
      },
    ],
    bestForExscind: [
      "You cannot block YouTube, Reddit, X, or LinkedIn outright because your work or study depends on searching them.",
      "You want an unflashable feed purifier plus reflective friction when you try to pause.",
    ],
    bestForAlternative: [
      "You need mobile iOS/Android app blocking or OS-level desktop app locks.",
      "You want zero access to specific domains even for search during exam prep.",
    ],
    faqs: [
      {
        question: "Can someone bypass Exscind Focus's Focus Lock via chrome://extensions?",
        answer:
          "During an active Focus Lock, Exscind Focus intercepts navigation to extension management pages with the cooldown guard page, and recommends enabling Incognito permission during onboarding.",
      },
      {
        question: "What if I want to block a distraction site completely?",
        answer:
          "Exscind Focus keeps 10 major platforms usable without algorithmic feeds; if you need system-wide nuclear blocking of non-feed websites, pairing with LeechBlock or Cold Turkey works seamlessly.",
      },
    ],
    related: [
      { href: "/en/compare/", label: "All Comparisons" },
      { href: "/en/compare/unhook/", label: "Exscind Focus vs Unhook" },
      { href: "/en/compare/news-feed-eradicator/", label: "Exscind Focus vs News Feed Eradicator" },
      { href: "/en/reddit/", label: "Reddit Calm Mode Guide" },
    ],
  },
  "en-US:unhook": {
    locale: "en-US",
    slug: "/en/compare/unhook/",
    compareKey: "unhook",
    title: "Exscind Focus vs Unhook: Multi-Platform Focus vs YouTube-Only — Exscind Focus",
    description:
      "Looking for an Unhook alternative that covers YouTube plus X, Reddit, Instagram, LinkedIn, and TikTok with zero flicker and a Focus Lock? See the side-by-side comparison.",
    updatedAt: "2026-11-29",
    eyebrow: "Unhook Alternative · Updated 2026-11-29",
    h1: "Exscind Focus vs. Unhook for YouTube and beyond.",
    answerFirst:
      "Unhook is a popular free extension dedicated strictly to hiding YouTube distractions. Exscind Focus covers the same YouTube surfaces (Home, Shorts redirect to /watch, Watch Sidebar, End Screens) at document_start, and extends that unified architecture across 9 more platforms (X, Reddit, Instagram, LinkedIn, TikTok, Bilibili, Zhihu, Xiaohongshu, Douyin) with a built-in Focus Lock and Intent Guard.",
    colDimension: "Feature",
    colExscind: "Exscind Focus",
    colAlternative: "Unhook",
    rows: [
      {
        dimension: "Platforms Supported",
        exscind: "10 platforms (YouTube, X, Reddit, Instagram, LinkedIn, TikTok + 4 CN platforms)",
        alternative: "YouTube only",
      },
      {
        dimension: "YouTube Shorts Handling",
        exscind: "Hides Shorts shelves & nav entry + redirects /shorts/<id> to normal /watch?v=<id>",
        alternative: "Hides Shorts shelves and supports redirecting Shorts to standard player",
      },
      {
        dimension: "Focus Lock & Schedules",
        exscind: "Built-in 25/45/60m Focus Lock, daily schedules & 50-char cooldown unlock",
        alternative: "Simple toggle switches (can be flipped off in 1 click anytime)",
      },
      {
        dimension: "Task / Intent Filtering",
        exscind: "v1.8 Intent Guard + optional BYOK/Ollama semantic scoring",
        alternative: "Not included",
      },
      {
        dimension: "Pricing",
        exscind: "Free forever for any 2 platforms (home feed) · 7-day Pro trial · Pro from $24/yr or $39 buyout",
        alternative: "100% Free",
      },
    ],
    bestForExscind: [
      "Closing YouTube isn't enough because your attention immediately leaks to X, Reddit, Instagram Reels, or TikTok.",
      "You want friction against turning the cleaner off (Focus Lock + daily schedules) rather than a 1-click off switch.",
    ],
    bestForAlternative: [
      "You strictly want YouTube cleaned, never visit other algorithmic feeds, and want a 100% free single-purpose tool.",
    ],
    faqs: [
      {
        question: "Can I use Exscind Focus for free just on YouTube?",
        answer:
          "Yes. After the 7-day no-card Pro trial, the Free plan keeps unlimited home-feed hiding on any 2 platforms you choose (such as YouTube + Reddit) forever.",
      },
      {
        question: "Does Exscind Focus break YouTube video chapters, captions, or Playlists?",
        answer:
          "No. Exscind Focus preserves the player controls, chapters, subtitles, playlists, subscriptions, and YouTube Studio.",
      },
    ],
    related: [
      { href: "/en/youtube/", label: "YouTube Focus Mode Guide" },
      { href: "/en/compare/news-feed-eradicator/", label: "Exscind Focus vs News Feed Eradicator" },
      { href: "/en/compare/", label: "Compare All Tools" },
      { href: "/en/docs/", label: "3-Minute Setup Guide" },
    ],
  },
  "en-US:news-feed-eradicator": {
    locale: "en-US",
    slug: "/en/compare/news-feed-eradicator/",
    compareKey: "news-feed-eradicator",
    title: "Exscind Focus vs News Feed Eradicator — Zero-Flash & Short-Video Guard",
    description:
      "Compare Exscind Focus and News Feed Eradicator across supported sites (TikTok, Instagram Reels, Shorts, Bilibili), document_start flicker prevention, and Focus Lock.",
    updatedAt: "2026-11-29",
    eyebrow: "Feed Remover Comparison · Updated 2026-11-29",
    h1: "Exscind Focus vs. News Feed Eradicator.",
    answerFirst:
      "News Feed Eradicator replaces social feeds with an inspirational quote and supports major Western networks like Facebook, X, Reddit, LinkedIn, and YouTube. Exscind Focus focuses on zero-flash document_start CSS injection across 10 platforms (adding TikTok, Instagram Reels, Bilibili, Zhihu, Xiaohongshu, Douyin), short-video scroll locking, direct search/subscription portals, and a high-friction Focus Lock.",
    colDimension: "Feature",
    colExscind: "Exscind Focus",
    colAlternative: "News Feed Eradicator",
    rows: [
      {
        dimension: "Supported Platforms",
        exscind: "YouTube, X, Reddit, Instagram, LinkedIn, TikTok, Bilibili, Zhihu, Xiaohongshu, Douyin",
        alternative: "Facebook, Instagram, X, Reddit, LinkedIn, YouTube, GitHub, Hacker News",
      },
      {
        dimension: "Short-Video Binge Protection",
        exscind: "Redirects YouTube Shorts; locks wheel/arrow skipping on TikTok, Reels & Douyin",
        alternative: "Replaces feed containers without dedicated wheel-skip locking",
      },
      {
        dimension: "Portal & Search Preservation",
        exscind: "Quiet portal card with 1-click Search focus and Following/Subscriptions chips",
        alternative: "Replaces feed with quote banner",
      },
      {
        dimension: "Anti-Impulse Focus Lock",
        exscind: "Scheduled locks + 50-char typed reflection + 60s active-tab cooldown",
        alternative: "Per-site enable/disable/snooze toggles",
      },
      {
        dimension: "Host Permissions Scope",
        exscind: "Scoped to the 10 supported platforms by default; all-site Intent Guard is opt-in",
        alternative: "Site permissions requested per enabled network",
      },
    ],
    bestForExscind: [
      "You get trapped in YouTube Shorts, TikTok, or Instagram Reels and need scroll-locking + media silencing.",
      "You browse both English and Chinese platforms and want a Focus Lock that resists late-night impulses.",
    ],
    bestForAlternative: [
      "Facebook or Hacker News feed replacement is your primary daily requirement.",
    ],
    faqs: [
      {
        question: "Why does Exscind Focus use document_start CSS instead of only JS DOM replacement?",
        answer:
          "Injecting static declarative CSS before the browser paints prevents the half-second visual flash of trending cards that often triggers a click before a script removes them.",
      },
      {
        question: "Does Exscind Focus keep my browsing data local and private?",
        answer:
          "Yes. All hide rules are compiled into local declarative CSS with zero remote scripts, zero analytics, and zero browsing history or cookie uploads.",
      },
    ],
    related: [
      { href: "/en/x/", label: "X Clean Feed Guide" },
      { href: "/en/linkedin/", label: "LinkedIn Feed Blocker" },
      { href: "/en/instagram/", label: "Instagram Clean Web" },
      { href: "/en/compare/", label: "All Comparisons" },
    ],
  },
  "zh-CN:userscripts": {
    locale: "zh-CN",
    slug: "/compare/userscripts/",
    compareKey: "userscripts",
    title: "Exscind Focus 剔刃 vs 油猴（Tampermonkey）去推荐脚本 — Exscind Focus 剔刃",
    description:
      "对比 Exscind Focus 剔刃与油猴脚本在 B 站、知乎、小红书、抖音去推荐上的区别：首帧无闪烁、十站规则统一维护、抖音锁滚轮留评论与不可随手关的专注锁。",
    updatedAt: "2026-11-29",
    eyebrow: "方案对比 · 2026-11-29",
    h1: "专门的净化扩展 vs 油猴（Tampermonkey）脚本：差在哪里？",
    answerFirst:
      "油猴脚本适合极客针对单个冷门页面做高度定制，但多站脚本往往互相冲突、容易出现首帧闪屏，且在 Tampermonkey 面板点一下就能直接关掉。Exscind Focus 剔刃将 10 站 42 条路由编译为首帧 0ms 静态 CSS，并配齐抖音/TikTok 防误滑、专注锁与防走神提醒。",
    colDimension: "对比维度",
    colExscind: "Exscind Focus 剔刃",
    colAlternative: "油猴 / Violentmonkey 脚本",
    rows: [
      {
        dimension: "首帧闪屏控制",
        exscind: "MV3 document_start 注入静态 purify.css，绘制前生效",
        alternative: "依赖各脚本作者写法，部分在 document-idle 运行导致明显闪烁",
      },
      {
        dimension: "多平台规则维护",
        exscind: "10 站 42 路由统一测试验收，网站改版后通过扩展商店自动更新修复",
        alternative: "B 站、知乎、YouTube、抖音需分别找不同作者脚本，停更后需自己修",
      },
      {
        dimension: "防破戒专注锁",
        exscind: "内置定时锁、写字冷静解锁与锁定期间保护",
        alternative: "脚本管理器开关点一下即停用，几乎没有心理防线",
      },
      {
        dimension: "安全性与权限边界",
        exscind: "规则包纯 JSON 无可执行代码；仅限 10 站权限（全站防走神为可选）",
        alternative: "部分第三方脚本含任意远程 JS 或过宽 @match 权限，需自行审计源码",
      },
    ],
    bestForExscind: [
      "不想花时间找脚本、调冲突或追更新，希望装好就能在 B 站/YouTube/知乎/小红书/抖音开箱即用。",
      "需要「抖音锁滚轮留评论」和「写字才能解的专注锁」，而不只是隐藏几个 CSS 区块。",
    ],
    bestForAlternative: [
      "需要非常小众的特定网站页面重构（例如某论坛自动翻页、特定网站下载增强）。",
      "本身习惯自己写 CSS/JS 维护个人页面规则的开发者。",
    ],
    faqs: [
      {
        question: "Exscind Focus 会像某些油猴脚本那样误伤搜索结果或评论区吗？",
        answer:
          "每条站点规则都有明确的正向保留清单（如 B 站分 P/评论、知乎正文目录、抖音评论区独立滚动），避免为藏推荐而破坏正常操作。",
      },
      {
        question: "Free 版支持哪几个站？",
        answer:
          "新装送 7 天全功能 Pro 试用；到期后 Free 版可在 10 个支持站点中任选 2 站永久免费隐藏首页推荐。",
      },
    ],
    related: [
      { href: "/compare/", label: "返回对比总览" },
      { href: "/bilibili/", label: "B 站去推荐方案" },
      { href: "/douyin/", label: "抖音网页版防滑切" },
      { href: "/docs/", label: "查看规则架构文档" },
    ],
  },
};
