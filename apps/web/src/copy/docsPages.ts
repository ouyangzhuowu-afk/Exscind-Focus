import type { CopyLocale } from "@aegis/core";
import type { DocsKind } from "../lib/routes";
import type { SeoRelatedLink } from "./enSeoPages";

export interface DocsSectionBlock {
  readonly id: string;
  readonly heading: string;
  readonly body: readonly string[];
  readonly bullets?: readonly string[];
}

export interface DocsPageCopy {
  readonly locale: CopyLocale;
  readonly docsKind: DocsKind;
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly updatedAt: string;
  readonly eyebrow: string;
  readonly h1: string;
  readonly lead: string;
  readonly sections: readonly DocsSectionBlock[];
  readonly related: readonly SeoRelatedLink[];
}

export const DOCS_PAGES: Record<string, DocsPageCopy> = {
  "zh-CN:docs": {
    locale: "zh-CN",
    docsKind: "docs",
    slug: "/docs/",
    title: "Exscind Focus 剔刃使用手册：3 分钟上手、10 站规则与 v1.8 意图过滤",
    description:
      "Exscind Focus 剔刃完整指南：Chrome / Edge 安装步骤、10 大平台 42 条路由净化逻辑、抖音/TikTok 锁滚轮机制、写字冷静专注锁，以及 v1.8 防走神意图过滤与本机 Ollama 配置。",
    updatedAt: "2026-12-02",
    eyebrow: "官方文档中心 · v1.9.0",
    h1: "Exscind Focus 剔刃使用手册与本地意图过滤指南",
    lead:
      "不封死网站，只关掉算法推荐：Exscind Focus 通过 Manifest V3 在 document_start 阶段隐藏 10 大平台 42 条路由中的推荐流与热榜，所有专注统计与意图配置只留在你自己的浏览器里。",
    sections: [
      {
        id: "install",
        heading: "1. 浏览器安装与试用说明",
        body: [
          "推荐优先在 Chrome 官方商店（Chrome Web Store）一键安装并自动接收规则更新；Microsoft Edge 官方商店也已同步上架，双端功能完全一致。官网不提供手动压缩包下载，请统一从官方商店安装。",
          "新安装即附带 7 天免绑卡全功能 Pro 体验；第 8 天自动切换回 Free 基础版，永不扣费，并可任选 1 站永久免费隐藏首页推荐。",
        ],
      },
      {
        id: "platforms",
        heading: "2. 十站净化与短视频防滑切架构",
        body: [
          "覆盖 B 站、YouTube、知乎、X（Twitter）、小红书、抖音、Reddit、Instagram Web、LinkedIn 与 TikTok Web 共 10 大平台。每套站点规则仅包含声明式 CSS 选择器与路由正则，无任何远程脚本。",
        ],
        bullets: [
          "首帧 0ms 无闪烁：静态生成的 purify.css 在页面绘制前生效。",
          "YouTube Shorts：直接访问或站内点开 /shorts/<id> 时自动转到普通 /watch?v=<id> 播放器。",
          "抖音 / TikTok / IG Reels：藏起精选大厅并静音后台漏音；在视频/关注/朋友/直播间锁定滚轮与方向键切集，同时保留评论区独立滚动。",
          "临时放行 15 分钟：需要逛一眼原首页时可在扩展弹窗底部点击「暂停本页 15 分钟」，到点自动恢复。",
        ],
      },
      {
        id: "focus-lock",
        heading: "3. 高摩擦专注锁与每日定时",
        body: [
          "在工具栏弹窗支持随时开启 25 / 45 / 60 分钟专注锁，Pro 用户可在设置「每日定时」配置工作日或深夜自动锁定区间。",
          "若锁期内确实有急事需要提前解锁，冷静页要求亲手输入 50 字（禁止粘贴并自动过滤重复水字）并等待 60 秒倒计时——计时器只在当前冷静页激活可见时走动；每月另赠 2 张紧急通行证用于突发直放 10 分钟。",
        ],
      },
      {
        id: "intent-guard",
        heading: "4. v1.8 防走神意图过滤与本机 Ollama 配置",
        body: [
          "打开扩展弹窗输入本次上网任务（如「数据库索引与事务调优」），可展开填入排除词（如「培训广告、娱乐八卦」）与切换温和提醒 / 强拦截模式（开启专注锁时自动联动强拦截，偏离无关页会整页跳转至冷静拦截页）。",
          "内置本地同义词词库零延迟运行；若希望理解更宽泛的专业术语，可在设置中连接本机 Ollama（默认端口 http://localhost:11434/v1/chat/completions）或你自己的兼容 API Key（BYOK）。开启意图会话时仅做 1 次关键词扩展，不会上传 Cookie、密码或完整网页正文。",
        ],
      },
      {
        id: "privacy",
        heading: "5. 隐私验证与授权设备管理",
        body: [
          "1 枚 Pro 激活码最多可同时绑定 3 台桌面浏览器，每 30 天支持在设置或官网页脚自助解绑 3 次；海外通过 Creem 收款与 7 天退款，国内支持支付宝直接下单自动发码。",
        ],
      },
    ],
    related: [
      { href: "/changelog/", label: "查看版本更新日志" },
      { href: "/compare/", label: "查看方案选型对比" },
      { href: "/bilibili/", label: "B 站净化说明" },
      { href: "/douyin/", label: "抖音防滑切说明" },
    ],
  },
  "en-US:docs": {
    locale: "en-US",
    docsKind: "docs",
    slug: "/en/docs/",
    title: "Exscind Focus Docs: Setup, 10-Site Rule Architecture & Intent Guard",
    description:
      "Official Exscind Focus documentation: Chrome & Edge install guide, 10-platform declarative CSS rules, Shorts & TikTok binge guards, Focus Lock cooldowns, and v1.8 Intent Guard with local Ollama.",
    updatedAt: "2026-12-02",
    eyebrow: "Official Documentation · v1.9.0",
    h1: "Exscind Focus Guide: Setup, Rules & Intent Guard",
    lead:
      "Keep the sites, cut the algorithm. Exscind Focus injects declarative CSS at document_start across 10 platforms (42 route patterns) and keeps your focus stats, typed reflections, and settings 100% inside your desktop browser.",
    sections: [
      {
        id: "install",
        heading: "1. Installation & Free Trial",
        body: [
          "Google Chrome via the official Chrome Web Store is our recommended install with one-click setup and automatic rule updates. Microsoft Edge Add-ons is also live with identical features. We do not ship manual zip packages outside official stores.",
          "Every new install starts with a 7-day no-card Pro trial across all 10 platforms, then transitions cleanly to the Free plan (any 1 site's home feed cleaned forever).",
        ],
      },
      {
        id: "architecture",
        heading: "2. 10-Platform Zero-Flash Rules & Short-Video Binge Guards",
        body: [
          "Rules cover YouTube, X (Twitter), Reddit, Instagram Web, LinkedIn, TikTok Web, Bilibili, Zhihu, Xiaohongshu, and Douyin. Rule files contain declarative selectors and route regexes only—zero eval, zero remote code.",
        ],
        bullets: [
          "document_start purification: Static purify.css hides feed containers before first paint.",
          "YouTube Shorts redirect: /shorts/<id> links automatically open on the standard /watch?v=<id> player.",
          "TikTok, Instagram Reels & Douyin: Hides discovery halls, mutes background audio, and locks wheel/Up-Down arrow switching while leaving comments independently scrollable.",
          "15-Minute Page Pause: Temporarily unhide the current page from the bottom of the toolbar popup whenever you intentionally want to browse.",
        ],
      },
      {
        id: "focus-lock",
        heading: "3. High-Friction Focus Lock & Daily Schedules",
        body: [
          "Start a 25, 45, or 60-minute Focus Lock from the toolbar popup, or configure automated workday/nighttime schedules in Pro Settings.",
          "Breaking a lock early routes to the cooldown guard page, requiring 50 hand-typed characters (with paste blocked and repetitive characters discounted) plus a 60-second timer that only ticks while the tab stays active. Pro also grants 2 emergency 10-minute passes per month.",
        ],
      },
      {
        id: "intent-guard",
        heading: "4. v1.8 Intent Guard & Local Ollama / BYOK",
        body: [
          "Type a session goal in the popup (e.g., 'PostgreSQL query tuning') and optional exclusions ('no recruitment spam'). Choose Gentle banners or Strict mode (which couples with Focus Lock to redirect off-topic tabs to the guard page).",
          "A zero-latency local L1 classifier runs offline by default. Optionally connect a local Ollama instance (http://localhost:11434/v1/chat/completions) or your own API key (BYOK) in Settings to perform a single structured keyword expansion when starting a session—never uploading cookies, passwords, or full browsing history.",
        ],
      },
      {
        id: "licensing",
        heading: "5. Licensing, 3-Device Scope & Refunds",
        body: [
          "Global Pro subscriptions and the one-time V1.x Pass are processed by Creem with a 7-day full refund policy. One key activates up to 3 desktop browsers and supports 3 self-service device unbinds every 30 days.",
        ],
      },
    ],
    related: [
      { href: "/en/changelog/", label: "Read Release Changelog" },
      { href: "/en/compare/", label: "Compare Tools" },
      { href: "/en/youtube/", label: "YouTube Focus Guide" },
      { href: "/en/tiktok/", label: "TikTok Web Guard" },
    ],
  },
  "zh-CN:changelog": {
    locale: "zh-CN",
    docsKind: "changelog",
    slug: "/changelog/",
    title: "Exscind Focus 剔刃更新日志（v1.0 – v1.9.0）",
    description:
      "查看 Exscind Focus 剔刃各版本核心更新：v1.9.0 纸墨视觉统一与精修 Logo、10 站扩展、抖音与 TikTok 防滑切、Creem 与支付宝双渠道收款。",
    updatedAt: "2026-12-05",
    eyebrow: "版本演进 · Changelog",
    h1: "Exscind Focus 剔刃版本更新记录",
    lead: "聚焦每一次真实影响使用体验的能力升级、平台适配与隐私防线加固。",
    sections: [
      {
        id: "v1.9.0",
        heading: "v1.9.0 — 纸墨视觉体系全面统一与精修纯墨锐刃 Logo",
        body: [
          "插件弹窗、设置中心、专注锁冷静页与首次引导全部升级为与 exscind.app 一致的纸墨视觉（浅色纸白、深色温润墨黑、克制青色状态标识），并全线换上更高锐度的纯墨锐刃精修 Logo 与 16/32/48/128 商店图标。",
        ],
      },
      {
        id: "v1.8.5",
        heading: "v1.8.5 — 免费版到期保留规则调整为任选 1 站永久免费",
        body: [
          "新装仍保留 7 天免绑卡全功能 Pro 试用；第 8 天到期后 Free 基础版调整为任选 1 个核心平台永久免费隐藏首页推荐（可在弹窗随时切换），原有设置与专注记录 100% 保留。",
        ],
      },
      {
        id: "v1.8.4",
        heading: "v1.8.4 — 50 字专注锁统一与冷静期状态同步、转化留存闭环",
        body: [
          "将提前解锁专注锁的说明统一精简为 50 字，并修复 60 秒冷静倒计时结束后偶发的确认解锁状态不同步问题；新增第 6–7 天试用温和预告、场景触发升级提示、里程碑五星好评引导及双语卸载原因问卷。",
        ],
      },
      {
        id: "v1.8.3",
        heading: "v1.8.3 — 60 秒首次专注引导、纯英 Chrome 商店包与 Creem / 支付宝双渠道上线",
        body: [
          "重构 3 步首次引导（支持一步开启首次专注锁）、上线 Chrome / Edge 商店新视觉封面与官网交互对比演示，并正式开通海外 Creem 美元结算与国内支付宝接入。",
        ],
      },
      {
        id: "v1.8.2",
        heading: "v1.8.2 — 弹窗权益状态徽标与设置页深浅色同步",
        body: [
          "在工具栏弹窗顶栏直接展示当前方案状态（试用/Free/Pro），并同步 Options 设置页的浅色/深色主题切换体验。",
        ],
      },
      {
        id: "v1.8a",
        heading: "v1.8a — 结构化意图画像扩展与专注锁联动强拦截",
        body: [
          "开启防走神任务时支持输入排除词，接入 BYOK / 本机 Ollama 时仅做 1 次意图词袋扩展降低误杀；支持将偏离页与专注锁联动强拦截至冷静页。",
        ],
      },
      {
        id: "v1.7.0",
        heading: "v1.7.0 — 扩至 10 大平台（新增 Reddit / Instagram / LinkedIn / TikTok）",
        body: [
          "将原有 6 站扩展至中英文 10 站（42 条路由规则），将媒体静音与防滚轮切集泛化至 TikTok Web 与 Instagram Reels，同步上线首批英文 SEO 专题页与静态结构化数据。",
        ],
      },
      {
        id: "v1.6.3",
        heading: "v1.6.x — 全球 Creem 正式售卖、7 天试用口径透明化与文档平实化",
        body: [
          "上线 Creem 美元结算与 /redeem 订单找回流程；明确 Free 任选 2 站与 7 天免绑卡 Pro 试用边界；Microsoft Edge Add-ons 正式过审上架。",
        ],
      },
      {
        id: "v1.4.0",
        heading: "v1.4.0 — 抖音网页版深度净化与防滚轮/方向键误滑切集",
        body: [
          "隐藏精选/短剧/小游戏娱乐入口并静音后台漏音，锁定主播放器滚轮和上下键切集，同时完整放行评论区与直播弹幕独立滚动。",
        ],
      },
    ],
    related: [
      { href: "/docs/", label: "阅读完整使用手册" },
      { href: "/compare/", label: "查看方案对比" },
      { href: "/", label: "返回首页" },
    ],
  },
  "en-US:changelog": {
    locale: "en-US",
    docsKind: "changelog",
    slug: "/en/changelog/",
    title: "Exscind Focus Changelog & Release Milestones (v1.0 – v1.9.0)",
    description:
      "Release history for Exscind Focus: v1.9.0 Paper & Ink UI alignment with refined Blade icon, 10-site expansion, TikTok and Reels binge guards, and 50-char Focus Lock.",
    updatedAt: "2026-12-05",
    eyebrow: "Release History · Changelog",
    h1: "Exscind Focus Release Changelog",
    lead: "Key engineering milestones, newly supported platforms, and focus-guard improvements.",
    sections: [
      {
        id: "v1.9.0",
        heading: "v1.9.0 — Unified Paper & Ink UI & Refined Pure-Ink Blade Icon",
        body: [
          "Aligned the extension popup, options center, Focus Lock cooldown sheet, and onboarding flow with the new Paper & Ink design system on exscind.app, paired with a sharper refined Pure-Ink Blade icon across 16/32/48/128px store and toolbar assets.",
        ],
      },
      {
        id: "v1.8.5",
        heading: "v1.8.5 — Post-Trial Free Tier Updated to 1 Forever-Free Site",
        body: [
          "New installs continue to receive a 7-day no-card full Pro trial; starting on day 8, the Free tier now includes unlimited home-feed cleanup on any 1 chosen platform (swappable anytime in the popup) while preserving all settings and focus history.",
        ],
      },
      {
        id: "v1.8.4",
        heading: "v1.8.4 — Unified 50-Char Focus Lock & Conversion Loop",
        body: [
          "Unified Focus Lock early-unlock reflections to 50 characters and synchronized backend/UI 60-second cooldown confirmation states; added Day 6–7 trial reminders, contextual upgrade prompts, milestone review nudges, and the bilingual uninstall survey.",
        ],
      },
      {
        id: "v1.8.3",
        heading: "v1.8.3 — 60s Onboarding Lock, EN Chrome Web Store Bundle & Dual Checkout",
        body: [
          "Added 60-second first-lock onboarding with platform cards, shipped the English-only Chrome Web Store bundle and updated store artwork, and wired Creem USD + ZPAY Alipay checkout.",
        ],
      },
      {
        id: "v1.8.2",
        heading: "v1.8.2 — Plan Status Badge & Synced Light/Dark Theme",
        body: [
          "Added live plan badge visibility in the toolbar popup top bar and synchronized light/dark theme switching across extension options pages.",
        ],
      },
      {
        id: "v1.8a",
        heading: "v1.8a — Structured Intent Profile & Focus-Lock Strict Drift Guard",
        body: [
          "Introduced optional exclusion terms, one-shot structured keyword expansion via BYOK or local Ollama when starting an intent session, and strict focus-lock drift redirection to the local guard page.",
        ],
      },
      {
        id: "v1.7.0",
        heading: "v1.7.0 — 10-Platform Expansion (Reddit, Instagram, LinkedIn, TikTok)",
        body: [
          "Expanded declarative rules from 6 to 10 platforms (42 routes) while keeping bootstrap.js well under 8192 bytes, extended media silence and wheel-switch locking to TikTok Web and Instagram Reels, and launched platform landing guides.",
        ],
      },
      {
        id: "v1.6.3",
        heading: "v1.6.x — Edge Add-ons Launch, Creem Global Checkout & Plain-Language Docs",
        body: [
          "Published on Microsoft Edge Add-ons, enabled global USD checkout and order lookup via Creem, and clarified Free (2-site forever) vs 7-day no-card Pro trial terms.",
        ],
      },
      {
        id: "v1.4.0",
        heading: "v1.4.0 — Short-Video Scroll-Switch Lock & Media Silence",
        body: [
          "Added wheel/arrow-key binge locking on video and live rooms with independent scrollable comment containers preserved.",
        ],
      },
    ],
    related: [
      { href: "/en/docs/", label: "Read Full Docs" },
      { href: "/en/compare/", label: "Compare Tools" },
      { href: "/en/", label: "Back to Home" },
    ],
  },
};
