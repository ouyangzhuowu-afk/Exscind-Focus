import type { CopyLocale, LicenseRegion, LicenseUnbindErrorCode } from "@aegis/core";

export interface FeedCardCopy {
  readonly title: string;
  readonly meta: string;
  readonly badge: string;
}

export interface SiteCopy {
  readonly tab: string;
  readonly search: string;
  readonly subsTitle: string;
  readonly subs: readonly [string, string, string, string];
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
}

export interface LandingCopy {
  readonly beta: {
    readonly label: string;
  };
  readonly nav: {
    readonly sandbox: string;
    readonly method: string;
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
    readonly unbind: string;
    readonly github: string;
    readonly contact: string;
  };
  readonly installGuide: {
    readonly title: string;
    readonly lead: string;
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
}

const zhCN = {
  beta: {
    label: "V1.0 · 全部本地能力免费使用",
  },
  nav: {
    sandbox: "交互沙盒",
    method: "工作原理",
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
    trapsOff: "检测到 14 处算法诱饵（推荐流 · 热搜 · 自动连播）",
    trapsOn: "已剔除 14 处算法诱饵 · 首帧 0ms 零闪烁 · 0 字节数据上传",
    bilibili: {
      tab: "B 站首页",
      search: "搜索视频、番剧或 UP 主",
      subsTitle: "已关注",
      subs: ["已关注动态", "收藏夹", "稍后再看", "历史记录"],
      bookmarks: "收藏",
      cards: [
        { title: "今晚必看混剪", meta: "128.4 万播放", badge: "爆" },
        { title: "下一条已经排好", meta: "自动连播", badge: "连播" },
        { title: "全站正在热议", meta: "热榜", badge: "热榜 TOP1" },
        { title: "根据昨晚的观看", meta: "推荐", badge: "猜你喜欢" },
        { title: "你可能还想看", meta: "推荐流", badge: "为你推荐" },
        { title: "播完自动切下一条", meta: "连播", badge: "自动连播" },
      ],
      trendingTitle: "热搜",
      trending: ["全站热榜", "正在直播", "猜你想搜", "分区推荐", "相关热词"],
      notices: "通知 12",
    },
    youtube: {
      tab: "YouTube 首页",
      search: "搜索视频或频道",
      subsTitle: "订阅",
      subs: ["订阅内容", "观看历史", "稍后观看", "播放列表"],
      bookmarks: "稍后观看",
      cards: [
        { title: "为你推荐的混剪", meta: "210 万次观看", badge: "爆" },
        { title: "下一条自动播放", meta: "自动连播", badge: "连播" },
        { title: "今天的趋势第一", meta: "热榜", badge: "热榜 TOP1" },
        { title: "因为你看过同类", meta: "推荐", badge: "猜你喜欢" },
        { title: "短视频架", meta: "推荐流", badge: "为你推荐" },
        { title: "片尾继续播放", meta: "连播", badge: "自动连播" },
      ],
      trendingTitle: "热搜",
      trending: ["趋势视频", "Shorts 架", "为你推荐", "其他人也在看", "热门话题"],
      notices: "通知 9",
    },
    x: {
      tab: "X 时间线",
      search: "搜索帖子",
      subsTitle: "关注",
      subs: ["正在关注", "Lists", "发帖", "关注时间线"],
      bookmarks: "书签",
      cards: [
        { title: "为你推荐的帖子", meta: "1.2 万转发", badge: "爆" },
        { title: "接着看更多", meta: "自动连播", badge: "连播" },
        { title: "正在发生的第一名", meta: "趋势", badge: "热榜 TOP1" },
        { title: "你可能喜欢的账号", meta: "推荐关注", badge: "猜你喜欢" },
        { title: "算法时间线", meta: "为你推荐", badge: "为你推荐" },
        { title: "更多类似帖子", meta: "连播", badge: "自动连播" },
      ],
      trendingTitle: "热搜",
      trending: ["趋势", "推荐关注", "热门话题", "为你推荐", "正在发生"],
      notices: "通知 6",
    },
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
      trending: ["效率神器推荐", "周末去哪儿玩", "平价好物合集", "极简桌面清单", "今日热门笔记"],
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
      trending: ["今日爆款挑战合集", "热搜榜实时第 1 名", "热门直播广场", "你可能认识的人", "无限下拉下一条"],
      notices: "推荐瀑布流与滚轮切集连播已锁定",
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
      "预编译样式在 document_start 静态注入。路由写在 data-aegis-site 与 data-aegis-route 上，推荐流不会先闪一帧再消失。",
    localTitle: "100% 本地优先零上传",
    localBody:
      "页面净化、专注锁、L1 意图判定和注意力账本都在设备上完成。浏览记录、专注目标与 50/150 字原文不离开设备。",
    allowed: "允许",
    forbidden: "禁止",
    allowedRows: [
      "只读规则 JSON。不携带浏览或行为数据。",
      "激活校验只发送授权码或补差码，以及匿名设备哈希。",
      "远程 BYOK 默认关闭。确认后只发送专注目标、去掉查询参数的域名与路径、title、meta description，以及不超过 500 字的首屏摘要。",
      "暂停反馈默认不勾选。确认后仅 { domain, pageType, ruleId, ruleVersion, event: temp_pause, dayBucket }。",
      "Pro+ 加密同步仅在登录、绑定并完成端到端初始化后发送规则、排期、锁定状态、通行证余量与按日聚合统计。",
    ],
    forbiddenRows: [
      "浏览记录、页面正文、50/150 字原文。",
      "Cookie、登录态、URL 参数、表单、历史、跨页上下文、完整 HTML。",
      "完整 URL、同步中的页面标题与内容、具体内容 ID、用户 ID、设备指纹原文。",
    ],
    rulesTitle: "纯 JSON 声明式规则",
    rulesBody:
      "规则包是 JSON Schema v1，只有声明式 CSS 选择器、路由正则和元信息，没有远程脚本，符合 Chrome Web Store MV3。同一 (ruleId, ruleVersion) 在 24 小时内累计 10 个不同 dayBucket 时自动熔断为 degraded，发布新 ruleVersion 后恢复。",
  },
  pricing: {
    eyebrow: "PPP",
    title: "价格写在明处。",
    betaLead: "当前全部本地能力均可免费使用。以下是完整版本定价方案，暂未开启在线支付。",
    regionLabel: "计价地区",
    cn: "中国大陆（¥ 微信/支付宝发卡）",
    global: "Global（$ Lemon Squeezy）",
    calcLabel: "每天大约被推荐流偷走多少小时？",
    calcResult: (hours, days) => `每年流失 ${hours} 小时（约 ${days} 个整天）`,
    calcAnchor: (perDay) => `Pro 早鸟首年折合每天仅 ${perDay}`,
    forever: "永久免费",
    freeName: "免费",
    freeCta: "免费使用基础版",
    freeFeatures: [
      "六站首页首帧 0ms 零闪烁净化",
      "基础定时锁：单次最长 60 分钟，15 秒倒计时解锁",
      "每日 1 次 L1 意图防火墙体验",
      "近 7 天本地注意力账本",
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
    proBadge: "限时早鸟",
    early: "早鸟买断",
    regular: "正式原价",
    devices: "3 台设备",
    proAnchor: "不到两年年费，永久拥有",
    buyoutNote: "一次买断 · 3 台设备 · 含 V1.x 全部更新",
    proCta: "锁定早鸟买断",
    proFeatures: [
      "六站全场景深度净化（首页 / 专题分区 / 侧边栏 / 搜索 / 导航）",
      "完整多时段专注排期（工作日 / 深夜自动锁）",
      "50/150 字阶梯高摩擦解锁 + 60 秒冷静期 + 每月 2 张通行证",
      "无限次 L1 意图防火墙 + BYOK 与自定义规则",
      "终身本地注意力账本与 3 台设备自助迁移",
    ],
  },
  footer: {
    guide: "使用指南",
    privacy: "隐私白皮书",
    unbind: "自助解绑旧设备",
    github: "GitHub / 更新日志",
    contact: "联系反馈",
  },
  installGuide: {
    title: "安装 Exscind 剔刃（V1.4 六站版）",
    lead: "Chrome 与 Edge 商店审核前，通过开发者模式 1 分钟即可安装，全部本地功能免费使用。",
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
    download: "下载安装包（v1.4.0 .zip）",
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
} as const satisfies LandingCopy;

const enUS = {
  beta: {
    label: "V1.0 · All local capabilities are free to use",
  },
  nav: {
    sandbox: "Sandbox",
    method: "How it works",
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
      "Exscind (剔刃) does not block the site. It removes the algorithmic layer: flicker-free cleanup on six sites, a stepped focus lock, and a local-first default.",
    install: "Install free (Chrome / Edge)",
    focus: "Try the late-night high-friction focus lock",
    statusSites: "6 Sites Ready",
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
    trapsOff: "14 algorithmic traps in view (feed · trends · autoplay)",
    trapsOn: "14 algorithmic traps stripped · 0ms flicker · 0 bytes uploaded",
    bilibili: {
      tab: "Bilibili home",
      search: "Search videos, series, or uploaders",
      subsTitle: "Following",
      subs: ["Following feed", "Favorites", "Watch later", "History"],
      bookmarks: "Favorites",
      cards: [
        { title: "A loud mix for tonight", meta: "1.28M views", badge: "Hot" },
        { title: "The next one is queued", meta: "Autoplay", badge: "Autoplay" },
        { title: "What the whole site is watching", meta: "Chart", badge: "Top trend" },
        { title: "Based on last night", meta: "Suggested", badge: "For you" },
        { title: "You might also want", meta: "Feed", badge: "Recommended" },
        { title: "It rolls into the next video", meta: "Autoplay", badge: "Up next" },
      ],
      trendingTitle: "Trends",
      trending: ["Site chart", "Live now", "Suggested search", "Category picks", "Related terms"],
      notices: "Alerts 12",
    },
    youtube: {
      tab: "YouTube home",
      search: "Search videos or channels",
      subsTitle: "Subscriptions",
      subs: ["Subscriptions", "History", "Watch later", "Playlists"],
      bookmarks: "Watch later",
      cards: [
        { title: "A mix picked for you", meta: "2.1M views", badge: "Hot" },
        { title: "Next video starts itself", meta: "Autoplay", badge: "Autoplay" },
        { title: "Today's first trend", meta: "Chart", badge: "Top trend" },
        { title: "Because you watched this kind", meta: "Suggested", badge: "For you" },
        { title: "Shorts shelf", meta: "Feed", badge: "Recommended" },
        { title: "End screen keeps playing", meta: "Autoplay", badge: "Up next" },
      ],
      trendingTitle: "Trends",
      trending: ["Trending videos", "Shorts shelf", "Recommended", "Others also watched", "Topics"],
      notices: "Alerts 9",
    },
    x: {
      tab: "X timeline",
      search: "Search posts",
      subsTitle: "Following",
      subs: ["Following", "Lists", "Post", "Following timeline"],
      bookmarks: "Bookmarks",
      cards: [
        { title: "A post picked for you", meta: "12k reposts", badge: "Hot" },
        { title: "Keep going", meta: "Autoplay", badge: "Autoplay" },
        { title: "What is happening, first", meta: "Trend", badge: "Top trend" },
        { title: "Accounts you may like", meta: "Follow suggestions", badge: "For you" },
        { title: "Algorithmic timeline", meta: "For you", badge: "Recommended" },
        { title: "More posts like this", meta: "Autoplay", badge: "Up next" },
      ],
      trendingTitle: "Trends",
      trending: ["Trends", "Who to follow", "Topics", "For you", "Happening now"],
      notices: "Alerts 6",
    },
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
      trending: ["Desk Setup", "Weekend Trip", "Productivity", "Minimalist Gear", "Today's Viral Notes"],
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
      trending: ["Trending challenge mix", "Live Hot Rank #1", "Live Square Hall", "Suggested creators", "Infinite scroll next clip"],
      notices: "Feed silenced & wheel/key switching locked",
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
    sheetNote: "Try typing “啊啊啊啊”, or the same short phrase twice. Repeats drop out of the count as you write.",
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
      "Compiled CSS is injected at document_start. The route is written to data-aegis-site and data-aegis-route, so the recommended feed never paints and then vanishes.",
    localTitle: "100% local-first, nothing uploaded",
    localBody:
      "Cleanup, the focus lock, L1 intent, and the attention ledger run on the device. History, the focus goal, and the 50/150-word text never leave it.",
    allowed: "Allowed",
    forbidden: "Not sent",
    allowedRows: [
      "Read-only rules JSON. No browsing or behavior data.",
      "Activation sends the license or upgrade code, plus an anonymous device hash.",
      "Remote BYOK stays off until you confirm. Then it may send the goal, host and path without the query, title, meta description, and a first-screen excerpt of at most 500 characters.",
      "Pause feedback is unchecked by default. If you opt in: { domain, pageType, ruleId, ruleVersion, event: temp_pause, dayBucket }.",
      "Pro+ encrypted sync, after sign-in and key setup, sends rules, schedules, lock state, pass balance, and daily aggregates.",
    ],
    forbiddenRows: [
      "Browsing history, page body, and the 50/150-word text.",
      "Cookies, session, URL parameters, forms, history, cross-page context, and full HTML.",
      "Full URLs, synced titles and content, content IDs, user IDs, and raw device fingerprints.",
    ],
    rulesTitle: "Declarative JSON rules",
    rulesBody:
      "Rule packs are JSON Schema v1: CSS selectors, route patterns, and metadata. No remote script, which is what Manifest V3 asks of the Chrome Web Store. Ten distinct dayBuckets for the same (ruleId, ruleVersion) inside 24 hours mark that rule degraded. A new ruleVersion clears it.",
  },
  pricing: {
    eyebrow: "PPP",
    title: "The price is on the page.",
    betaLead: "All local capabilities are free to use right now. Full release pricing is listed below; online checkout is not open yet.",
    regionLabel: "Currency region",
    cn: "Mainland China (¥ WeChat / Alipay)",
    global: "Global ($ Lemon Squeezy)",
    calcLabel: "Hours lost to feeds each day?",
    calcResult: (hours, days) => `${hours} hours lost/year (~${days} full days)`,
    calcAnchor: (perDay) => `Early-bird Pro works out to ${perDay}/day in year 1`,
    forever: "Free forever",
    freeName: "Free",
    freeCta: "Start with Free",
    freeFeatures: [
      "0ms flicker-free home feed cleanup across six sites",
      "Basic focus lock: up to 60 min with a 15-second cooldown",
      "1 daily L1 intent firewall session",
      "7-day local attention ledger",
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
    proBadge: "EARLY BIRD",
    early: "Early bird",
    regular: "Regular",
    devices: "3 devices",
    proAnchor: "Less than 2 years of Pro — yours forever",
    buyoutNote: "One-time buyout · 3 devices · all V1.x updates",
    proCta: "Lock in Early-Bird Buyout",
    proFeatures: [
      "Full-route cleanup across 6 sites (home / sections / sidebar / search / nav)",
      "Full multi-window focus schedules (workdays / late-night lock)",
      "50/150-word stepped unlock + 60s cooldown + 2 passes/month",
      "Unlimited L1 intent firewall + BYOK & custom rules",
      "Lifetime local attention ledger & 3-device self-unbind",
    ],
  },
  footer: {
    guide: "User Guide",
    privacy: "Privacy notes",
    unbind: "Unbind an old device",
    github: "GitHub / changelog",
    contact: "Feedback",
  },
  installGuide: {
    title: "Install Exscind (V1.4 Six-Site)",
    lead: "Before Chrome and Edge store review completes, install in about a minute. Every local feature is free to use.",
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
    download: "Download extension package (v1.4.0 .zip)",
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
    perDay: "¥0.27",
  },
  global: {
    free: "$0",
    quarterly: "$6.9/qtr",
    annual: "$19/yr",
    early: "$29",
    regular: "$49",
    perDay: "$0.08",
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
}

export function pricesFor(region: LicenseRegion): PriceColumn {
  switch (region) {
    case "cn":
      return priceTable.cn;
    case "global":
      return priceTable.global;
    default: {
      const unexpected: never = region;
      throw new Error(`Unknown region: ${String(unexpected)}`);
    }
  }
}

export const REPO_URL = "https://github.com/ouyangzhuowu-afk/Exscind";
