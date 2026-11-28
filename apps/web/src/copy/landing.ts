import type { CopyLocale, LicenseRegion, LicenseUnbindErrorCode } from "@aegis/core";

export interface FeedCardCopy {
  readonly title: string;
  readonly meta: string;
  readonly badge: string;
}

export interface SandboxItemCopy {
  readonly title: string;
  readonly author: string;
  readonly meta: string;
  readonly tag: string;
}

export interface SandboxNavItemCopy {
  readonly id: string;
  readonly label: string;
  readonly count: string;
  readonly items: readonly [SandboxItemCopy, SandboxItemCopy, SandboxItemCopy];
}

export interface SandboxCreatorCopy {
  readonly handle: string;
  readonly name: string;
  readonly note: string;
}

export interface SiteCopy {
  readonly tab: string;
  readonly search: string;
  readonly subsTitle: string;
  readonly navItems: readonly [
    SandboxNavItemCopy,
    SandboxNavItemCopy,
    SandboxNavItemCopy,
    SandboxNavItemCopy,
  ];
  readonly creatorsTitle: string;
  readonly creators: readonly [SandboxCreatorCopy, SandboxCreatorCopy, SandboxCreatorCopy];
  readonly mutedEntries?: readonly string[];
  readonly bookmarks: string;
  readonly cards: readonly [
    FeedCardCopy,
    FeedCardCopy,
    FeedCardCopy,
    FeedCardCopy,
    FeedCardCopy,
    FeedCardCopy,
  ];
  readonly trendingTitle: string;
  readonly trending: readonly [string, string, string, string, string];
  readonly notices: string;
  readonly shieldSummary: string;
}

export interface LandingCopy {
  readonly beta: {
    readonly label: string;
  };
  readonly nav: {
    readonly sandbox: string;
    readonly architecture: string;
    readonly method: string;
    readonly guide: string;
    readonly privacy: string;
    readonly pricing: string;
    readonly install: string;
    readonly langGroup: string;
    readonly menuOpen: string;
    readonly menuClose: string;
    readonly feedback: string;
  };
  readonly hero: {
    readonly title: string;
    readonly subtitle: string;
    readonly install: string;
    readonly focus: string;
    readonly statusSites: string;
    readonly edgeLiveBadge: string;
  };
  readonly sandbox: {
    readonly label: string;
    readonly sitesLabel: string;
    readonly exposed: string;
    readonly active: string;
    readonly toggle: string;
    readonly calm: string;
    readonly sanctuaryBadge: string;
    readonly dragLabel: string;
    readonly dragHint: string;
    readonly searchShortcut: string;
    readonly searchFeedback: (query: string) => string;
    readonly quickJumpFeedback: (target: string) => string;
    readonly homeNav: string;
    readonly backToHome: string;
    readonly chronologicalBadge: string;
    readonly douyinScrollLocked: string;
    readonly searchResultsTitle: (query: string) => string;
    readonly standbyLabel: string;
    readonly activeLabel: string;
    readonly hiddenEntriesLabel: string;
    readonly trapsOff: string;
    readonly trapsOn: string;
    readonly bilibili: SiteCopy;
    readonly youtube: SiteCopy;
    readonly zhihu: SiteCopy;
    readonly x: SiteCopy;
    readonly xiaohongshu: SiteCopy;
    readonly douyin: SiteCopy;
  };
  readonly focus: {
    readonly eyebrow: string;
    readonly title: string;
    readonly body: string;
    readonly points: readonly [string, string, string];
    readonly sheetTitle: string;
    readonly sheetNote: string;
    readonly filtered: string;
    readonly preview: string;
    readonly previewDone: string;
    readonly restart: string;
  };
  readonly privacy: {
    readonly eyebrow: string;
    readonly title: string;
    readonly flickerTitle: string;
    readonly flickerBody: string;
    readonly localTitle: string;
    readonly localBody: string;
    readonly allowed: string;
    readonly forbidden: string;
    readonly allowedRows: readonly string[];
    readonly forbiddenRows: readonly string[];
    readonly rulesTitle: string;
    readonly rulesBody: string;
  };
  readonly pricing: {
    readonly eyebrow: string;
    readonly title: string;
    readonly betaLead: string;
    readonly regionLabel: string;
    readonly cn: string;
    readonly global: string;
    readonly calcLabel: string;
    readonly calcResult: (hours: number, days: string) => string;
    readonly calcAnchor: (perDay: string) => string;
    readonly forever: string;
    readonly freeName: string;
    readonly freeCta: string;
    readonly freeFeatures: readonly string[];
    readonly subName: string;
    readonly billingAnnual: string;
    readonly billingQuarterly: string;
    readonly annualName: string;
    readonly annualNote: string;
    readonly quarterlyNote: string;
    readonly annualCta: string;
    readonly quarterlyCta: string;
    readonly proName: string;
    readonly proBadge: string;
    readonly early: string;
    readonly regular: string;
    readonly devices: string;
    readonly proAnchor: string;
    readonly buyoutNote: string;
    readonly proCta: string;
    readonly proFeatures: readonly string[];
  };
  readonly footer: {
    readonly guide: string;
    readonly privacy: string;
    readonly terms: string;
    readonly unbind: string;
    readonly redeem: string;
    readonly github: string;
    readonly contact: string;
    readonly disclaimer: string;
  };
  readonly terms: {
    readonly title: string;
    readonly close: string;
    readonly backdrop: string;
    readonly updated: string;
    readonly sections: readonly { readonly heading: string; readonly body: string }[];
    readonly supportLabel: string;
    readonly supportFallback: string;
  };
  readonly installGuide: {
    readonly title: string;
    readonly lead: string;
    readonly edgeStoreBadge: string;
    readonly edgeStoreTitle: string;
    readonly edgeStoreBody: string;
    readonly edgeStoreCta: string;
    readonly manualSectionLabel: string;
    readonly close: string;
    readonly backdrop: string;
    readonly steps: readonly [
      { readonly index: string; readonly title: string; readonly body: string },
      { readonly index: string; readonly title: string; readonly body: string },
      { readonly index: string; readonly title: string; readonly body: string },
    ];
    readonly copyChrome: string;
    readonly copyEdge: string;
    readonly copied: string;
    readonly copyFailed: string;
    readonly download: string;
    readonly downloadHint: string;
    readonly backup: string;
    readonly shaLabel: string;
    readonly copySha: string;
    readonly unavailable: string;
    readonly pricingBetaNotice: string;
    readonly mobileTitle: string;
    readonly mobileBody: string;
    readonly copySiteUrl: string;
    readonly copiedSiteUrl: string;
    readonly currentBrowser: string;
  };
  readonly unbind: {
    readonly title: string;
    readonly policy: string;
    readonly licenseKey: string;
    readonly region: string;
    readonly deviceId: string;
    readonly cn: string;
    readonly global: string;
    readonly submit: string;
    readonly close: string;
    readonly backdrop: string;
    readonly offlineNote: string;
    readonly offlineResult: string;
    readonly incomplete: string;
    readonly ok: (remaining: number) => string;
    readonly unavailable: string;
    readonly rejected: Record<LicenseUnbindErrorCode, string>;
  };
  readonly redeem: {
    readonly title: string;
    readonly mbdTab: string;
    readonly creemTab: string;
    readonly lead: string;
    readonly creemLead: string;
    readonly orderIdLabel: string;
    readonly orderIdPlaceholder: string;
    readonly checkoutIdLabel: string;
    readonly checkoutIdPlaceholder: string;
    readonly submit: string;
    readonly creemSubmit: string;
    readonly submitting: string;
    readonly close: string;
    readonly backdrop: string;
    readonly offlineNote: string;
    readonly offlineResult: string;
    readonly invalidOrderId: string;
    readonly invalidCheckoutId: string;
    readonly unavailable: string;
    readonly successHeading: string;
    readonly idempotentHeading: string;
    readonly copyKey: string;
    readonly copied: string;
    readonly copyFailed: string;
    readonly activateSteps: readonly [string, string, string];
    readonly creemActivateSteps: readonly [string, string, string];
    readonly rejected: Record<
      | "PAYLOAD_REJECTED"
      | "BILLING_NOT_ACTIVE"
      | "REDEEM_NOT_CONFIGURED"
      | "UPSTREAM_UNAVAILABLE"
      | "ORDER_NOT_FOUND"
      | "ORDER_NOT_PAID"
      | "ORDER_MISMATCH"
      | "OUT_OF_STOCK"
      | "LICENSE_REVOKED",
      string
    >;
  };
}

const zhCN = {
  beta: {
    label: "V1.5 · 全部本地能力免费使用",
  },
  nav: {
    sandbox: "交互沙盒",
    architecture: "核心架构",
    method: "工作原理",
    guide: "使用指南",
    privacy: "零上传隐私",
    pricing: "透明定价",
    install: "免费安装",
    langGroup: "语言",
    menuOpen: "打开导航菜单",
    menuClose: "关闭导航菜单",
    feedback: "体验反馈",
  },
  hero: {
    title: "把互联网从多巴胺老虎机，还原成纯粹的检索工具。",
    subtitle:
      "剔刃（Exscind）不封死网站，只做外科手术式去算法化。六站零闪烁净化、阶梯高摩擦专注锁、100% 本地优先。",
    install: "一键免费安装（Chrome / Edge）",
    focus: "体验深夜高摩擦专注锁",
    statusSites: "六大平台就绪",
    edgeLiveBadge: "Edge 商店已上架",
  },
  sandbox: {
    label: "交互沙盒",
    sitesLabel: "示例站点",
    exposed: "算法噪声暴露中",
    active: "剔刃净化已激活",
    toggle: "[ 开启剔刃 · Exscind ]",
    calm: "搜索框与你的订阅都在，其余噪声已移出视野。",
    sanctuaryBadge: "EXSCIND 静默入口",
    dragLabel: "拖拽对比净化前后",
    dragHint: "↔ 拖拽对比",
    searchShortcut: "聚焦搜索框",
    searchFeedback: (query) => `已直达「${query}」搜索结果 · 零推荐流干扰`,
    quickJumpFeedback: (target) => `已直达「${target}」· 跳过首页推荐流`,
    homeNav: "首页对比",
    backToHome: "返回静默首页",
    chronologicalBadge: "纯按时间排序 · 零算法插入",
    douyinScrollLocked: "关注/朋友页已锁定滚轮与方向键翻页 · 评论区可独立滚动",
    searchResultsTitle: (query) => `站内搜索「${query}」直达结果`,
    standbyLabel: "未开启",
    activeLabel: "净化生效中 · 0.00ms",
    hiddenEntriesLabel: "已屏蔽娱乐入口",
    trapsOff: "检测到 14 处算法诱饵（推荐流 · 热搜 · 自动连播）",
    trapsOn: "已剔除 14 处算法诱饵 · 首帧 0ms 零闪烁 · 0 字节数据上传",
    bilibili: {
      tab: "B站",
      search: "搜索视频、番剧或 UP 主",
      subsTitle: "保留的个人入口",
      navItems: [
        {
          id: "feed",
          label: "已关注动态",
          count: "6 新更",
          items: [
            { title: "Rust 异步运行时源码精读：从 Waker 到调度器", author: "底层研究社", meta: "18 分钟前 · 42:10", tag: "已关注 UP" },
            { title: "独立开发第 90 天：浏览器插件性能优化实录", author: "林深工程笔记", meta: "1 小时前 · 19:24", tag: "系列更新" },
            { title: "CSS Containment 与首帧零重排实践指南", author: "前端架构周刊", meta: "3 小时前 · 27:05", tag: "技术长视频" },
          ],
        },
        {
          id: "fav",
          label: "收藏夹",
          count: "148",
          items: [
            { title: "系统设计面试高频 12 讲（完整梳理版）", author: "架构图谱", meta: "学习清单 · 01:12:40", tag: "稍后精看" },
            { title: "SQLite 索引 B+ 树底层存储结构动画解析", author: "数据库实验室", meta: "核心基础 · 24:18", tag: "已收藏" },
            { title: "Figma 网格与排版比例实战拆解", author: "视觉系统课", meta: "设计系统 · 16:45", tag: "已收藏" },
          ],
        },
        {
          id: "later",
          label: "稍后再看",
          count: "5",
          items: [
            { title: "Chrome MV3 Service Worker 生命周期避坑全解", author: "Web 扩展手记", meta: "待看 · 21:08", tag: "开发资料" },
            { title: "手写线性代数：特征值分解直觉可视化", author: "数理视界", meta: "待看 · 31:50", tag: "公开课" },
            { title: "安静桌面与高效阅读工作流配置", author: "极简工具志", meta: "待看 · 11:32", tag: "工具" },
          ],
        },
        {
          id: "history",
          label: "历史记录",
          count: "最近",
          items: [
            { title: "TypeScript 5.8 类型收窄边界案例梳理", author: "类型体操馆", meta: "看到 78% · 昨天", tag: "续播" },
            { title: "现代排版中的衬线与等宽字体混排规范", author: "Typography Lab", meta: "已看完 · 2 天前", tag: "历史" },
            { title: "Cloudflare Workers 边缘缓存实战策略", author: "云原生工坊", meta: "已看完 · 3 天前", tag: "历史" },
          ],
        },
      ],
      creatorsTitle: "常看关注的 UP 主",
      creators: [
        { handle: "底", name: "底层研究社", note: "刚发布新视频" },
        { handle: "林", name: "林深工程笔记", note: "1 小时前更新" },
        { handle: "前", name: "前端架构周刊", note: "本周更新 2 条" },
      ],
      bookmarks: "收藏",
      cards: [
        { title: "熬夜必看高燃混剪！10 分钟根本停不下来", meta: "128.4 万播放", badge: "热门" },
        { title: "下一条精彩推荐已为你排好，即将自动连播", meta: "自动连播", badge: "连播" },
        { title: "全站正在热议的 24 小时焦点事件解析", meta: "全站热榜", badge: "热榜 TOP1" },
        { title: "根据你昨晚看过的同类视频猜你喜欢", meta: "算法推荐", badge: "猜你喜欢" },
        { title: "点击率暴涨！你可能还想刷这 20 个视频", meta: "信息流瀑布", badge: "为你推荐" },
        { title: "播完当前视频后自动切到下一集精彩内容", meta: "连播开关", badge: "自动连播" },
      ],
      trendingTitle: "热搜",
      trending: ["全站热榜第 1", "正在开播分区", "猜你想搜词条", "热门挑战合集", "相关热议话题"],
      notices: "通知 12",
      shieldSummary: "已屏蔽：首页推荐流 · 轮播广告 · 右侧热搜 · 自动连播 ｜ 保留：搜索与关注",
    },
    youtube: {
      tab: "YouTube",
      search: "搜索视频或频道",
      subsTitle: "保留的订阅与库",
      navItems: [
        {
          id: "subs",
          label: "订阅内容",
          count: "4 更新",
          items: [
            { title: "Building Zero-Latency Browser Extensions in 2026", author: "Systems Craft", meta: "25m ago · 28:14", tag: "订阅更新" },
            { title: "PostgreSQL MVCC Internals Explained Visually", author: "Database Internals", meta: "2h ago · 36:40", tag: "订阅更新" },
            { title: "Minimalist Monochrome UI Systems Breakdown", author: "Design Engineering", meta: "5h ago · 19:02", tag: "订阅更新" },
          ],
        },
        {
          id: "history",
          label: "观看历史",
          count: "最近",
          items: [
            { title: "Lecture 08: Distributed Consensus & Raft", author: "MIT OpenCourseWare", meta: "Watched 65% · 54:12", tag: "继续观看" },
            { title: "How V8 Optimizes Hidden Classes", author: "JS Engine Deep Dive", meta: "Completed · Yesterday", tag: "已看完" },
            { title: "Clean Typography in Dark Interfaces", author: "Type Foundry", meta: "Completed · 2d ago", tag: "已看完" },
          ],
        },
        {
          id: "later",
          label: "稍后观看",
          count: "7",
          items: [
            { title: "Profiling React 19 Concurrent Renders", author: "Frontend Masters", meta: "Saved · 32:15", tag: "待看" },
            { title: "Linux eBPF Packet Tracing Walkthrough", author: "Kernel Notes", meta: "Saved · 41:08", tag: "待看" },
            { title: "Building Accessible Keyboard Comboboxes", author: "A11y Weekly", meta: "Saved · 16:55", tag: "待看" },
          ],
        },
        {
          id: "playlists",
          label: "播放列表",
          count: "3 个",
          items: [
            { title: "系统架构公开课精编（共 12 集）", author: "个人整理列表", meta: "已完成 7 / 12", tag: "学习合集" },
            { title: "Rust & WebAssembly 实战（共 8 集）", author: "个人整理列表", meta: "已完成 3 / 8", tag: "专题列表" },
            { title: "英文听力精听材料（共 15 集）", author: "个人整理列表", meta: "已完成 9 / 15", tag: "精听库" },
          ],
        },
      ],
      creatorsTitle: "已订阅频道",
      creators: [
        { handle: "SC", name: "Systems Craft", note: "25 分钟前更新" },
        { handle: "DI", name: "Database Internals", note: "2 小时前更新" },
        { handle: "MIT", name: "MIT OpenCourseWare", note: "新课程讲座" },
      ],
      bookmarks: "稍后观看",
      cards: [
        { title: "为什么所有高效人士都在悄悄换这套工具？（必看合集）", meta: "210 万次观看", badge: "爆" },
        { title: "下一条推荐视频已预加载完成，将在 3 秒后自动播放", meta: "自动连播", badge: "连播" },
        { title: "今日全球趋势第 1 名：48 小时极速挑战实录", meta: "趋势榜", badge: "热榜 TOP1" },
        { title: "因为你昨晚观看过同类评测，再看这几条吧", meta: "推荐算法", badge: "猜你喜欢" },
        { title: "60 秒刷不停：为你挑选的热门 Shorts 合集", meta: "Shorts 货架", badge: "短视频" },
        { title: "片尾弹窗即将跳转到相似创作者的下一条视频", meta: "片尾连播", badge: "自动连播" },
      ],
      trendingTitle: "热搜",
      trending: ["趋势视频榜", "Shorts 竖屏货架", "首页个性化推荐", "观众同时也在看", "热门话题标签"],
      notices: "通知 9",
      shieldSummary: "已屏蔽：首页视频墙 · Shorts · 播放页右侧推荐 · 结尾连播 ｜ 保留：搜索与订阅",
    },
    x: {
      tab: "X",
      search: "搜索帖子",
      subsTitle: "保留的关注导航",
      navItems: [
        {
          id: "following",
          label: "正在关注",
          count: "实时",
          items: [
            { title: "刚发布了 v1.4 DOM 零闪烁规则基准测试：首帧注入耗时低于 0.4ms，彻底消除页面抖动。", author: "@kyle_systems", meta: "12 分钟前", tag: "关注时间线" },
            { title: "长期阅读技术一手论文与文档后最大的感受：信息密度永远比刷新频率更重要。", author: "@lin_arch", meta: "48 分钟前", tag: "关注作者" },
            { title: "分享一份个人整理的 Chromium MV3 声明式样式注入清单，欢迎审阅。", author: "@webperf_lab", meta: "2 小时前", tag: "开源分享" },
          ],
        },
        {
          id: "lists",
          label: "Lists",
          count: "4 列表",
          items: [
            { title: "Systems & Compilers（18 位工程师）· 纯时间流无算法混入", author: "列表 · 无推荐", meta: "最近 1 小时 3 条新帖", tag: "工程列表" },
            { title: "Product Craft & Typography（11 位设计师）", author: "列表 · 无推荐", meta: "今天 5 条更新", tag: "设计列表" },
            { title: "AI Safety & Evals（14 位研究者）", author: "列表 · 无推荐", meta: "今天 4 条更新", tag: "研究列表" },
          ],
        },
        {
          id: "post",
          label: "发帖",
          count: "直达",
          items: [
            { title: "专注模式草稿箱已就绪：无需浏览首页“为你推荐”，即可直接发布工作记录或书签总结。", author: "个人工作区", meta: "零干扰发帖", tag: "主动输出" },
            { title: "提示：已自动屏蔽趋势栏与“你可能喜欢”的弹窗提醒，专注完成表达。", author: "Exscind 保护中", meta: "本地草稿", tag: "草稿" },
            { title: "支持快捷⌘K 直达站内精确关键词检索，只查你想看的一手讨论。", author: "站内直达", meta: "检索入口", tag: "搜索" },
          ],
        },
        {
          id: "timeline",
          label: "关注时间线",
          count: "纯时间序",
          items: [
            { title: "“关闭 ‘For You’ 默认页之后，每天刷 X 的时间从 70 分钟降到了 8 分钟，但重要更新一条没漏。”", author: "@chen_indie", meta: "3 小时前", tag: "关注者" },
            { title: "周末整理完了过去半年的 Bookmarks，按专题归档比盲目点赞有用太多。", author: "@yuri_notes", meta: "5 小时前", tag: "关注者" },
            { title: "新版本发布说明已同步至 GitHub Release，含完整性校验摘要。", author: "@exscind_app", meta: "昨天", tag: "更新公告" },
          ],
        },
      ],
      creatorsTitle: "关注列表成员",
      creators: [
        { handle: "KS", name: "@kyle_systems", note: "12 分钟前发帖" },
        { handle: "LA", name: "@lin_arch", note: "48 分钟前发帖" },
        { handle: "WP", name: "@webperf_lab", note: "开源列表更新" },
      ],
      bookmarks: "书签",
      cards: [
        { title: "突发：某行业大瓜刚刚反转！评论区已经吵翻了天（附截图长图）", meta: "1.2 万转发", badge: "爆" },
        { title: "接着往下刷更多同类情绪讨论，别停下来", meta: "无限信息流", badge: "连播" },
        { title: "此时此刻全平台热议趋势第一名", meta: "全球趋势", badge: "热榜 TOP1" },
        { title: "你可能感兴趣的认证大 V 与话题账号", meta: "推荐关注", badge: "猜你喜欢" },
        { title: "为你推荐（For You）：高互动率情绪帖混排", meta: "默认算法流", badge: "为你推荐" },
        { title: "阅读更多类似争议话题的精选合集", meta: "自动插播", badge: "广告推荐" },
      ],
      trendingTitle: "热搜",
      trending: ["右侧热门趋势", "推荐关注账号", "争议热门话题", "为你推荐混排", "正在发生直播"],
      notices: "通知 6",
      shieldSummary: "已屏蔽：「为你推荐」标签 · 右侧趋势栏 · 推荐关注 ｜ 保留：正在关注与书签",
    },
    zhihu: {
      tab: "知乎",
      search: "搜索问题、专栏或话题",
      subsTitle: "保留的学习入口",
      navItems: [
        {
          id: "follow",
          label: "关注动态",
          count: "5 更新",
          items: [
            { title: "答「如何系统性重构遗留前端状态机」：有限状态机与副作用隔离实战", author: "架构师陈默", meta: "32 分钟前 · 长文回答", tag: "关注答主" },
            { title: "专栏更新：《浏览器渲染管线与 CSS 优先级工程手册》第 4 节", author: "浏览器底层笔记", meta: "2 小时前 · 技术专栏", tag: "专栏" },
            { title: "关于本地优先应用（Local-First）数据同步冲突处理的几点思考", author: "分布式小记", meta: "昨天 · 想法", tag: "关注动态" },
          ],
        },
        {
          id: "collections",
          label: "收藏夹",
          count: "64 篇",
          items: [
            { title: "计算机网络调优与 TLS 1.3 握手延迟分析", author: "网络协议笔记", meta: "技术收藏夹 · 已读 100%", tag: "精选" },
            { title: "SQLite WAL 模式与并发写入性能实测对比", author: "存储引擎研习", meta: "数据库专题", tag: "已收藏" },
            { title: "如何写出克制、精准的技术文档与 API 设计说明", author: "工程写作指南", meta: "文档规范", tag: "已收藏" },
          ],
        },
        {
          id: "answers",
          label: "我的回答",
          count: "19 篇",
          items: [
            { title: "为什么说工具软件应当克制而不是制造焦虑？", author: "个人回答", meta: "486 赞同 · 42 评论", tag: "已发布" },
            { title: "个人独立开发者如何在不收集用户隐私的前提下做产品诊断？", author: "个人回答", meta: "219 赞同 · 18 评论", tag: "已发布" },
            { title: "草稿：Chrome 扩展跨页面状态同步的最佳实践", author: "本地草稿", meta: "2 天前编辑", tag: "草稿" },
          ],
        },
        {
          id: "columns",
          label: "技术专栏",
          count: "3 订阅",
          items: [
            { title: "《前端工程化与零闪烁样式隔离实践》", author: "Web 性能专栏", meta: "本周新增 2 篇", tag: "已订阅" },
            { title: "《人机交互中的温和摩擦设计》", author: "交互实验室", meta: "共 14 篇文章", tag: "已订阅" },
            { title: "《独立软件工程实录》", author: "Studio Notes", meta: "共 21 篇文章", tag: "已订阅" },
          ],
        },
      ],
      creatorsTitle: "常看答主与专栏",
      creators: [
        { handle: "陈", name: "架构师陈默", note: "刚发表长文回答" },
        { handle: "底", name: "浏览器底层笔记", note: "专栏更新第 4 节" },
        { handle: "交", name: "交互实验室", note: "本周更新" },
      ],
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
        "1. 某热点事件引发全网讨论",
        "2. 职场晋升与年龄焦虑热议",
        "3. 深夜 emo 高赞情感合集",
        "4. 为什么年轻人越来越不想社交",
        "5. 今日圆桌情绪话题",
      ],
      notices: "4 处盐选弹窗与信息流广告已标记",
      shieldSummary: "已屏蔽：推荐流 · 知乎热榜 · 盐选推广 · 回答页右侧栏 ｜ 保留：搜索与关注",
    },
    xiaohongshu: {
      tab: "小红书",
      search: "搜索笔记、教程或作者",
      subsTitle: "保留的个人资产",
      navItems: [
        {
          id: "saved",
          label: "我的收藏",
          count: "82 篇",
          items: [
            { title: "北欧极简书房灯光色温与桌面走线实拍指南", author: "Studio Nord", meta: "图文笔记 · 3 分钟读完", tag: "书房灵感" },
            { title: "东京神保町独立书店漫步路线地图", author: "城市步行志", meta: "出行清单 · 已收藏", tag: "旅行指南" },
            { title: "家用手冲咖啡研磨度与萃取水温对照卡", author: "日常风味手记", meta: "实用备忘 · 已收藏", tag: "生活技巧" },
          ],
        },
        {
          id: "creators",
          label: "关注作者",
          count: "12 位",
          items: [
            { title: "30 天不刷手机信息流后，我的阅读完成率翻了倍", author: "清野笔记", meta: "今天 10:15", tag: "关注更新" },
            { title: "周末京都手账排版教程与印章收纳方案", author: "纸间记录", meta: "昨天", tag: "关注更新" },
            { title: "零噪音工作台声学改造与绿植搭配清单", author: "QuietRoom", meta: "2 天前", tag: "关注更新" },
          ],
        },
        {
          id: "study",
          label: "学习清单",
          count: "14 篇",
          items: [
            { title: "UI 网格系统 8px 基准间距快速自查表", author: "设计系统合集", meta: "设计规范", tag: "参考" },
            { title: "摄影后期胶片颗粒与暗调曲线预设参数", author: "暗房札记", meta: "影像笔记", tag: "教程" },
            { title: "每周一次周复盘模板（可打印 A4 清单）", author: "方法论小站", meta: "效率模板", tag: "清单" },
          ],
        },
        {
          id: "mood",
          label: "灵感图库",
          count: "36 张",
          items: [
            { title: "雾面金属与微距磨砂材质参考集", author: "个人灵感夹", meta: "视觉归档", tag: "材质" },
            { title: "紧凑型命令行工作台界面配色灵感", author: "个人灵感夹", meta: "界面配色", tag: "UI" },
            { title: "安静阅读角自然采光实景样本", author: "个人灵感夹", meta: "空间参考", tag: "空间" },
          ],
        },
      ],
      creatorsTitle: "已关注博主",
      creators: [
        { handle: "清", name: "清野笔记", note: "今天更新图文" },
        { handle: "纸", name: "纸间记录", note: "昨天发布攻略" },
        { handle: "QR", name: "QuietRoom", note: "整理了新清单" },
      ],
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
      trending: ["效率神器推荐", "周末去哪儿玩", "平价好物合集", "极简桌面清单", "今日热门笔记"],
      notices: "4 处商品卡片与推广笔记已标记",
      shieldSummary: "已屏蔽：发现瀑布流 · RED视频 · 直播广场 · 商业推广 ｜ 保留：搜索与个人收藏",
    },
    douyin: {
      tab: "抖音",
      search: "搜索视频、直播或作者",
      subsTitle: "保留入口与防滑切",
      navItems: [
        {
          id: "follow",
          label: "关注",
          count: "锁翻页",
          items: [
            { title: "手绘动画原理拆解：关键帧与缓入缓出曲线实操（单条锁定 · 禁滑切）", author: "@动画工坊_Leo", meta: "20 分钟前 · 04:18", tag: "关注可见" },
            { title: "机械键盘消音棉与卫星轴润轴全过程细节演示", author: "@外设实验室", meta: "3 小时前 · 06:05", tag: "关注可见" },
            { title: "城市夜间风光延时的快门与色温设置经验", author: "@影像手记", meta: "昨天 · 03:42", tag: "关注可见" },
          ],
        },
        {
          id: "friend",
          label: "朋友",
          count: "锁翻页",
          items: [
            { title: "周末徒步山脊实拍分享：仅展示好友动态，不会滑进推荐流", author: "@朋友_阿哲", meta: "今天 · 01:12", tag: "朋友动态" },
            { title: "刚搭好的个人独立书房与木质桌面收纳分享", author: "@朋友_林琳", meta: "昨天 · 00:54", tag: "朋友动态" },
            { title: "公司楼下新开的精品手冲试喝反馈", author: "@朋友_老周", meta: "2 天前 · 00:46", tag: "朋友动态" },
          ],
        },
        {
          id: "mine",
          label: "我的",
          count: "主页",
          items: [
            { title: "已收藏教学视频：Blender 几何节点基础入门（合集）", author: "个人收藏", meta: "12 个视频", tag: "我的收藏" },
            { title: "个人点赞归档 · 仅主动进入查看，绝不自动连播下一条", author: "个人喜欢", meta: "共 48 条", tag: "我的喜欢" },
            { title: "待学习硬件维修实录列表", author: "个人收藏夹", meta: "共 6 条", tag: "收藏" },
          ],
        },
        {
          id: "search",
          label: "搜索直达",
          count: "无推荐",
          items: [
            { title: "仅根据你输入的关键词返回精确教程视频，不展示热搜榜与猜你想搜", author: "搜索直达", meta: "纯净检索", tag: "搜索保留" },
            { title: "点开单条视频或直播间后：滚轮和方向键切换已锁定，评论区仍可上下滑动", author: "防沉迷护航", meta: "滚轮锁定", tag: "防滑切" },
            { title: "左上角精选、推荐、AI抖音、短剧、小游戏与下载 APP 按钮已隐藏并静音", author: "侧栏净化", meta: "整屏静默", tag: "净屏" },
          ],
        },
      ],
      creatorsTitle: "已保留创作者",
      creators: [
        { handle: "动", name: "@动画工坊_Leo", note: "单条可看 · 禁连刷" },
        { handle: "外", name: "@外设实验室", note: "评论区可自由滚动" },
        { handle: "影", name: "@影像手记", note: "仅关注更新可见" },
      ],
      mutedEntries: ["精选", "推荐", "AI 抖音", "短剧", "小游戏", "充钻石 / 下载 APP"],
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
      trending: ["今日爆款挑战合集", "热搜榜实时第 1 名", "热门直播广场", "你可能认识的人", "无限下拉下一条"],
      notices: "推荐瀑布流与滚轮切集连播已锁定",
      shieldSummary: "已屏蔽：精选/推荐/AI抖音/短剧/小游戏 ｜ 关注与朋友页锁定滚轮/方向键翻页",
    },
  },
  focus: {
    eyebrow: "FOCUS LOCK · 50 → 150 · 60s",
    title: "硬拦截只会让人愤怒卸载。",
    body: "剔刃不把网站关掉。解锁是一次短的自我对话：写清楚原因，再给自己一分钟。",
    points: [
      "阶梯字数。日间第一次常规解锁写 50 字。夜间、同一天或同一排期再次解锁，以及扩展管理页，升到 150 字。",
      "60 秒冷静期只在标签页可见、窗口在前台时走动。失焦即停，切回来接着计。",
      "每月 2 张紧急通行证。确认后扣除一张，直接放行 10 分钟。",
    ],
    sheetTitle: "50 字反思",
    sheetNote: "试着连打「啊啊啊啊」，或把同一句短语贴着写两遍。有效字数会当场收掉重复。",
    filtered: "连续重复已从有效字数中滤掉。",
    preview: "预览 60 秒冷静期",
    previewDone: "预览结束。这里不会解锁任何网站。",
    restart: "再看一次",
  },
  privacy: {
    eyebrow: "LOCAL-FIRST",
    title: "数据留在这台设备上。",
    flickerTitle: "0ms 首帧零闪烁",
    flickerBody:
      "样式在网页渲染第一帧之前就生效，推荐流和热榜不会先闪现半秒再消失，只留给你搜索和主动订阅。",
    localTitle: "100% 本地优先零上传",
    localBody:
      "页面净化、专注锁、意图提醒与专注统计全都在你当前浏览器本地完成，浏览历史与手写反思原文从不离开这台设备。",
    allowed: "允许",
    forbidden: "禁止",
    allowedRows: [
      "仅拉取纯规则清单，不携带任何浏览或行为数据。",
      "激活校验仅发送授权码与匿名设备标识。",
      "自备 AI（BYOK）默认关闭；仅在你明确开启并确认后，发送你当前写的任务目标与当前页面公开摘要。",
      "问题反馈或临时暂停上报默认关闭；仅在你主动提交时，发送平台与路由标识（及你填写的说明），不含完整网址或个人身份。",
      "加密云同步（规划中）仅在完成登录与端到端密钥设置后，同步设置与统计摘要。",
    ],
    forbiddenRows: [
      "浏览记录、页面正文、50/150 字手写内容。",
      "Cookie、登录态、完整网址、表单、历史与网页源码。",
      "账号信息、设备指纹原文或任何广告追踪标识。",
    ],
    rulesTitle: "纯静态规则，无远程执行脚本",
    rulesBody:
      "每条屏蔽规则只是纯声明式隐藏列表，没有任何可执行代码或远程脚本。遇到某条规则误伤网页时，系统会在核实后下线修复。",
  },
  pricing: {
    eyebrow: "PPP",
    title: "价格写在明处。",
    betaLead: "当前全部本地能力均可免费使用。以下是完整版本定价方案，暂未开启在线支付。",
    regionLabel: "计价地区",
    cn: "中国大陆（¥ 微信 / 支付宝）",
    global: "Global（USD $）",
    calcLabel: "每天大约被推荐流偷走多少小时？",
    calcResult: (hours, days) => `每年流失 ${hours} 小时（约 ${days} 个整天）`,
    calcAnchor: (perDay) => `Pro 年付折合每天仅 ${perDay}`,
    forever: "永久免费",
    freeName: "免费",
    freeCta: "免费使用基础版",
    freeFeatures: [
      "新装赠 7 天免绑卡 Pro 完整体验（到期无损保留记录）",
      "自选任意 2 大平台首页 0ms 永久不限次数净化",
      "基础定时锁：单次最长 60 分钟，15 秒倒计时解锁",
      "每日 1 次 L1 意图防火墙 + 近 7 天本地注意力账本",
    ],
    subName: "Pro 订阅",
    billingAnnual: "年付",
    billingQuarterly: "季卡",
    annualName: "Pro 年付",
    annualNote: "约 ¥4.9/月 · 3 台设备 · 较季卡省 26%",
    quarterlyNote: "90 天轻量体验 · 3 台设备 · 不自动续费",
    annualCta: "订阅 Pro 年付",
    quarterlyCta: "开通 Pro 季卡",
    proName: "Pro 买断",
    proBadge: "早鸟限前 200 席",
    early: "早鸟买断",
    regular: "正式原价",
    devices: "3 台设备",
    proAnchor: "不到两年年费，永久拥有",
    buyoutNote: "一次买断 · 3 台设备 · 含 V1.x 全部更新与规则维护",
    proCta: "锁定早鸟买断",
    proFeatures: [
      "解锁全部 6 站 × 5 类全路由深度净化（含侧栏 / 连播 / 搜索 / 导航）",
      "抖音视频与直播间防滚轮/方向键连刷锁（评论区独立滚动）",
      "周期专注排期 + 50/150 字手写反思 + 扩展页防卸载拦截 + 每月 2 张通行证",
      "无限次 L1 意图防火墙 + 自备 AI（BYOK）与离线账本导出",
      "终身本地注意力账本与 3 台设备自助迁移",
    ],
  },
  footer: {
    guide: "使用指南",
    privacy: "隐私白皮书",
    terms: "服务条款",
    unbind: "自助解绑旧设备",
    redeem: "订单领激活码",
    github: "GitHub / 更新日志",
    contact: "联系反馈",
    disclaimer:
      "Exscind 为独立效率工具，与 B 站、YouTube、知乎、X、小红书、抖音均无隶属或官方合作关系。",
  },
  terms: {
    title: "服务条款与退款说明",
    close: "关闭",
    backdrop: "关闭服务条款弹窗背景",
    updated: "最后更新：2026-11-28",
    sections: [
      {
        heading: "1. 授权与设备范围",
        body: "Exscind 剔刃提供免费基础版与 Pro 付费方案（季卡 90 天、年付 365 天及早鸟/标准买断）。单枚 Pro 授权码最多同时绑定 3 台活跃桌面浏览器，每 30 天最多自助解绑旧设备 3 次；一次性买断授权对应 V1.x 主版本终身使用权，包含 V1.x 周期内的全部功能迭代与网站规则维护。",
      },
      {
        heading: "2. 隐私与本地运行边界",
        body: "所有核心净化规则、专注锁、本地 L1 意图识别及注意力账本均在设备本地运行，不采集浏览历史、Cookie 或账户凭据。仅在主动校验授权或自愿提交脱敏反馈时发起最小化请求。",
      },
      {
        heading: "3. 退款政策",
        body: "付费订单自购买日起 7 天内，如激活码尚未激活使用，或遇到已核实且无法在当前支持浏览器中解决的技术故障，可申请全额退款。周期订阅到期后自动停止 Pro 权益，不执行免密自动扣款，本地历史数据完整保留。",
      },
      {
        heading: "4. 第三方平台声明",
        body: "Exscind 为独立开发的浏览器效率扩展，与 Bilibili、YouTube、知乎、X、小红书及抖音之间不存在任何隶属、赞助或官方背书关系。网页结构更新可能导致部分选择器临时失效，我们将持续通过规则更新维护兼容性。",
      },
    ],
    supportLabel: "客服支持邮箱：",
    supportFallback: "反馈与支持请通过 GitHub Issues 或页内反馈入口联系。",
  },
  installGuide: {
    title: "安装 Exscind 剔刃（V1.5 六站版）",
    lead: "Microsoft Edge 官方商店已正式上架，可一键安装并自动更新；Chrome 商店筹备中，可按下方 1 分钟步骤加载安装包。",
    edgeStoreBadge: "Microsoft Edge 官方商店 · 已上架",
    edgeStoreTitle: "Edge 用户推荐：官方商店一键直装",
    edgeStoreBody: "无需解压与开发者模式，支持商店自动更新，当前全部本地能力免费使用。",
    edgeStoreCta: "前往微软 Edge 商店一键安装",
    manualSectionLabel: "Chrome 商店筹备中 · 1 分钟手动加载安装包",
    close: "关闭",
    backdrop: "关闭安装指引",
    steps: [
      {
        index: "01",
        title: "下载并解压",
        body: "点下方按钮下载安装包，解压到一个你找得到的文件夹。",
      },
      {
        index: "02",
        title: "加载这个文件夹",
        body: "复制下面的地址，粘贴到地址栏打开扩展程序页面，再打开右上角的「开发者模式」。然后点「加载已解压的扩展程序」，选中刚才解压的文件夹。",
      },
      {
        index: "03",
        title: "确认已经装好",
        body: "列表里出现「剔刃」就可以用了。点浏览器工具栏的拼图图标，把它固定出来，下次更好找。",
      },
    ],
    copyChrome: "复制 Chrome 的扩展页地址",
    copyEdge: "复制 Edge 的扩展页地址",
    copied: "已复制",
    copyFailed: "没有复制成功，请选中上面的地址，手动复制。",
    download: "下载安装包（v1.5.0 .zip）",
    downloadHint: "已开始下载，解压后按第 2 步加载文件夹",
    backup: "备用下载（GitHub Releases）",
    shaLabel: "校验码",
    copySha: "复制校验码",
    unavailable: "下载遇到问题？点下方备用链接，或直接解压后打开浏览器的“扩展程序”页面开启右上角开发者模式。",
    pricingBetaNotice: "当前公开版已解锁全部本地 Pro 能力，暂不收费，直接安装即可体验。",
    mobileTitle: "当前为手机/平板设备",
    mobileBody: "浏览器扩展需在电脑版 Chrome 或 Edge 安装。可先复制官网链接发到电脑打开。",
    copySiteUrl: "复制官网链接发给电脑",
    copiedSiteUrl: "已复制官网链接，请在电脑浏览器打开",
    currentBrowser: "当前浏览器",
  },
  unbind: {
    title: "自助解绑旧设备",
    policy: "同一授权码每 30 天最多自助解绑 3 次。",
    licenseKey: "授权码",
    region: "地区",
    deviceId: "设备标识",
    cn: "中国大陆",
    global: "Global",
    submit: "解绑此设备",
    close: "关闭",
    backdrop: "关闭解绑弹窗背景",
    offlineNote: "未配置服务地址。这是本地演示，授权码不会离开这台浏览器。",
    offlineResult: "未发送。演示模式把这次填写留在本地。",
    incomplete: "请补全授权码、地区与设备标识。",
    ok: (remaining) => `已解绑。本周期剩余 ${remaining} 次自助解绑。`,
    unavailable: "服务暂时没有返回可识别的结果。授权状态没有被本页改写。",
    rejected: {
      INVALID_LICENSE: "没有找到这枚授权码，请检查是否输入正确。",
      REGION_MISMATCH: "授权码地区与当前选择不一致，请切换后重试。",
      UNKNOWN_DEVICE: "没有找到这台已绑定设备，可能已被解绑。",
      UNBIND_QUOTA_EXCEEDED: "30 天内最多自助解绑 3 次，本月额度已用完。",
    },
  },
  redeem: {
    title: "面包多订单自助领激活码",
    mbdTab: "中国大陆 · 面包多",
    creemTab: "Global · Creem",
    lead: "在面包多完成付款后，输入 32 位面包多订单号即可立即核验并领取你的专属 3 设备 Pro 激活码。",
    creemLead:
      "通过 Creem 付款后，激活码会直接显示在支付确认页与官方收据邮件中。如未收到邮件或需立即补同步，可输入 Creem Checkout ID（chk_...）查回激活码。",
    orderIdLabel: "面包多订单号（32 位字母数字）",
    orderIdPlaceholder: "例如：3faa1cfd5a364d29a5d2aec8606a2fxa",
    checkoutIdLabel: "Creem Checkout ID（可选补查）",
    checkoutIdPlaceholder: "例如：chk_1234567890abcdef",
    submit: "核验并领取激活码",
    creemSubmit: "查询 Creem 激活码",
    submitting: "正在核验订单…",
    close: "关闭",
    backdrop: "关闭订单领码弹窗背景",
    offlineNote: "未配置服务地址，当前无法在线核验订单。",
    offlineResult: "未配置服务地址，请稍后在正式站点重试。",
    invalidOrderId: "请输入完整的 32 位面包多订单号（不含空格）。",
    invalidCheckoutId: "请输入有效的 Creem Checkout ID（通常以 chk_ 开头）。",
    unavailable: "领码服务暂时不可用，请稍后重试或联系 support@exscind.app。",
    successHeading: "核验成功，已为你发放专属 Pro 激活码（限 3 台设备）",
    idempotentHeading: "该订单已核验过，以下为你绑定的同一枚 Pro 激活码",
    copyKey: "复制激活码",
    copied: "已复制",
    copyFailed: "复制失败，请长按或选中上方激活码手动复制。",
    activateSteps: [
      "1. 点击浏览器工具栏 Exscind 图标 → 打开「设置」→「授权与设备」。",
      "2. 地区选择「中国大陆」，粘贴上方激活码并点击「激活」。",
      "3. 如需换机，可直接在扩展设置或页脚「自助解绑旧设备」迁移。",
    ],
    creemActivateSteps: [
      "1. 点击浏览器工具栏 Exscind 图标 → 打开「设置」→「授权与设备」。",
      "2. 地区选择「Global」，粘贴上方激活码并点击「激活」。",
      "3. 如需换机，可直接在扩展设置或页脚「自助解绑旧设备」迁移。",
    ],
    rejected: {
      PAYLOAD_REJECTED: "单号格式不正确，请核对后重试。",
      BILLING_NOT_ACTIVE: "发码服务暂未开放，请稍后再试。",
      REDEEM_NOT_CONFIGURED: "管理员尚未完成密钥配置，请联系 support@exscind.app。",
      UPSTREAM_UNAVAILABLE: "订单核验接口暂时波动，请几秒后重新点击查询。",
      ORDER_NOT_FOUND: "未查询到这笔订单，请确认单号是否复制完整。",
      ORDER_NOT_PAID: "该订单当前未支付成功或已退款，无法领取激活码。",
      ORDER_MISMATCH: "该订单金额或商品与 Exscind Pro 不匹配，请联系 support@exscind.app。",
      OUT_OF_STOCK: "当前批次卡密已发完，请联系 support@exscind.app 立即补充库存。",
      LICENSE_REVOKED: "该订单关联的激活码因退款或争议已被停用。",
    },
  },
} as const satisfies LandingCopy;

const enUS = {
  beta: {
    label: "V1.5 · All local capabilities are free to use",
  },
  nav: {
    sandbox: "Sandbox",
    architecture: "Architecture",
    method: "How it works",
    guide: "User Guide",
    privacy: "Zero-upload privacy",
    pricing: "Transparent pricing",
    install: "Install free",
    langGroup: "Language",
    menuOpen: "Open navigation menu",
    menuClose: "Close navigation menu",
    feedback: "Feedback",
  },
  hero: {
    title: "Turn the internet from a dopamine slot machine back into a retrieval tool.",
    subtitle:
      "Exscind does not block the site. It removes the algorithmic layer: flicker-free cleanup on six sites, a stepped focus lock, and a local-first default.",
    install: "Install free (Chrome / Edge)",
    focus: "Try the late-night high-friction focus lock",
    statusSites: "6 Sites Ready",
    edgeLiveBadge: "Live on Edge Add-ons",
  },
  sandbox: {
    label: "Sandbox",
    sitesLabel: "Sample sites",
    exposed: "Algorithmic noise is visible",
    active: "Exscind is on",
    toggle: "[ Turn on Exscind ]",
    calm: "Search and your subscriptions stay. The rest of the noise has left the frame.",
    sanctuaryBadge: "EXSCIND SANCTUARY",
    dragLabel: "Drag to compare before and after",
    dragHint: "↔ Drag to compare",
    searchShortcut: "Focus search bar",
    searchFeedback: (query) => `Direct jump to "${query}" — zero feed detours`,
    quickJumpFeedback: (target) => `Opened "${target}" directly — bypassed home feed`,
    homeNav: "Home view",
    backToHome: "Back to clean home",
    chronologicalBadge: "Chronological only · Zero algorithm",
    douyinScrollLocked: "Wheel & arrow video switching locked on Following/Friends · Comments scroll freely",
    searchResultsTitle: (query) => `Direct results for "${query}"`,
    standbyLabel: "STANDBY",
    activeLabel: "ACTIVE · 0.00ms",
    hiddenEntriesLabel: "Muted tabs",
    trapsOff: "14 algorithmic traps in view (feed · trends · autoplay)",
    trapsOn: "14 algorithmic traps stripped · 0ms flicker · 0 bytes uploaded",
    bilibili: {
      tab: "Bilibili",
      search: "Search videos, series, or uploaders",
      subsTitle: "Preserved Library",
      navItems: [
        {
          id: "feed",
          label: "Following feed",
          count: "6 new",
          items: [
            { title: "Async Rust Runtime Walkthrough: Wakers to Schedulers", author: "@systems_lab", meta: "18m ago · 42:10", tag: "Following" },
            { title: "Day 90 Solo Dev: Zero-Flicker CSS Extension Tuning", author: "@lin_eng", meta: "1h ago · 19:24", tag: "Series" },
            { title: "Practical Guide to CSS Containment & Zero Reflow", author: "@frontend_digest", meta: "3h ago · 27:05", tag: "Deep dive" },
          ],
        },
        {
          id: "fav",
          label: "Favorites",
          count: "148",
          items: [
            { title: "12 Core System Design Patterns (Annotated)", author: "@arch_map", meta: "Study folder · 1:12:40", tag: "Saved" },
            { title: "SQLite B+Tree Page Layout Visualized", author: "@db_internals", meta: "Fundamentals · 24:18", tag: "Saved" },
            { title: "Swiss Grid & Typographic Scale in UI", author: "@type_studio", meta: "Design system · 16:45", tag: "Saved" },
          ],
        },
        {
          id: "later",
          label: "Watch later",
          count: "5",
          items: [
            { title: "MV3 Service Worker Lifecycle & Storage Best Practices", author: "@ext_notes", meta: "Queue · 21:08", tag: "Engineering" },
            { title: "Eigenvalues & Linear Transformations Visualized", author: "@math_frame", meta: "Queue · 31:50", tag: "Lecture" },
            { title: "Quiet Desk Ergonomics & Dual-Monitor Flow", author: "@minimal_tools", meta: "Queue · 11:32", tag: "Setup" },
          ],
        },
        {
          id: "history",
          label: "History",
          count: "Recent",
          items: [
            { title: "TypeScript 5.8 Exhaustiveness & Narrowing Cases", author: "@ts_craft", meta: "78% watched · Yesterday", tag: "Resume" },
            { title: "Pairing Serif Display with Monospace Readouts", author: "@typography_lab", meta: "Finished · 2d ago", tag: "History" },
            { title: "Cloudflare Workers Edge Caching Strategies", author: "@edge_notes", meta: "Finished · 3d ago", tag: "History" },
          ],
        },
      ],
      creatorsTitle: "Followed Uploaders",
      creators: [
        { handle: "SL", name: "Systems Lab", note: "Uploaded 18m ago" },
        { handle: "LE", name: "Lin Engineering", note: "Updated 1h ago" },
        { handle: "FD", name: "Frontend Digest", note: "2 new this week" },
      ],
      bookmarks: "Favorites",
      cards: [
        { title: "24 Hours Testing Viral AI Gadgets You Never Knew Existed!", meta: "1.28M views", badge: "Hot" },
        { title: "Queued next: React Drama & Creator Beef Compilation", meta: "Autoplay", badge: "Autoplay" },
        { title: "Why Everyone Is Switching Apps Right Now (#1 Sitewide)", meta: "Trending #1", badge: "Top trend" },
        { title: "Picked for you from last night's 2 AM rabbit hole", meta: "Algorithmic", badge: "For you" },
        { title: "Don't miss: 20 clips boosting engagement across your feed", meta: "Feed stream", badge: "Recommended" },
        { title: "Ends in auto-skip countdown to keep you watching", meta: "Auto-next", badge: "Up next" },
      ],
      trendingTitle: "Trends",
      trending: ["Sitewide #1 Viral Clip", "Live Streams Hub", "Suggested searches", "Trending challenge mix", "Hot topic threads"],
      notices: "Alerts 12",
      shieldSummary: "Hidden: Home feed, banners, right-rail charts & autoplay · Kept: Search & following",
    },
    youtube: {
      tab: "YouTube",
      search: "Search videos or channels",
      subsTitle: "Preserved Library",
      navItems: [
        {
          id: "subs",
          label: "Subscriptions",
          count: "4 new",
          items: [
            { title: "Building Zero-Latency Browser Extensions in 2026", author: "Systems Craft", meta: "25m ago · 28:14", tag: "New" },
            { title: "PostgreSQL MVCC Internals Explained Visually", author: "Database Internals", meta: "2h ago · 36:40", tag: "New" },
            { title: "Minimalist Monochrome UI Systems Breakdown", author: "Design Engineering", meta: "5h ago · 19:02", tag: "New" },
          ],
        },
        {
          id: "history",
          label: "History",
          count: "Recent",
          items: [
            { title: "Lecture 08: Distributed Consensus & Raft", author: "MIT OpenCourseWare", meta: "65% watched · 54:12", tag: "Resume" },
            { title: "How V8 Optimizes Hidden Classes", author: "JS Engine Deep Dive", meta: "Watched · Yesterday", tag: "History" },
            { title: "Clean Typography in Dark Interfaces", author: "Type Foundry", meta: "Watched · 2d ago", tag: "History" },
          ],
        },
        {
          id: "later",
          label: "Watch later",
          count: "7",
          items: [
            { title: "Profiling React 19 Concurrent Renders", author: "Frontend Masters", meta: "Saved · 32:15", tag: "Queue" },
            { title: "Linux eBPF Packet Tracing Walkthrough", author: "Kernel Notes", meta: "Saved · 41:08", tag: "Queue" },
            { title: "Building Accessible Keyboard Comboboxes", author: "A11y Weekly", meta: "Saved · 16:55", tag: "Queue" },
          ],
        },
        {
          id: "playlists",
          label: "Playlists",
          count: "3 lists",
          items: [
            { title: "Distributed Systems Lectures (12 videos)", author: "Personal syllabus", meta: "7 / 12 completed", tag: "Study" },
            { title: "Rust & WebAssembly Workshops (8 videos)", author: "Personal syllabus", meta: "3 / 8 completed", tag: "Code" },
            { title: "Acoustic Study & Focus Mixes (6 mixes)", author: "Personal syllabus", meta: "Saved playlist", tag: "Focus" },
          ],
        },
      ],
      creatorsTitle: "Subscribed Channels",
      creators: [
        { handle: "SC", name: "Systems Craft", note: "New video · 25m ago" },
        { handle: "DI", name: "Database Internals", note: "Uploaded 2h ago" },
        { handle: "MIT", name: "MIT OpenCourseWare", note: "Course lecture" },
      ],
      bookmarks: "Watch later",
      cards: [
        { title: "I Tried Every Productivity Hack for 30 Days — Shocking Ending", meta: "2.1M views", badge: "Hot" },
        { title: "Next recommended video preloaded (starts in 3s)", meta: "Autoplay on", badge: "Autoplay" },
        { title: "#1 On Trending Today: 48-Hour Extreme Challenge", meta: "Trending #1", badge: "Top trend" },
        { title: "Because you watched a gear review last week", meta: "Suggested", badge: "For you" },
        { title: "Endless 60-Second Shorts Shelf · Swipe for more", meta: "Shorts rack", badge: "Shorts" },
        { title: "End-screen cards pulling you into another tangent", meta: "Auto-next", badge: "Up next" },
      ],
      trendingTitle: "Trends",
      trending: ["Trending videos", "Shorts vertical shelf", "Home grid picks", "Viewers also watched", "Breakout topics"],
      notices: "Alerts 9",
      shieldSummary: "Hidden: Home video wall, Shorts shelf, watch-page sidebar & endscreen autoplay · Kept: Search & subscriptions",
    },
    x: {
      tab: "X",
      search: "Search posts",
      subsTitle: "Following & Saved",
      navItems: [
        {
          id: "following",
          label: "Following",
          count: "Live",
          items: [
            { title: "Published v1.4 CSS injection benchmarks: sub-0.4ms first-frame hiding with zero layout shift.", author: "@kyle_systems", meta: "12m ago", tag: "Following" },
            { title: "Reading primary specs and documentation directly beats refreshing algorithmic feeds every single day.", author: "@lin_arch", meta: "48m ago", tag: "Following" },
            { title: "Open-sourcing our Chromium MV3 declarative stylesheet checklist — feedback welcome.", author: "@webperf_lab", meta: "2h ago", tag: "Open source" },
          ],
        },
        {
          id: "lists",
          label: "Lists",
          count: "4 lists",
          items: [
            { title: "Systems & Compilers (18 engineers) · strict chronological timeline", author: "Private list", meta: "3 new posts this hour", tag: "Engineering" },
            { title: "Product Craft & Typography (11 designers)", author: "Private list", meta: "5 updates today", tag: "Design" },
            { title: "AI Safety & Evals (14 researchers)", author: "Private list", meta: "4 updates today", tag: "Research" },
          ],
        },
        {
          id: "post",
          label: "Post",
          count: "Direct",
          items: [
            { title: "Focus composer ready: publish updates or save links without scrolling through \"For You\" outrage feeds.", author: "Your composer", meta: "Distraction-free", tag: "Compose" },
            { title: "Right-rail Trends and \"Who to follow\" prompts remain completely hidden.", author: "Exscind active", meta: "Clean view", tag: "Shielded" },
            { title: "Use Cmd/Ctrl+K anytime to run an exact search across posts you actually need.", author: "Direct lookup", meta: "Shortcut", tag: "Search" },
          ],
        },
        {
          id: "timeline",
          label: "Following timeline",
          count: "Chrono",
          items: [
            { title: "Stopping the 'For You' tab cut my daily X time from 70 minutes to 8 — and I miss nothing important.", author: "@chen_indie", meta: "3h ago", tag: "Following" },
            { title: "Sorted six months of Bookmarks into topic folders this weekend. Way better than doomscrolling.", author: "@yuri_notes", meta: "5h ago", tag: "Following" },
            { title: "Exscind v1.4.0 checksums and bilingual MV3 bundles are live on GitHub Releases.", author: "@exscind_app", meta: "Yesterday", tag: "Release" },
          ],
        },
      ],
      creatorsTitle: "Chronological Accounts",
      creators: [
        { handle: "KS", name: "@kyle_systems", note: "Posted 12m ago" },
        { handle: "LA", name: "@lin_arch", note: "Posted 48m ago" },
        { handle: "WP", name: "@webperf_lab", note: "Shared MV3 notes" },
      ],
      bookmarks: "Bookmarks",
      cards: [
        { title: "BREAKING: Huge industry plot twist just leaked — thread blowing up", meta: "12.4K reposts", badge: "Hot" },
        { title: "Keep scrolling for 40 more replies of synthetic outrage", meta: "Infinite feed", badge: "Autoplay" },
        { title: "#1 Trending right now: heated debate with zero context", meta: "Trending #1", badge: "Top trend" },
        { title: "Verified accounts suggested just to spark another reply chain", meta: "Who to follow", badge: "For you" },
        { title: "For You timeline: mixed viral clips & engagement bait", meta: "Algorithmic", badge: "Recommended" },
        { title: "Promoted post: limited-time drop in your feed", meta: "Sponsored", badge: "Ad" },
      ],
      trendingTitle: "Trends",
      trending: ["Right-rail Trends", "Who to follow", "Outrage topics", "For You mix", "Happening now"],
      notices: "Alerts 6",
      shieldSummary: "Hidden: For You timeline, Trends sidebar & Who-to-follow · Kept: Following tab & bookmarks",
    },
    zhihu: {
      tab: "Zhihu",
      search: "Search questions, topics, or columns",
      subsTitle: "Preserved Library",
      navItems: [
        {
          id: "follow",
          label: "Following Feed",
          count: "5 new",
          items: [
            { title: "Refactoring legacy frontend state machines with deterministic transitions", author: "@chen_arch", meta: "32m ago · Long-form answer", tag: "Following" },
            { title: "Column Pt. 4: Browser Render Pipeline & CSS Cascade Budgets", author: "@browser_internals", meta: "2h ago · Tech column", tag: "Column" },
            { title: "Notes on conflict resolution in local-first productivity tools", author: "@dist_notes", meta: "Yesterday · Thought", tag: "Following" },
          ],
        },
        {
          id: "collections",
          label: "Collections",
          count: "64",
          items: [
            { title: "TLS 1.3 handshake latency profiling over mobile networks", author: "@net_notes", meta: "Saved list · 100% read", tag: "Saved" },
            { title: "SQLite WAL benchmarks across desktop browser workloads", author: "@storage_study", meta: "Database folder", tag: "Saved" },
            { title: "Writing calm, zero-jargon product documentation", author: "@eng_writing", meta: "Editorial folder", tag: "Saved" },
          ],
        },
        {
          id: "answers",
          label: "My Answers",
          count: "19",
          items: [
            { title: "Why software tools should stay calm instead of hijacking attention", author: "Your answer", meta: "486 upvotes · 42 comments", tag: "Published" },
            { title: "Diagnostics without telemetry: shipping opt-in anonymized reports", author: "Your answer", meta: "219 upvotes · 18 comments", tag: "Published" },
            { title: "Draft: Cross-tab mirror state synchronization patterns", author: "Local draft", meta: "Edited 2d ago", tag: "Draft" },
          ],
        },
        {
          id: "columns",
          label: "Tech Columns",
          count: "3 subs",
          items: [
            { title: "Zero-Flicker Stylesheet Injection & Extension Engineering", author: "Web Perf Series", meta: "2 new articles", tag: "Subscribed" },
            { title: "Designing Healthy Cognitive Friction in Daily Tools", author: "HCI Notes", meta: "14 articles total", tag: "Subscribed" },
            { title: "Solo Engineering Field Log", author: "Studio Notes", meta: "21 articles total", tag: "Subscribed" },
          ],
        },
      ],
      creatorsTitle: "Followed Writers",
      creators: [
        { handle: "CA", name: "@chen_arch", note: "New long-form post" },
        { handle: "BI", name: "@browser_internals", note: "Column Ch. 4 out" },
        { handle: "HN", name: "@hci_notes", note: "Updated this week" },
      ],
      bookmarks: "Reading List",
      cards: [
        { title: "Why does everyone feel exhausted by algorithmic feeds right now?", meta: "14K upvotes", badge: "Hot #1" },
        { title: "Full breakdown of today's celebrity controversy thread", meta: "8.9K views", badge: "Recommended" },
        { title: "What is life actually like making $150k at 25?", meta: "3.4K answers", badge: "For You" },
        { title: "10 impulse desk gadgets trending tonight", meta: "Sponsored", badge: "Promoted" },
        { title: "Emotional late-night stories trending on Hot List", meta: "612 upvotes", badge: "Recommended" },
        { title: "Flash webinar funnel — sign up before countdown hits zero", meta: "Sponsored", badge: "Ad" },
      ],
      trendingTitle: "Hot List",
      trending: [
        "1. Viral debate of the hour",
        "2. Workplace burnout thread",
        "3. Late-night viral relationship post",
        "4. Why people quit doomscrolling",
        "5. Trending roundtable mix",
      ],
      notices: "4 promoted cards & popups flagged",
      shieldSummary: "Hidden: Home feed, Hot List, promoted cards & answer sidebars · Kept: Search & following",
    },
    xiaohongshu: {
      tab: "Xiaohongshu",
      search: "Search notes, guides, or creators",
      subsTitle: "Preserved Library",
      navItems: [
        {
          id: "saved",
          label: "Saved Notes",
          count: "82",
          items: [
            { title: "Nordic minimal desk lighting & under-desk cable routing guide", author: "@studio_nord", meta: "Photo guide · 3 min read", tag: "Desk" },
            { title: "Walkable indie bookstore map in Jinbocho, Tokyo", author: "@city_walk", meta: "Travel note · Saved", tag: "Travel" },
            { title: "Pour-over grind size & water temp quick reference card", author: "@daily_brew", meta: "Reference · Saved", tag: "Routine" },
          ],
        },
        {
          id: "creators",
          label: "Following",
          count: "12",
          items: [
            { title: "After 30 days off explore waterfalls, I doubled my book finish rate", author: "@quiet_field", meta: "Today 10:15", tag: "Following" },
            { title: "Clean weekly notebook spread & fountain ink pairings", author: "@paper_log", meta: "Yesterday", tag: "Following" },
            { title: "Low-glare monitor arm + acoustic panel desk corner build", author: "@quiet_room", meta: "2d ago", tag: "Following" },
          ],
        },
        {
          id: "study",
          label: "Study List",
          count: "14",
          items: [
            { title: "8px UI spacing grid cheat sheet for compact popups", author: "@design_refs", meta: "Checklist", tag: "Reference" },
            { title: "Neutral monochrome tone curve Lightroom settings", author: "@darkroom_log", meta: "Photo notes", tag: "Guide" },
            { title: "Sunday weekly review template (printable A4 PDF)", author: "@method_hub", meta: "Template", tag: "Workflow" },
          ],
        },
        {
          id: "mood",
          label: "Moodboard",
          count: "36",
          items: [
            { title: "Anodized aluminum & matte dark grain reference board", author: "Personal board", meta: "Saved visuals", tag: "Textures" },
            { title: "Compact developer cockpit UI typography palette", author: "Personal board", meta: "Saved UI", tag: "Palette" },
            { title: "Natural morning light study nook references", author: "Personal board", meta: "Spaces", tag: "Desk" },
          ],
        },
      ],
      creatorsTitle: "Followed Creators",
      creators: [
        { handle: "QF", name: "@quiet_field", note: "Posted today" },
        { handle: "PL", name: "@paper_log", note: "Posted yesterday" },
        { handle: "QR", name: "@quiet_room", note: "Added setup guide" },
      ],
      bookmarks: "Bookmarks",
      cards: [
        { title: "Aesthetic cozy desk makeover you NEED right now!", meta: "Desk Setup", badge: "For You" },
        { title: "Side-hustle shortcuts everyone is copying this week", meta: "Trending", badge: "Viral" },
        { title: "Romanticizing my 5 AM billionaire morning routine", meta: "Daily Vlog", badge: "For You" },
        { title: "Stop buying these 9 overrated gadgets immediately!", meta: "24K likes", badge: "Debate" },
        { title: "3-minute hack that changed everything (swipe!)", meta: "Lifestyle", badge: "Recommended" },
        { title: "Ad · Limited-time creator boutique drop tonight", meta: "Sponsored", badge: "Ad" },
      ],
      trendingTitle: "Trending Tags",
      trending: ["Viral Desk Setup", "Impulse Travel Deals", "Flash Fashion Haul", "Trending Creator Drops", "Most Shared Tonight"],
      notices: "4 shopping tags & ad notes flagged",
      shieldSummary: "Hidden: Explore waterfall, RED video stream, Live Hall & promos · Kept: Search & saved notes",
    },
    douyin: {
      tab: "Douyin",
      search: "Search videos, lives, or creators",
      subsTitle: "Kept & Scroll-Locked",
      navItems: [
        {
          id: "follow",
          label: "Following",
          count: "Locked",
          items: [
            { title: "Frame-by-frame timing curves for hand-drawn UI motion (wheel switch disabled)", author: "@motion_leo", meta: "20m ago · 04:18", tag: "Following" },
            { title: "Mechanical keyboard stabilizer tuning & acoustics comparison", author: "@hardware_lab", meta: "3h ago · 06:05", tag: "Following" },
            { title: "Night cityscape timelapse exposure & white balance settings", author: "@visual_field", meta: "Yesterday · 03:42", tag: "Following" },
          ],
        },
        {
          id: "friend",
          label: "Friends",
          count: "Locked",
          items: [
            { title: "Morning ridge hike clips · friends only, zero feed injection", author: "@friend_alex", meta: "Today · 01:12", tag: "Friends" },
            { title: "Finished building our oak writing table over the weekend", author: "@friend_lin", meta: "Yesterday · 00:54", tag: "Friends" },
            { title: "Quick coffee calibration notes from the neighborhood roaster", author: "@friend_zhou", meta: "2d ago · 00:46", tag: "Friends" },
          ],
        },
        {
          id: "mine",
          label: "Profile",
          count: "Saved",
          items: [
            { title: "Saved tutorials: Blender Geometry Nodes Fundamentals (12 clips)", author: "Collections", meta: "12 saved", tag: "Collection" },
            { title: "Liked archive · stays on single clip with autoplay disabled", author: "Liked clips", meta: "48 items", tag: "Liked" },
            { title: "Hardware repair teardown reference folder", author: "Collections", meta: "6 saved", tag: "Saved" },
          ],
        },
        {
          id: "search",
          label: "Direct Search",
          count: "Clean",
          items: [
            { title: "Search returns direct topic matches without trending sidebars or hot challenges", author: "Search shield", meta: "Clean results", tag: "Search" },
            { title: "On watch/follow/live pages: vertical wheel & arrow advance is blocked; comments scroll normally", author: "Scroll lock", meta: "Active guard", tag: "Locked" },
            { title: "Featured, Recommend, AI Douyin, Playlets, Minigames & App promos hidden and muted", author: "Sidebar prune", meta: "Calm mode", tag: "Muted" },
          ],
        },
      ],
      creatorsTitle: "Kept Creators",
      creators: [
        { handle: "ML", name: "@motion_leo", note: "Single clip · swipe locked" },
        { handle: "HL", name: "@hardware_lab", note: "Comments scroll freely" },
        { handle: "VF", name: "@visual_field", note: "Following feed only" },
      ],
      mutedEntries: ["Featured", "For You", "AI Douyin", "Playlets", "Minigames", "Top-up / Get App"],
      bookmarks: "Liked & Saved",
      cards: [
        { title: "Swipe up NOW for an unbelievable plot twist!", meta: "For You · Autoplay", badge: "For You" },
        { title: "Live flash sale — only 10 seconds left on bundle!", meta: "live.douyin.com", badge: "Live Bait" },
        { title: "#1 Viral 24h challenge mix — watch to the end", meta: "Douyin Hot List", badge: "Hot #1" },
        { title: "Endless vertical clips queued — scroll wheel next", meta: "Wheel switch", badge: "Next Switch" },
        { title: "Algorithm pick based on late-night binge behavior", meta: "Waterfall feed", badge: "Recommended" },
        { title: "Sponsored · Live stream shopping drop active", meta: "Sponsored", badge: "Ad" },
      ],
      trendingTitle: "Douyin Hot",
      trending: ["Trending challenge mix", "Live Hot Rank #1", "Live Square Hall", "Suggested creators", "Infinite scroll next clip"],
      notices: "Feed silenced & wheel/key switching locked",
      shieldSummary: "Muted: Featured / For You / AI Douyin / Playlets / Minigames · Scroll & arrow switch locked",
    },
  },
  focus: {
    eyebrow: "FOCUS LOCK · 50 → 150 · 60s",
    title: "A hard wall mostly gets the extension uninstalled.",
    body: "Exscind does not shut the site. Unlocking is a short note to yourself, then one quiet minute.",
    points: [
      "The word count steps up. A first daytime unlock asks for 50 words. Night, a repeat the same day or schedule, or the extensions page asks for 150.",
      "The 60-second pause runs only while the tab is visible and the window is in front. Leave, and it stops. Come back, and it continues.",
      "Two emergency passes a month. Confirm one, and the page opens for 10 minutes.",
    ],
    sheetTitle: "50-word note",
    sheetNote: 'Try typing "aaaa" or pasting "test test". Repeated text drops out of the count as you write.',
    filtered: "Repeated runs are left out of the effective count.",
    preview: "Preview the 60-second pause",
    previewDone: "Preview over. Nothing on the web was unlocked.",
    restart: "Run it again",
  },
  privacy: {
    eyebrow: "LOCAL-FIRST",
    title: "The data stays on this device.",
    flickerTitle: "0ms, no flicker on the first frame",
    flickerBody:
      "Hiding styles apply before the page paints, so recommended feeds and trending rails never flash on screen — only search and your subscriptions remain.",
    localTitle: "100% local-first, nothing uploaded",
    localBody:
      "Cleanup, focus locks, intent checks, and stats all run locally in your browser. Browsing history and your written unlock notes never leave your device.",
    allowed: "Allowed",
    forbidden: "Not sent",
    allowedRows: [
      "Read-only rule lists only — zero browsing or behavior data attached.",
      "License activation sends only your key and an anonymous device identifier.",
      "Bring-your-own AI is off by default; when enabled and confirmed, it sends only your focus goal and a brief public page summary.",
      "Optional issue or pause reports are sent only when you submit them, containing just the platform, route key, and your note — never full URLs or personal identity.",
      "Encrypted sync (planned) syncs only your settings and daily totals after explicit sign-in and key setup.",
    ],
    forbiddenRows: [
      "Browsing history, page bodies, and your 50/150-word unlock notes.",
      "Cookies, login state, full URLs with parameters, forms, or full HTML.",
      "Account profiles, raw device fingerprints, or advertising identifiers.",
    ],
    rulesTitle: "Static hiding rules, zero remote scripts",
    rulesBody:
      "Every cleanup rule is a plain static hiding list with zero executable or remote scripts. Broken selectors are automatically retired and updated cleanly.",
  },
  pricing: {
    eyebrow: "PPP",
    title: "The price is on the page.",
    betaLead: "All local capabilities are free to use right now. Full release pricing is listed below; online checkout is not open yet.",
    regionLabel: "Currency region",
    cn: "Mainland China (¥ WeChat / Alipay)",
    global: "Global (USD $)",
    calcLabel: "Hours lost to feeds each day?",
    calcResult: (hours, days) => `${hours} hours lost/year (~${days} full days)`,
    calcAnchor: (perDay) => `Pro Annual works out to just ${perDay}/day`,
    forever: "Free forever",
    freeName: "Free",
    freeCta: "Start with Free",
    freeFeatures: [
      "7-day no-card full Pro trial on install (data preserved after)",
      "Unlimited 0ms home-feed cleanup on any 2 chosen platforms",
      "Basic focus lock: up to 60 min with a 15-second cooldown",
      "1 daily L1 intent session + 7-day local attention ledger",
    ],
    subName: "Pro Pass",
    billingAnnual: "Annual",
    billingQuarterly: "Quarterly",
    annualName: "Pro Annual",
    annualNote: "Flexible annual pass · 3 devices · save 31%",
    quarterlyNote: "90-day pass · 3 devices · no auto-renewal",
    annualCta: "Start Pro Annual",
    quarterlyCta: "Start Pro Quarterly",
    proName: "Pro buyout",
    proBadge: "EARLY BIRD · 200 SEATS",
    early: "Early bird",
    regular: "Regular",
    devices: "3 devices",
    proAnchor: "Less than 2 years of Pro — yours forever",
    buyoutNote: "One-time buyout · 3 devices · all V1.x updates & rule maintenance",
    proCta: "Lock in Early-Bird Buyout",
    proFeatures: [
      "All 6 platforms × 5 full-route scenes (home / sections / sidebar / search / nav)",
      "Douyin video & live wheel/arrow scroll-lock (comments scroll freely)",
      "Recurring schedules + 50/150-word unlock + tamper guard + 2 passes/month",
      "Unlimited L1 intent firewall + BYOK AI & local ledger export",
      "Lifetime local attention ledger & 3-device self-unbind",
    ],
  },
  footer: {
    guide: "User Guide",
    privacy: "Privacy notes",
    terms: "Terms",
    unbind: "Unbind an old device",
    redeem: "Redeem order",
    github: "GitHub / changelog",
    contact: "Feedback",
    disclaimer:
      "Exscind is an independent productivity tool and is not affiliated with or endorsed by Bilibili, YouTube, Zhihu, X, Xiaohongshu, or Douyin.",
  },
  terms: {
    title: "Terms of Service & Refund Policy",
    close: "Close",
    backdrop: "Close terms of service dialog backdrop",
    updated: "Last updated: 2026-11-28",
    sections: [
      {
        heading: "1. License & Device Scope",
        body: "Exscind offers a Free tier and paid Pro plans (90-day Quarterly, 365-day Annual, and one-time V1.x Buyout). Each Pro license activates up to 3 desktop browsers simultaneously, with up to 3 self-service device unbinds every 30 days. One-time buyout licenses grant lifetime access to the V1.x major series, including all V1.x updates and site rule maintenance.",
      },
      {
        heading: "2. Local-First Operation",
        body: "All feed cleanup rules, focus locks, L1 intent checks, and attention ledger data run locally inside your browser. Exscind never collects browsing history, cookies, or account credentials.",
      },
      {
        heading: "3. Refund Policy",
        body: "Full refunds are available within 7 days of purchase if the license key has not been activated, or if a verified technical issue cannot be resolved on a supported desktop browser. Time-limited passes do not auto-renew, and local history remains intact upon expiry.",
      },
      {
        heading: "4. Non-Affiliation Disclaimer",
        body: "Exscind is an independent productivity extension and has no affiliation, sponsorship, or official partnership with Bilibili, YouTube, Zhihu, X, Xiaohongshu, or Douyin. Site layout changes may occasionally require rule updates.",
      },
    ],
    supportLabel: "Customer support: ",
    supportFallback: "Reach support via GitHub Issues or the in-page feedback form.",
  },
  installGuide: {
    title: "Install Exscind (V1.5 Six-Site)",
    lead: "Microsoft Edge Add-ons is live for one-click install with automatic updates. Chrome Web Store is coming soon — load the package manually in about a minute below.",
    edgeStoreBadge: "Microsoft Edge Add-ons · Live",
    edgeStoreTitle: "Using Edge? Install in 1 click from the official store",
    edgeStoreBody:
      "No zip or Developer mode required, with automatic updates. All local capabilities are free right now.",
    edgeStoreCta: "Install on Microsoft Edge Add-ons",
    manualSectionLabel: "Chrome Web Store coming soon · 1-min manual install",
    close: "Close",
    backdrop: "Close the install guide",
    steps: [
      {
        index: "01",
        title: "Download and unzip",
        body: "Use the button below to download the extension package, then unzip it into a folder you can find again.",
      },
      {
        index: "02",
        title: "Load that folder",
        body: "Copy the address for your browser and paste it into the address bar. Turn on Developer mode in the top-right corner. Then click Load unpacked, and select the unzipped folder.",
      },
      {
        index: "03",
        title: "Check that it is there",
        body: "When Exscind shows up in the list, it is ready. Pin it from the puzzle icon in the toolbar so you can find it next time.",
      },
    ],
    copyChrome: "Copy the Chrome extensions page",
    copyEdge: "Copy the Edge extensions page",
    copied: "Copied",
    copyFailed: "Copy did not work. Select the address above and copy it yourself.",
    download: "Download extension package (v1.5.0 .zip)",
    downloadHint: "The download has started. Unzip it, then load the folder in step 2.",
    backup: "Backup download (GitHub Releases)",
    shaLabel: "Checksum",
    copySha: "Copy checksum",
    unavailable:
      "Trouble downloading? Use the backup link below. Or unzip the package, open the extensions page, and turn on Developer mode in the top-right corner.",
    pricingBetaNotice:
      "All local Pro capabilities are unlocked free in this public build — install directly with no payment.",
    mobileTitle: "You are on a mobile device",
    mobileBody:
      "Chrome/Edge extensions install on desktop browsers. Copy this page link to open it on your computer.",
    copySiteUrl: "Copy website link for desktop",
    copiedSiteUrl: "Website link copied — open it in your desktop browser",
    currentBrowser: "Your browser",
  },
  unbind: {
    title: "Unbind an old device",
    policy: "A license can unbind itself 3 times in 30 days.",
    licenseKey: "License key",
    region: "Region",
    deviceId: "Device id",
    cn: "Mainland China",
    global: "Global",
    submit: "Unbind this device",
    close: "Close",
    backdrop: "Close unbind dialog backdrop",
    offlineNote: "No service URL is configured. This is a local demo. The key stays in this browser.",
    offlineResult: "Nothing was sent. The demo kept this entry on the device.",
    incomplete: "Add the license key, region, and device id.",
    ok: (remaining) => `Unbound. ${remaining} self-service unbinds left in this window.`,
    unavailable: "The service did not return a result this page can read. The license was not changed here.",
    rejected: {
      INVALID_LICENSE: "This license key was not found. Check it and try again.",
      REGION_MISMATCH: "This key does not match the selected region. Switch region and try again.",
      UNKNOWN_DEVICE: "That bound device was not found. It may already be unbound.",
      UNBIND_QUOTA_EXCEEDED: "This key has used all 3 self-service unbinds in 30 days.",
    },
  },
  redeem: {
    title: "Redeem Mianbaoduo Order",
    mbdTab: "Mainland China · Mianbaoduo",
    creemTab: "Global · Creem",
    lead: "Paste your 32-character Mianbaoduo order ID after checkout to claim your unique 3-device Pro license key.",
    creemLead:
      "After paying through Creem, your license key is shown on the confirmation page and sent in your receipt email. Need to look it up or force-sync? Enter your Creem Checkout ID (chk_...).",
    orderIdLabel: "Mianbaoduo order ID (32 alphanumeric characters)",
    orderIdPlaceholder: "e.g. 3faa1cfd5a364d29a5d2aec8606a2fxa",
    checkoutIdLabel: "Creem Checkout ID",
    checkoutIdPlaceholder: "e.g. chk_1234567890abcdef",
    submit: "Verify & Claim License Key",
    creemSubmit: "Look Up Creem License Key",
    submitting: "Verifying order...",
    close: "Close",
    backdrop: "Close order redemption dialog backdrop",
    offlineNote: "No service URL is configured. Order verification is offline.",
    offlineResult: "Service URL missing. Please try again on the live website.",
    invalidOrderId: "Enter the full 32-character Mianbaoduo order ID.",
    invalidCheckoutId: "Enter a valid Creem Checkout ID (for example chk_...).",
    unavailable: "The redemption service is temporarily unavailable. Contact support@exscind.app.",
    successHeading: "Verified. Here is your unique 3-device Pro license key:",
    idempotentHeading: "This order was already redeemed. Your bound Pro license key:",
    copyKey: "Copy key",
    copied: "Copied",
    copyFailed: "Copy failed. Select the license key above and copy it manually.",
    activateSteps: [
      "1. Open the Exscind extension toolbar icon -> Settings -> Edition & Bound Devices.",
      "2. Select Mainland China, paste the license key above, and click Activate.",
      "3. Moving to a new computer? Unbind an old slot directly in Settings or the site footer.",
    ],
    creemActivateSteps: [
      "1. Open the Exscind extension toolbar icon -> Settings -> Edition & Bound Devices.",
      "2. Select Global, paste the license key above, and click Activate.",
      "3. Moving to a new computer? Unbind an old slot directly in Settings or the site footer.",
    ],
    rejected: {
      PAYLOAD_REJECTED: "Invalid ID format. Check your entry and try again.",
      BILLING_NOT_ACTIVE: "Redemption is not active right now. Please try again shortly.",
      REDEEM_NOT_CONFIGURED: "Order verification is not configured yet. Contact support@exscind.app.",
      UPSTREAM_UNAVAILABLE: "Could not reach order verification. Retry in a few seconds.",
      ORDER_NOT_FOUND: "That order ID was not found. Double-check the ID and retry.",
      ORDER_NOT_PAID: "This order is unpaid or refunded and cannot be redeemed.",
      ORDER_MISMATCH: "Order amount or product does not match Exscind Pro. Contact support@exscind.app.",
      OUT_OF_STOCK: "License key stock is temporarily exhausted. Contact support@exscind.app.",
      LICENSE_REVOKED: "This order's license key has been disabled following a refund or dispute.",
    },
  },
} as const satisfies LandingCopy;

export const landingCopy = {
  "zh-CN": zhCN,
  "en-US": enUS,
} as const satisfies Record<CopyLocale, LandingCopy>;

export function landingFor(locale: CopyLocale): LandingCopy {
  switch (locale) {
    case "zh-CN":
      return landingCopy["zh-CN"];
    case "en-US":
      return landingCopy["en-US"];
    default: {
      const unexpected: never = locale;
      throw new Error(`Unknown locale: ${String(unexpected)}`);
    }
  }
}

export const priceTable = {
  cn: {
    free: "¥0",
    quarterly: "¥19.9/季",
    annual: "¥59/年",
    early: "¥99",
    regular: "¥149",
    perDay: "¥0.16",
  },
  global: {
    free: "$0",
    quarterly: "$9.9/qtr",
    annual: "$24/yr",
    early: "$39",
    regular: "$59",
    perDay: "$0.07",
  },
} as const satisfies Record<
  LicenseRegion,
  {
    readonly free: string;
    readonly quarterly: string;
    readonly annual: string;
    readonly early: string;
    readonly regular: string;
    readonly perDay: string;
  }
>;

export interface PriceColumn {
  readonly free: string;
  readonly quarterly: string;
  readonly annual: string;
  readonly early: string;
  readonly regular: string;
  readonly perDay: string;
  readonly annualNote: string;
}

export function pricesFor(region: LicenseRegion, locale: CopyLocale = "zh-CN"): PriceColumn {
  switch (region) {
    case "cn":
      return locale === "en-US"
        ? {
            ...priceTable.cn,
            quarterly: "¥19.9/qtr",
            annual: "¥59/yr",
            annualNote: "~¥4.9/mo · 3 devices · save 26% vs quarterly",
          }
        : {
            ...priceTable.cn,
            annualNote: "约 ¥4.9/月 · 3 台设备 · 较季卡省 26%",
          };
    case "global":
      return locale === "en-US"
        ? {
            ...priceTable.global,
            annualNote: "~$2.00/mo · 3 devices · save 39% vs quarterly",
          }
        : {
            ...priceTable.global,
            annualNote: "约 $2.0/月 · 3 台设备 · 较季卡省 39%",
          };
    default: {
      const unexpected: never = region;
      throw new Error(`Unknown region: ${String(unexpected)}`);
    }
  }
}

export const REPO_URL = "https://github.com/ouyangzhuowu-afk/Exscind";
