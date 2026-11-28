import type {
  CopyLocale,
  LicensePlanCode,
  LicenseTier,
  RuleCategory,
  SiteId,
} from "@aegis/core";
import { PUBLIC_BETA_LABEL_EN, PUBLIC_BETA_LABEL_ZH } from "./release";

export function siteName(site: SiteId, locale: CopyLocale): string {
  if (locale === "en-US") {
    switch (site) {
      case "bilibili":
        return "Bilibili";
      case "youtube":
        return "YouTube";
      case "zhihu":
        return "Zhihu";
      case "x":
        return "X";
      case "xiaohongshu":
        return "Xiaohongshu";
      case "douyin":
        return "Douyin";
    }
  }
  switch (site) {
    case "bilibili":
      return "B站";
    case "youtube":
      return "YouTube";
    case "zhihu":
      return "知乎";
    case "x":
      return "X";
    case "xiaohongshu":
      return "小红书";
    case "douyin":
      return "抖音";
  }
}

export function deviceDisplayLabel(label: string, locale: CopyLocale): string {
  if (locale === "en-US") {
    return label === "本机" || label.trim().length === 0 ? "This device" : label;
  }
  return label === "This device" || label.trim().length === 0 ? "本机" : label;
}

export interface SiteMetaText {
  readonly name: string;
  readonly domain: string;
}

export interface SceneMetaText {
  readonly title: string;
  readonly desc: string;
  readonly hides: string;
  readonly keeps: string;
}

export interface ExtensionCopy {
  readonly common: {
    readonly wordmarkAria: string;
    readonly brandSub: string;
    readonly switchToLocaleLabel: string;
    readonly switchButtonText: string;
    readonly fallbackError: string;
    readonly retry: string;
    readonly betaLabelZh: string;
    readonly betaLabelEn: string;
  };
  readonly popup: {
    readonly documentTitle: string;
    readonly loadingTitle: string;
    readonly loadingBody: string;
    readonly failedTitle: string;
    readonly failedBody: string;
    readonly capsuleDefaultSilent: string;
    readonly capsulePaused: (site: string) => string;
    readonly capsuleActive: (site: string) => string;
    readonly capsuleSilent: (site: string) => string;
    readonly themeToDark: string;
    readonly themeToLight: string;
    readonly statusReady: string;
    readonly purifyHeading: string;
    readonly purifySubline: (hiddenCount: number) => string;
    readonly platformMatrixLabel: (enabled: number, total: number) => string;
    readonly freeMatrixLabel: (active: number, max: number) => string;
    readonly trialBadge: (days: number) => string;
    readonly customizeScenes: string;
    readonly platformGroupAria: string;
    readonly lockedControlHint: string;
    readonly lockKicker: string;
    readonly lockHeading: string;
    readonly durationAria: string;
    readonly startLock: string;
    readonly intentKicker: string;
    readonly intentHeading: string;
    readonly intentMinutes: (mins: number) => string;
    readonly intentOngoingHint: string;
    readonly intentEnd: string;
    readonly intentStartAria: string;
    readonly footerFeedbackAria: string;
    readonly footerLedgerAria: string;
    readonly footerSettingsAria: string;
  };
  readonly guard: {
    readonly documentTitle: string;
    readonly fallbackError: string;
    readonly releasedTitle: string;
    readonly releasedBodyPrefix: string;
    readonly releasedBodySuffix: string;
    readonly closePage: string;
    readonly remainingFocus: (hms: string) => string;
    readonly nowIs: (clock: string) => string;
    readonly idleNotice: string;
    readonly tamperPassHint: string;
    readonly passConfirmText: (remainingAfter: number) => string;
    readonly passCancel: string;
    readonly passConfirmBtn: string;
    readonly essayAria: string;
    readonly holdHint: string;
    readonly targetSiteLabel: (site: string) => string;
  };
  readonly onboarding: {
    readonly documentTitle: string;
    readonly pickSitesHeading: string;
    readonly sites: readonly { id: SiteId; name: string; keeps: string }[];
    readonly dailyHoursPrompt: string;
    readonly annualLostSummary: (hours: number, days: string) => string;
    readonly previewHeading: string;
    readonly previewKeepText: string;
    readonly previewToggleAria: string;
    readonly previewChips: readonly string[];
    readonly previewOnLine: string;
    readonly previewOffLine: string;
    readonly step3Heading: string;
    readonly prevStep: string;
    readonly nextStep: string;
    readonly finishStep: string;
  };
  readonly options: {
    readonly documentTitle: string;
    readonly loadingTitle: string;
    readonly loadingBody: string;
    readonly failedTitle: string;
    readonly failedBody: string;
    readonly navAria: string;
    readonly nav: {
      readonly sites: string;
      readonly ledger: string;
      readonly schedule: string;
      readonly intent: string;
      readonly license: string;
      readonly privacy: string;
      readonly feedback: string;
      readonly guide: string;
    };
    readonly siteLabels: Record<SiteId, SiteMetaText>;
    readonly scenes: Record<RuleCategory, SceneMetaText>;
    readonly sitesSectionAria: string;
    readonly sitesTitle: string;
    readonly sitesDesc: string;
    readonly sitesFreeNote: (max: number) => string;
    readonly sitesLockedNote: string;
    readonly sitesTabsAria: string;
    readonly siteMasterTitle: (site: string) => string;
    readonly siteMasterDesc: (site: string) => string;
    readonly siteMasterAria: (site: string) => string;
    readonly ledgerDesc: string;
    readonly ledgerFocus7d: string;
    readonly ledgerMinuteUnit: string;
    readonly ledgerResisted: string;
    readonly ledgerCountUnit: string;
    readonly ledgerStreak: string;
    readonly ledgerDayUnit: string;
    readonly ledgerStreakExempt: (used: number) => string;
    readonly ledgerWeekTitle: string;
    readonly ledgerWeekMeta: (avgMins: number, totalHidden: number) => string;
    readonly ledgerBarsAria: string;
    readonly ledgerBarTitle: (date: string, mins: number, resisted: number) => string;
    readonly ledgerBarToday: string;
    readonly ledgerBarWeekdays: readonly [string, string, string, string, string, string, string];
    readonly ledgerWeeklyShare: string;
    readonly ledgerCopyShare: string;
    readonly ledgerCopiedShare: string;
    readonly ledgerShareText: (focusMins: number, resisted: number, streakDays: number, base: string) => string;
    readonly ledgerExportRow: string;
    readonly ledgerUnlockPro: string;
    readonly scheduleAria: string;
    readonly scheduleTitle: string;
    readonly scheduleDesc: string;
    readonly scheduleFreeNote: string;
    readonly scheduleEmptyHint: string;
    readonly schedulePresetWorkday: string;
    readonly schedulePresetNight: string;
    readonly scheduleRepeatDays: string;
    readonly scheduleWeekdays: readonly { id: 0 | 1 | 2 | 3 | 4 | 5 | 6; label: string }[];
    readonly scheduleStartLabel: string;
    readonly scheduleEndLabel: string;
    readonly scheduleSaveEdit: string;
    readonly scheduleAdd: string;
    readonly scheduleCancelEdit: string;
    readonly scheduleActiveTag: string;
    readonly scheduleEnabledTag: string;
    readonly scheduleDisabledTag: string;
    readonly scheduleToggleAria: (id: string) => string;
    readonly scheduleEdit: string;
    readonly scheduleDelete: string;
    readonly scheduleDurationHour: (hours: number) => string;
    readonly scheduleDurationOvernight: (span: string) => string;
    readonly intentTitle: string;
    readonly intentL1Title: string;
    readonly intentL1Desc: string;
    readonly intentL1Badge: string;
    readonly intentL2Title: string;
    readonly intentL2Desc: string;
    readonly intentL2Aria: string;
    readonly intentOllamaNote: string;
    readonly intentConsentText: string;
    readonly intentProviderLabel: string;
    readonly intentProviderOff: string;
    readonly intentProviderOpenai: string;
    readonly intentProviderDeepseek: string;
    readonly intentProviderOllama: string;
    readonly intentEndpointLabel: string;
    readonly intentKeyLabel: string;
    readonly intentSaveBtn: string;
    readonly intentSavedTip: string;
    readonly intentTestBtn: string;
    readonly licenseTitle: string;
    readonly licenseBetaBody: string;
    readonly licenseBetaPricingLink: string;
    readonly licenseTrialBadge: (days: number) => string;
    readonly licenseTrialEnded: string;
    readonly licenseRegionCn: string;
    readonly licenseRegionGlobal: string;
    readonly licenseCodeLabel: string;
    readonly licenseActivateBtn: string;
    readonly licenseTierHeading: string;
    readonly licenseTierName: (tier: LicenseTier) => string;
    readonly licensePlanHeading: string;
    readonly licensePlanName: (planCode: LicensePlanCode | null | undefined) => string;
    readonly licenseValidityHeading: string;
    readonly licenseLifetimeValue: string;
    readonly licenseValidUntil: (date: string) => string;
    readonly licenseGraceBanner: string;
    readonly licenseRefreshBtn: string;
    readonly licenseDevicesHeading: string;
    readonly licenseUnbindsHeading: string;
    readonly licenseCurrentDevice: string;
    readonly licenseUnbindBtn: string;
    readonly privacyTitle: string;
    readonly privacyLead: string;
    readonly privacyDocLink: string;
    readonly privacyWires: readonly string[];
    readonly privacyAllSitesLabel: string;
    readonly privacyAllSitesDone: string;
    readonly privacyAllSitesEnable: string;
    readonly privacyThemeLabel: string;
    readonly privacyThemeModes: { readonly auto: string; readonly light: string; readonly dark: string };
    readonly privacyLanguageLabel: string;
    readonly privacyLanguageOptions: {
      readonly auto: string;
      readonly "zh-CN": string;
      readonly "en-US": string;
    };
    readonly privacySyncLabel: string;
    readonly privacySyncAria: string;
    readonly guideAria: string;
    readonly guideTitle: string;
    readonly guideDesc: string;
    readonly guideCards: readonly {
      readonly id: string;
      readonly title: string;
      readonly desc: string;
      readonly target: "sites" | "schedule" | "intent";
      readonly cta: string;
    }[];
    readonly guideChecklistKicker: string;
    readonly guideChecklistTitle: string;
    readonly guideChecklistDesc: string;
    readonly guideOpenLedger: string;
    readonly guideOpenOnboarding: string;
    readonly guideOpenSite: string;
    readonly feedbackAria: string;
    readonly feedbackTitle: string;
    readonly feedbackDesc: string;
    readonly feedbackKindLabel: string;
    readonly feedbackKindAria: string;
    readonly feedbackKinds: {
      readonly leak: string;
      readonly false_positive: string;
      readonly ux_suggestion: string;
    };
    readonly feedbackSiteLabel: string;
    readonly feedbackSiteAria: string;
    readonly feedbackSiteOther: string;
    readonly feedbackRouteLabel: string;
    readonly feedbackRouteAria: string;
    readonly feedbackMessageLabel: string;
    readonly feedbackMessageAria: string;
    readonly feedbackMessagePlaceholder: string;
    readonly feedbackPreviewPrefix: string;
    readonly feedbackBusy: string;
    readonly feedbackSubmit: string;
    readonly feedbackGithubLink: string;
    readonly feedbackMinLenErr: string;
    readonly feedbackSentOk: (id: string) => string;
    readonly feedbackRateLimited: string;
    readonly feedbackServiceErr: string;
    readonly feedbackNetErr: string;
  };
  readonly portal: {
    readonly badgeAria: string;
    readonly badgeText: string;
    readonly statDefault: string;
    readonly statToday: (hiddenCount: number) => string;
    readonly searchButton: string;
    readonly pauseDefault: string;
    readonly pausePage: string;
    readonly pauseLocked: string;
    readonly scrollToastLive: string;
    readonly scrollToastVideo: string;
    readonly sites: Record<
      SiteId,
      {
        readonly name: string;
        readonly subtitle: string;
        readonly links: readonly { readonly label: string; readonly href: string }[];
      }
    >;
    readonly xhsRedName: string;
    readonly xhsRedSubtitle: string;
    readonly xhsLiveName: string;
    readonly xhsLiveSubtitle: string;
    readonly douyinLiveName: string;
    readonly douyinLiveSubtitle: string;
    readonly douyinPlayletName: string;
    readonly douyinPlayletSubtitle: string;
    readonly douyinGameName: string;
    readonly douyinGameSubtitle: string;
    readonly douyinAiName: string;
    readonly douyinAiSubtitle: string;
    readonly douyinChannelName: string;
    readonly douyinChannelSubtitle: string;
  };
}

const zhExtensionCopy: ExtensionCopy = {
  common: {
    wordmarkAria: "访问 Exscind 剔刃官网",
    brandSub: "剔刃",
    switchToLocaleLabel: "Switch language to English",
    switchButtonText: "EN",
    fallbackError: "操作没有完成，请稍后再试。",
    retry: "重试",
    betaLabelZh: PUBLIC_BETA_LABEL_ZH,
    betaLabelEn: PUBLIC_BETA_LABEL_EN,
  },
  popup: {
    documentTitle: "Exscind 剔刃 — 藏起刷屏推荐与专注锁",
    loadingTitle: "正在唤醒剔刃…",
    loadingBody: "正在读取你电脑上的清理规则和专注状态，不联网。",
    failedTitle: "扩展刚休眠，暂时没连上",
    failedBody: "点一下下方按钮就能重新唤醒它。",
    capsuleDefaultSilent: "当前网页 · 不改动原貌",
    capsulePaused: (site) => `${site} · 临时暂停中`,
    capsuleActive: (site) => `${site} · 推荐已藏起`,
    capsuleSilent: (site) => `${site} · 未开启`,
    themeToDark: "换到深色外观",
    themeToLight: "换到浅色外观",
    statusReady: "全部网站已就绪",
    purifyHeading: "推荐清理",
    purifySubline: (hiddenCount) => `今天藏起 ${hiddenCount} 处推荐 · 不闪屏`,
    platformMatrixLabel: (enabled, total) => `${total} 个网站开关（已开 ${enabled}/${total}）`,
    freeMatrixLabel: (active, max) => `免费任选（${active}/${max}）`,
    trialBadge: (days) => `Pro 试用 ${days} 天`,
    customizeScenes: "细致设置 →",
    platformGroupAria: "网站清理开关",
    lockedControlHint: "专注锁开启期间不能关掉清理",
    lockKicker: "防刷保护",
    lockHeading: "专注锁",
    durationAria: "专注时长",
    startLock: "开启专注锁",
    intentKicker: "这次要做的事",
    intentHeading: "防走神提醒",
    intentMinutes: (mins) => `${mins} 分钟`,
    intentOngoingHint: "护航中 · 随时可结束",
    intentEnd: "结束任务",
    intentStartAria: "开始防走神护航",
    footerFeedbackAria: "快速反馈",
    footerLedgerAria: "我的专注记录",
    footerSettingsAria: "设置",
  },
  guard: {
    documentTitle: "Exscind 剔刃 — 专注解锁冷静期",
    fallbackError: "刚才没有操作成功，请稍后再试。",
    releasedTitle: "已临时放行 10 分钟",
    releasedBodyPrefix: "本次放行将在",
    releasedBodySuffix: "结束，办完正事就可以切回去了。",
    closePage: "关闭这一页",
    remainingFocus: (hms) => `还剩专注 ${hms}`,
    nowIs: (clock) => `现在是 ${clock}。`,
    idleNotice: "现在没有开启中的专注锁。",
    tamperPassHint: "为了防误关，扩展管理页不能用紧急通行证，请写 150 字说明并等待 60 秒。",
    passConfirmText: (remainingAfter) =>
      `确定用掉 1 张紧急通行证吗？本次直接放行 10 分钟，本月还剩 ${remainingAfter} 张`,
    passCancel: "算了",
    passConfirmBtn: "确认放行",
    essayAria: "解锁原因",
    holdHint: "长按 0.8 秒确认",
    targetSiteLabel: (site) => `目标站点：${site}`,
  },
  onboarding: {
    documentTitle: "Exscind 剔刃 — 3 步快速设置",
    pickSitesHeading: "挑选想变干净的网站",
    sites: [
      { id: "bilibili", name: "B 站", keeps: "保留搜索与关注" },
      { id: "youtube", name: "YouTube", keeps: "保留搜索与订阅" },
      { id: "zhihu", name: "知乎", keeps: "保留搜索与关注" },
      { id: "x", name: "X", keeps: "保留搜索与正在关注" },
      { id: "xiaohongshu", name: "小红书", keeps: "保留搜索与收藏" },
      { id: "douyin", name: "抖音", keeps: "保留搜索与关注" },
    ],
    dailyHoursPrompt: "你每天大概会多刷掉几个小时推荐视频？",
    annualLostSummary: (hours, days) => `算下来，每年大约会被推荐刷掉 ${hours} 小时（差不多 ${days} 天）`,
    previewHeading: "打开立刻变安静",
    previewKeepText: "搜索框和订阅都还在",
    previewToggleAria: "试试藏起推荐效果",
    previewChips: ["推荐", "热搜", "连播"],
    previewOnLine: "搜索框和订阅都在，乱七八糟的推荐已经看不到了。",
    previewOffLine: "刷屏推荐还在页面上。",
    step3Heading: "无痕窗口保护与今晚专注锁",
    prevStep: "上一步",
    nextStep: "继续",
    finishStep: "完成设置",
  },
  options: {
    documentTitle: "Exscind 剔刃 — 设置与专注记录",
    loadingTitle: "正在打开设置…",
    loadingBody: "正在读取电脑上的规则和专注记录。",
    failedTitle: "扩展刚休眠，暂时没连上",
    failedBody: "点一下下方按钮重试就好。",
    navAria: "设置菜单",
    nav: {
      sites: "网站清理",
      ledger: "专注记录",
      schedule: "每日定时",
      intent: "防走神提醒",
      license: "激活与设备",
      privacy: "隐私设置",
      feedback: "快速反馈",
      guide: "新手指南",
    },
    siteLabels: {
      bilibili: { name: "B站", domain: "bilibili.com" },
      youtube: { name: "YouTube", domain: "youtube.com" },
      zhihu: { name: "知乎", domain: "zhihu.com" },
      x: { name: "X", domain: "x.com" },
      xiaohongshu: { name: "小红书", domain: "xiaohongshu.com" },
      douyin: { name: "抖音", domain: "douyin.com" },
    },
    scenes: {
      home: {
        title: "首页推荐",
        desc: "藏起首页推荐内容、轮播大图和热榜",
        hides: "藏起：首页推荐 / 热榜",
        keeps: "保留：搜索 / 关注和收藏",
      },
      section: {
        title: "频道与分类页",
        desc: "藏起分区、热门话题与探索页里的推荐列表",
        hides: "藏起：频道推荐",
        keeps: "保留：订阅和正文",
      },
      sidebar: {
        title: "右侧相关推荐",
        desc: "去掉视频和文章旁边的猜你喜欢和广告",
        hides: "藏起：侧栏推荐 / 广告",
        keeps: "保留：播放器和正文",
      },
      search: {
        title: "搜索页干扰",
        desc: "保留搜索框和准确结果，去掉热搜词和广告",
        hides: "藏起：热搜词 / 推广",
        keeps: "保留：搜索框和结果",
      },
      nav: {
        title: "导航红点与诱导按钮",
        desc: "藏起未读红点、直播广场入口和多余发现按钮",
        hides: "藏起：红点 / 娱乐按钮",
        keeps: "保留：常用导航",
      },
    },
    sitesSectionAria: "网站清理",
    sitesTitle: "各网站精细开关",
    sitesDesc: "可以分别控制这 6 个网站要不要清理，以及首页、频道页、侧边栏、搜索、导航红点这 5 个位置，改完立刻生效。",
    sitesFreeNote: (max) =>
      `免费版可任意选 ${max} 个网站永久免费清理首页；侧栏、热搜与抖音防滑走属于 Pro 功能。`,
    sitesLockedNote: "专注锁正在保护中：锁定期内不能关掉已打开的清理开关，需要先解锁才能修改。",
    sitesTabsAria: "选择网站",
    siteMasterTitle: (site) => `${site} 清理总开关`,
    siteMasterDesc: (site) => `关掉之后，打开 ${site} 会恢复平台原本的完整样子。`,
    siteMasterAria: (site) => `${site}清理总开关`,
    ledgerDesc: "全部数据只保存在你这台浏览器里，绝不上传。",
    ledgerFocus7d: "近 7 天专注时间",
    ledgerMinuteUnit: "分钟",
    ledgerResisted: "忍住没点开",
    ledgerCountUnit: "次",
    ledgerStreak: "连续专注天数",
    ledgerDayUnit: "天",
    ledgerStreakExempt: (used) => `每月请假次数 ${used}/1`,
    ledgerWeekTitle: "近 7 天每天专注分布",
    ledgerWeekMeta: (avgMins, totalHidden) => `平均每天 ${avgMins} 分钟 · 累计挡掉 ${totalHidden} 处推荐`,
    ledgerBarsAria: "近 7 天专注分钟数",
    ledgerBarTitle: (date, mins, resisted) => `${date} 专注 ${mins} 分钟 · 挡住 ${resisted} 次`,
    ledgerBarToday: "今天",
    ledgerBarWeekdays: ["周日", "周一", "周二", "周三", "周四", "周五", "周六"],
    ledgerWeeklyShare: "本周专注成绩单",
    ledgerCopyShare: "复制本周成绩单",
    ledgerCopiedShare: "已复制成绩单",
    ledgerShareText: (focusMins, resisted, streakDays, base) =>
      `Exscind 剔刃 · 本周专注成绩单：专注 ${focusMins} 分钟 · 抵御分心 ${resisted} 次 · 连续 ${streakDays} 天 ${base}`,
    ledgerExportRow: "导出数据备份 (CSV · JSON)",
    ledgerUnlockPro: "解锁 Pro 永久保存记录",
    scheduleAria: "专注排期",
    scheduleTitle: "每日定时锁定",
    scheduleDesc: "设好每天固定专注时段，到点自动锁住干扰页面；正在锁定时不能临时删改。",
    scheduleFreeNote: "免费版暂不支持每天定时，但你可以随时手动开最长 60 分钟的专注锁。",
    scheduleEmptyHint: "还没有定时计划。点击下面预设快速添加，或者自定义星期和时间。",
    schedulePresetWorkday: "工作日 09:30–12:00",
    schedulePresetNight: "每晚 23:00–06:00",
    scheduleRepeatDays: "每周哪几天",
    scheduleWeekdays: [
      { id: 0, label: "日" },
      { id: 1, label: "一" },
      { id: 2, label: "二" },
      { id: 3, label: "三" },
      { id: 4, label: "四" },
      { id: 5, label: "五" },
      { id: 6, label: "六" },
    ],
    scheduleStartLabel: "开始时间",
    scheduleEndLabel: "结束时间",
    scheduleSaveEdit: "保存修改",
    scheduleAdd: "添加定时",
    scheduleCancelEdit: "取消",
    scheduleActiveTag: "锁定中",
    scheduleEnabledTag: "已开启",
    scheduleDisabledTag: "已停用",
    scheduleToggleAria: (id) => `开关定时计划 ${id}`,
    scheduleEdit: "修改",
    scheduleDelete: "删除",
    scheduleDurationHour: (hours) => `${hours} 小时`,
    scheduleDurationOvernight: (span) => `跨夜 ${span}`,
    intentTitle: "任务防走神提醒",
    intentL1Title: "内置基础识别（免费）",
    intentL1Desc: "默认已开，不联网。只在本机对照网页标题判断你有没有跑偏。",
    intentL1Badge: "运行中",
    intentL2Title: "接入自己的 AI 帮手（可选 · 进阶）",
    intentL2Desc: "默认关闭。普通用户不用设置！只有你想让大模型帮忙看一眼拿不准的网页时才需填写。",
    intentL2Aria: "外部 AI 帮手",
    intentOllamaNote: "在你的电脑本机运行，网页内容绝不会发给外部服务器。",
    intentConsentText:
      "我了解并同意：外发时只把当前任务目标、不带个人后缀的网址、网页标题和简介以及开头 500 字发给上方接口，绝不发 Cookie、登录密码或浏览历史。",
    intentProviderLabel: "AI 服务类型",
    intentProviderOff: "关闭",
    intentProviderOpenai: "OpenAI 兼容接口",
    intentProviderDeepseek: "DeepSeek",
    intentProviderOllama: "本机 Ollama",
    intentEndpointLabel: "接口地址",
    intentKeyLabel: "密钥",
    intentSaveBtn: "保存边界",
    intentSavedTip: "已保存",
    intentTestBtn: "测试连接",
    licenseTitle: "激活与设备管理",
    licenseBetaBody: "当前全部本地功能都可以免费体验：每日定时、无限次防走神提醒、自定义 AI、终身专注记录和表格导出。",
    licenseBetaPricingLink: "看看 Pro 早鸟买断和年付方案 →",
    licenseTrialBadge: (days) => `7 天免绑卡 Pro 试用中 · 还剩 ${days} 天`,
    licenseTrialEnded: "7 天试用已经结束，你之前的设置和专注记录都完整留着。升级 Pro 即可解锁全部 6 个网站深层清理和每日定时锁定。",
    licenseRegionCn: "中国大陆",
    licenseRegionGlobal: "海外（Global）",
    licenseCodeLabel: "激活码",
    licenseActivateBtn: "激活",
    licenseTierHeading: "当前版本",
    licenseTierName: (tier) => (tier === "pro_ai" ? "Pro AI" : tier === "pro" ? "Pro" : "免费版"),
    licensePlanHeading: "会员方案",
    licensePlanName: (planCode) => {
      switch (planCode) {
        case "pro_quarterly":
          return "Pro 季卡";
        case "pro_annual":
          return "Pro 年付";
        case "pro_lifetime_regular":
          return "Pro 1.x 买断";
        case "pro_lifetime_early":
        default:
          return "Pro 早鸟买断";
      }
    },
    licenseValidityHeading: "到期时间",
    licenseLifetimeValue: "整个 1.x 系列永久可用",
    licenseValidUntil: (date) => `可用到 ${date}`,
    licenseGraceBanner: "会员刚到期，我们还为您多保留了 3 天宽限期；如果刚续费，点一下右边按钮立即刷新。",
    licenseRefreshBtn: "刷新授权状态",
    licenseDevicesHeading: "已绑定设备",
    licenseUnbindsHeading: "30 天可解绑",
    licenseCurrentDevice: "本机",
    licenseUnbindBtn: "解绑旧设备",
    privacyTitle: "隐私设置",
    privacyLead: "你的浏览记录、专注目标和解锁说明默认只留在这台电脑上，绝不外传。下面列出所有可能联网的情况。",
    privacyDocLink: "查看完整隐私说明",
    privacyWires: [
      "检查规则更新时只下载公开的网页隐藏规则，不带走你的任何个人资料。",
      "暂停时是否反馈默认是不勾选的；勾选也只会告诉我们网站和页面位置，不含具体网址和个人身份。",
      "外部 AI 助手默认关闭；本机运行 Ollama 全程不出电脑。",
      "开启加密同步后只同步你的规则、定时计划和统计汇总，绝不上传手写解锁内容。",
    ],
    privacyAllSitesLabel: "对所有网站开启防走神提醒（Pro · 需额外授权）",
    privacyAllSitesDone: "已开启",
    privacyAllSitesEnable: "点此开启权限",
    privacyThemeLabel: "外观颜色",
    privacyThemeModes: { auto: "跟随时间自动切", light: "浅色", dark: "深色" },
    privacyLanguageLabel: "界面语言",
    privacyLanguageOptions: {
      auto: "自动（跟随浏览器）",
      "zh-CN": "简体中文",
      "en-US": "English",
    },
    privacySyncLabel: "Pro+ 加密跨电脑同步",
    privacySyncAria: "Pro+ 云同步",
    guideAria: "新手指南",
    guideTitle: "新人使用指南",
    guideDesc: "3 分钟看懂怎么用：不封死网站，只帮你藏起刷屏推荐，需要专心时用有分量的专注锁护住时间。",
    guideCards: [
      {
        id: "purify",
        title: "1. 六个常用网站打开就干净 · 随时暂停 15 分钟",
        desc: "安装好就能直接用：B 站、YouTube、知乎、X、小红书、抖音打开就把推荐流和热榜藏起，保留搜索框和关注列表。真想看原主页？点弹窗底部的「暂停 15 分钟」就好，到点自动恢复。",
        target: "sites",
        cta: "调整各网站清理开关",
      },
      {
        id: "douyin",
        title: "2. 抖音防连续刷屏 & 防手滑切走",
        desc: "抖音留住顶栏搜索和「关注 / 朋友 / 我的」，把精选、推荐、短剧、小游戏全部收起；在关注、朋友、视频和直播间挡住滚轮和上下键切走视频，评论区依然可以照常上下翻。",
        target: "sites",
        cta: "看看抖音的开关设置",
      },
      {
        id: "lock",
        title: "3. 专注锁、每日定时与 60 秒冷静期",
        desc: "点一下图标就能开 25/45/60 分钟专注锁，也能设每天自动定时锁定。想提前解锁需要写满 50/150 字真实原因并等 60 秒倒计时（切去干别的事会自动暂停）。",
        target: "schedule",
        cta: "设置每日定时",
      },
      {
        id: "intent",
        title: "4. 防走神提醒与专注记录",
        desc: "查资料前在小窗写一句目标，走神刷到娱乐视频时会温和提醒你；所有专注分钟数和统计只留在本地，随时导出备份表格或复制成绩单。",
        target: "intent",
        cta: "看看防走神设置",
      },
    ],
    guideChecklistKicker: "新手必备小贴士",
    guideChecklistTitle: "几步小设置 & 常用入口",
    guideChecklistDesc: "建议首次在浏览器扩展「详情」打开「允许在无痕模式下运行」，并把小图标固定在工具栏上；以后随时可以点这里重看引导或去官网试玩演示。",
    guideOpenLedger: "看我的专注记录",
    guideOpenOnboarding: "重看 3 步引导",
    guideOpenSite: "打开 Exscind 官网",
    feedbackAria: "快速反馈",
    feedbackTitle: "5 秒快速反馈（不传隐私）",
    feedbackDesc: "如果遇到推荐没藏住、正常按钮被挡住了，或者有改进建议，直接在这里留言；不会传你的 Cookie、完整网址或账号。",
    feedbackKindLabel: "问题类型",
    feedbackKindAria: "问题类型",
    feedbackKinds: {
      leak: "没藏干净：还有推荐 / 广告 / 连播",
      false_positive: "藏过头了：正常要用的按钮不见了",
      ux_suggestion: "产品和文字建议",
    },
    feedbackSiteLabel: "所在网站",
    feedbackSiteAria: "所在网站",
    feedbackSiteOther: "其他网站 / 扩展界面本身",
    feedbackRouteLabel: "所在页面位置（不含个人网址）",
    feedbackRouteAria: "所在页面位置",
    feedbackMessageLabel: "具体问题或建议（2–400 字）",
    feedbackMessageAria: "具体问题或建议",
    feedbackMessagePlaceholder: "例如：抖音关注页某个按钮不见了，或者某页面滚轮还能滑到下一条…",
    feedbackPreviewPrefix: "本次只会发送：",
    feedbackBusy: "发送中…",
    feedbackSubmit: "提交反馈",
    feedbackGithubLink: "想贴截图？去 GitHub 提交 →",
    feedbackMinLenErr: "请至少填写 2 个字的简要描述。",
    feedbackSentOk: (id) => `已收到，反馈编号 ${id}`,
    feedbackRateLimited: "提交过于频繁，请 1 小时后再试或前往 GitHub 提交截图。",
    feedbackServiceErr: "暂时未能送达反馈服务，请稍后重试或附截图提交 GitHub Issue。",
    feedbackNetErr: "网络不可用或服务未响应，请稍后重试或通过 GitHub 提交。",
  },
  portal: {
    badgeAria: "访问 Exscind 剔刃官网",
    badgeText: "EXSCIND 剔刃 · 纯净模式",
    statDefault: "推荐区已收起",
    statToday: (hiddenCount) => `今天已挡掉 ${hiddenCount} 处推荐`,
    searchButton: "直接去搜索",
    pauseDefault: "临时看原首页 15 分钟",
    pausePage: "临时看这一页 15 分钟",
    pauseLocked: "专注锁开启中 · 暂时不能暂停",
    scrollToastLive: "当前正在纯净看直播 · 暂不允许上下滑切直播间",
    scrollToastVideo: "已防止手滑切走当前视频（评论区依然可以正常翻看）",
    sites: {
      bilibili: {
        name: "已为你收起 B 站首页推荐",
        subtitle: "首页刷屏推荐、轮播海报与广告都藏好了，顶栏搜索和关注收藏完整保留。",
        links: [
          { label: "关注动态", href: "https://t.bilibili.com/" },
          { label: "我的收藏", href: "https://space.bilibili.com/" },
          { label: "稍后再看", href: "https://www.bilibili.com/watchlater/#/list" },
          { label: "历史记录", href: "https://www.bilibili.com/history" },
        ],
      },
      youtube: {
        name: "已为你收起 YouTube 首页推荐",
        subtitle: "首页视频推荐和 Shorts 已隐藏，搜索框和订阅列表随时可用。",
        links: [
          { label: "订阅内容", href: "/feed/subscriptions" },
          { label: "稍后观看", href: "/playlist?list=WL" },
          { label: "历史记录", href: "/feed/history" },
        ],
      },
      zhihu: {
        name: "已为你收起知乎推荐与热榜",
        subtitle: "首页刷屏回答与热榜话题都藏起来了，留住站内搜索和关注的动态。",
        links: [
          { label: "关注动态", href: "/follow" },
          { label: "我的收藏", href: "/collections" },
          { label: "创作中心", href: "/creator" },
        ],
      },
      x: {
        name: "已为你藏起 X 的推荐信息流",
        subtitle: "「为你推荐」和右侧热搜都收起来了，只留关注时间线、搜索与书签。",
        links: [
          { label: "我的书签", href: "/i/bookmarks" },
          { label: "我的列表", href: "/i/lists" },
          { label: "站内搜索", href: "/search" },
        ],
      },
      xiaohongshu: {
        name: "已为你收起小红书首页推荐",
        subtitle: "首页刷屏推荐和广告卡片已藏好，顶部搜索和收藏夹依然随时可用。",
        links: [
          { label: "我的收藏", href: "/user/profile" },
          { label: "消息通知", href: "/notification" },
          { label: "创作中心", href: "https://creator.xiaohongshu.com/" },
        ],
      },
      douyin: {
        name: "已为你收起抖音刷屏推荐",
        subtitle: "精选、推荐、短剧、小游戏与广告都已静音隐藏，只留搜索、关注、朋友和我的。",
        links: [
          { label: "关注", href: "/follow" },
          { label: "朋友", href: "/friend" },
          { label: "我的", href: "/user/self" },
        ],
      },
    },
    xhsRedName: "已收起小红书视频推荐流",
    xhsRedSubtitle: "推荐刷屏已藏好，顶栏搜索、个人主页、消息和发布入口都能正常点。",
    xhsLiveName: "已收起小红书直播广场",
    xhsLiveSubtitle: "直播推荐页已藏好，顶栏搜索、个人主页、消息和发布入口都能正常点。",
    douyinLiveName: "已收起抖音直播广场",
    douyinLiveSubtitle: "直播广场与声音已收起，你可以直接搜索或点进想看的直播间。",
    douyinPlayletName: "已收起抖音短剧板块",
    douyinPlayletSubtitle: "短剧刷屏内容已静音收起，搜索、关注、朋友和我的依然完整保留。",
    douyinGameName: "已收起抖音小游戏板块",
    douyinGameSubtitle: "小游戏入口已隐藏，搜索、关注、朋友和我的依然完整保留。",
    douyinAiName: "已收起 AI 抖音推荐流",
    douyinAiSubtitle: "AI 抖音娱乐画面已收起，有需要可以直接用顶部搜索栏查内容。",
    douyinChannelName: "已收起抖音频道与放映厅",
    douyinChannelSubtitle: "频道与放映厅推荐已藏好，搜索、关注、朋友和我的依然完整保留。",
  },
};

const enExtensionCopy: ExtensionCopy = {
  common: {
    wordmarkAria: "Visit Exscind website",
    brandSub: "",
    switchToLocaleLabel: "切换为简体中文",
    switchButtonText: "中",
    fallbackError: "Action did not complete. Please try again shortly.",
    retry: "Retry",
    betaLabelZh: PUBLIC_BETA_LABEL_ZH,
    betaLabelEn: PUBLIC_BETA_LABEL_EN,
  },
  popup: {
    documentTitle: "Exscind — Feed Cleaner & Focus Lock",
    loadingTitle: "Waking up Exscind…",
    loadingBody: "Loading your settings and focus state from this device.",
    failedTitle: "Extension just woke up — click to reconnect",
    failedBody: "It went idle in the background for a moment. Click below to reconnect.",
    capsuleDefaultSilent: "This website · Untouched",
    capsulePaused: (site) => `${site} · Paused here`,
    capsuleActive: (site) => `${site} · Feeds hidden`,
    capsuleSilent: (site) => `${site} · Off`,
    themeToDark: "Switch to dark appearance",
    themeToLight: "Switch to light appearance",
    statusReady: "Ready on supported sites",
    purifyHeading: "Feed Cleanup",
    purifySubline: (hiddenCount) => `${hiddenCount} distractions hidden today · no flash`,
    platformMatrixLabel: (enabled, total) => `${total} websites (${enabled}/${total} on)`,
    freeMatrixLabel: (active, max) => `Free picks (${active}/${max} on)`,
    trialBadge: (days) => `Pro trial · ${days}d left`,
    customizeScenes: "Fine-tune →",
    platformGroupAria: "Website cleanup switches",
    lockedControlHint: "Cannot turn off while Focus Lock is running",
    lockKicker: "FOCUS GUARD",
    lockHeading: "Focus Lock",
    durationAria: "Focus duration",
    startLock: "Start Focus Lock",
    intentKicker: "CURRENT GOAL",
    intentHeading: "Stay on Track",
    intentMinutes: (mins) => `${mins} min`,
    intentOngoingHint: "Watching · stop anytime",
    intentEnd: "Finish Goal",
    intentStartAria: "Start focus check-in",
    footerFeedbackAria: "Quick Feedback",
    footerLedgerAria: "Focus History",
    footerSettingsAria: "Settings",
  },
  guard: {
    documentTitle: "Exscind — Calm Unlock Gate",
    fallbackError: "That didn't go through. Please try again shortly.",
    releasedTitle: "Unlocked for 10 minutes",
    releasedBodyPrefix: "This temporary break ends at",
    releasedBodySuffix: ". Finish what you needed and come right back.",
    closePage: "Close this tab",
    remainingFocus: (hms) => `${hms} focus left`,
    nowIs: (clock) => `It is ${clock}.`,
    idleNotice: "No focus lock is running right now.",
    tamperPassHint:
      "Emergency passes are off on the browser extensions page—write 150 characters and wait 60 seconds instead.",
    passConfirmText: (remainingAfter) =>
      `Use 1 emergency pass for a 10-minute unlock? You'll have ${remainingAfter} left this month.`,
    passCancel: "Cancel",
    passConfirmBtn: "Confirm Unlock",
    essayAria: "Unlock reflection",
    holdHint: "Hold 0.8s to confirm",
    targetSiteLabel: (site) => `Target: ${site}`,
  },
  onboarding: {
    documentTitle: "Exscind — 3-Step Quick Setup",
    pickSitesHeading: "Choose which websites to clean up",
    sites: [
      { id: "bilibili", name: "Bilibili", keeps: "Keeps search & subscriptions" },
      { id: "youtube", name: "YouTube", keeps: "Keeps search & subscriptions" },
      { id: "zhihu", name: "Zhihu", keeps: "Keeps search & following" },
      { id: "x", name: "X", keeps: "Keeps search & Following" },
      { id: "xiaohongshu", name: "Xiaohongshu", keeps: "Keeps search & saved notes" },
      { id: "douyin", name: "Douyin", keeps: "Keeps search & following" },
    ],
    dailyHoursPrompt: "Roughly how many hours a day get pulled into endless feeds?",
    annualLostSummary: (hours, days) =>
      `At that pace, distracting feeds eat ~${hours} hours a year (≈ ${days} full days).`,
    previewHeading: "See it get quiet",
    previewKeepText: "Search & subscriptions stay right there",
    previewToggleAria: "Preview Exscind cleanup",
    previewChips: ["For You", "Trending", "Autoplay"],
    previewOnLine: "Search and subscriptions stay intact—the noisy feeds are gone.",
    previewOffLine: "Distracting feeds are still visible.",
    step3Heading: "Private windows & tonight's focus lock",
    prevStep: "Back",
    nextStep: "Continue",
    finishStep: "Finish",
  },
  options: {
    documentTitle: "Exscind — Settings & Focus History",
    loadingTitle: "Loading settings…",
    loadingBody: "Reading your local settings and focus history.",
    failedTitle: "Extension just woke up — click to reconnect",
    failedBody: "It went idle in the background for a moment. Click below to retry.",
    navAria: "Settings menu",
    nav: {
      sites: "Websites",
      ledger: "Focus History",
      schedule: "Daily Schedules",
      intent: "Focus Check-in",
      license: "License & Devices",
      privacy: "Privacy & Controls",
      feedback: "Quick Feedback",
      guide: "Quick Guide",
    },
    siteLabels: {
      bilibili: { name: "Bilibili", domain: "bilibili.com" },
      youtube: { name: "YouTube", domain: "youtube.com" },
      zhihu: { name: "Zhihu", domain: "zhihu.com" },
      x: { name: "X", domain: "x.com" },
      xiaohongshu: { name: "Xiaohongshu", domain: "xiaohongshu.com" },
      douyin: { name: "Douyin", domain: "douyin.com" },
    },
    scenes: {
      home: {
        title: "Home Feed",
        desc: "Hide home recommendation walls, banners, and hot lists",
        hides: "Hides: home feed & hot lists",
        keeps: "Keeps: search & profile",
      },
      section: {
        title: "Channels & Sections",
        desc: "Clean recommendation feeds inside channels, topics, and explore tabs",
        hides: "Hides: channel feeds",
        keeps: "Keeps: subscriptions & content",
      },
      sidebar: {
        title: "Sidebars",
        desc: "Remove related video columns, trending widgets, and ad cards",
        hides: "Hides: sidebar recs & ads",
        keeps: "Keeps: player & outline",
      },
      search: {
        title: "Search Prompts",
        desc: "Keep clean search boxes and results without trending suggestions",
        hides: "Hides: trending search & promos",
        keeps: "Keeps: search & results",
      },
      nav: {
        title: "Badges & Distraction Tabs",
        desc: "Hide unread dots, live-stream tabs, and extra discovery buttons",
        hides: "Hides: red dots & discovery tabs",
        keeps: "Keeps: core navigation",
      },
    },
    sitesSectionAria: "Websites",
    sitesTitle: "Website Cleanup Controls",
    sitesDesc:
      "Turn cleanup on or off for all 6 sites and fine-tune 5 areas on each page. Changes take effect immediately.",
    sitesFreeNote: (max) =>
      `Free keeps unlimited home-feed cleanup on any ${max} websites. Extra areas and Douyin swipe-lock belong to Pro.`,
    sitesLockedNote:
      "Focus Lock is on: enabled websites and switches can't be turned off until you unlock.",
    sitesTabsAria: "Choose website",
    siteMasterTitle: (site) => `${site} Master Switch`,
    siteMasterDesc: (site) =>
      `When turned off, ${site} loads normally with everything shown.`,
    siteMasterAria: (site) => `${site} master switch`,
    ledgerDesc: "Stored 100% inside your browser. Your stats never leave this computer.",
    ledgerFocus7d: "Focus time (7 days)",
    ledgerMinuteUnit: "min",
    ledgerResisted: "Distractions resisted",
    ledgerCountUnit: "",
    ledgerStreak: "Focus streak",
    ledgerDayUnit: "d",
    ledgerStreakExempt: (used) => `Monthly pass day ${used}/1`,
    ledgerWeekTitle: "Last 7 Days · Focus Activity",
    ledgerWeekMeta: (avgMins, totalHidden) =>
      `${avgMins} min/day avg · ${totalHidden} distractions hidden`,
    ledgerBarsAria: "Last 7 days focus minutes",
    ledgerBarTitle: (date, mins, resisted) => `${date}: ${mins} min focus · ${resisted} resisted`,
    ledgerBarToday: "Today",
    ledgerBarWeekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    ledgerWeeklyShare: "Weekly Focus Recap",
    ledgerCopyShare: "Copy Summary",
    ledgerCopiedShare: "Copied",
    ledgerShareText: (focusMins, resisted, streakDays, base) =>
      `Exscind · Weekly Focus: ${focusMins} min focused · ${resisted} impulses resisted · ${streakDays}-day streak ${base}`,
    ledgerExportRow: "Export Backup (CSV · JSON)",
    ledgerUnlockPro: "Unlock Pro Lifetime History",
    scheduleAria: "Focus Schedules",
    scheduleTitle: "Daily Focus Schedules",
    scheduleDesc:
      "Set daily times when distracting websites lock automatically. Active schedules can't be changed mid-session.",
    scheduleFreeNote: "Daily schedules are part of Pro. Free lets you lock manually for up to 60 minutes anytime.",
    scheduleEmptyHint: "No schedules yet. Pick a preset or choose your own days and hours below.",
    schedulePresetWorkday: "Weekdays 09:30–12:00",
    schedulePresetNight: "Nightly 23:00–06:00",
    scheduleRepeatDays: "Days",
    scheduleWeekdays: [
      { id: 0, label: "Sun" },
      { id: 1, label: "Mon" },
      { id: 2, label: "Tue" },
      { id: 3, label: "Wed" },
      { id: 4, label: "Thu" },
      { id: 5, label: "Fri" },
      { id: 6, label: "Sat" },
    ],
    scheduleStartLabel: "Start",
    scheduleEndLabel: "End",
    scheduleSaveEdit: "Save Changes",
    scheduleAdd: "Add Schedule",
    scheduleCancelEdit: "Cancel",
    scheduleActiveTag: "Running now",
    scheduleEnabledTag: "On",
    scheduleDisabledTag: "Off",
    scheduleToggleAria: (id) => `Toggle schedule ${id}`,
    scheduleEdit: "Edit",
    scheduleDelete: "Delete",
    scheduleDurationHour: (hours) => `${hours} hr`,
    scheduleDurationOvernight: (span) => `Overnight ${span}`,
    intentTitle: "Focus Check-in",
    intentL1Title: "Built-in Focus Check (Free)",
    intentL1Desc: "Always on, completely offline. Compares your goal against page titles right inside your browser.",
    intentL1Badge: "Active",
    intentL2Title: "Connect Your Own AI (Optional)",
    intentL2Desc: "Off by default. Leave this off unless you want your own AI to double-check borderline pages.",
    intentL2Aria: "Connect your own AI",
    intentOllamaNote: "Runs right on your computer. Nothing goes over the internet.",
    intentConsentText:
      "I understand: when calling an AI service above, Exscind sends only my current goal, clean page address without personal links, page title, summary, and up to 500 characters of opening text — never cookies, passwords, forms, or browsing history.",
    intentProviderLabel: "AI Service",
    intentProviderOff: "Off",
    intentProviderOpenai: "OpenAI Compatible",
    intentProviderDeepseek: "DeepSeek",
    intentProviderOllama: "Local Ollama",
    intentEndpointLabel: "API Address",
    intentKeyLabel: "API Key",
    intentSaveBtn: "Save Boundaries",
    intentSavedTip: "Saved",
    intentTestBtn: "Test Connection",
    licenseTitle: "License & Devices",
    licenseBetaBody:
      "All local Pro features are free to try right now: daily schedules, unlimited focus check-ins, custom AI, lifetime focus history, and CSV/JSON backups.",
    licenseBetaPricingLink: "View Pro Early-Bird & Annual Plans →",
    licenseTrialBadge: (days) => `7-day free Pro trial · ${days}d left`,
    licenseTrialEnded:
      "Your 7-day trial has ended with all settings and history kept safe. Upgrade to Pro for all 6 sites, extra page cleanups, and daily schedules.",
    licenseRegionCn: "Mainland China",
    licenseRegionGlobal: "Global",
    licenseCodeLabel: "License key",
    licenseActivateBtn: "Activate",
    licenseTierHeading: "Current plan",
    licenseTierName: (tier) => (tier === "pro_ai" ? "Pro AI" : tier === "pro" ? "Pro" : "Free"),
    licensePlanHeading: "Subscription",
    licensePlanName: (planCode) => {
      switch (planCode) {
        case "pro_quarterly":
          return "Pro Quarterly";
        case "pro_annual":
          return "Pro Annual";
        case "pro_lifetime_regular":
          return "Pro V1.x Pass";
        case "pro_lifetime_early":
        default:
          return "Pro Early-Bird Pass";
      }
    },
    licenseValidityHeading: "Valid until",
    licenseLifetimeValue: "All V1.x releases",
    licenseValidUntil: (date) => `Valid until ${date}`,
    licenseGraceBanner:
      "Your subscription ended — you have a 3-day grace period. Just renewed? Refresh status now.",
    licenseRefreshBtn: "Refresh status",
    licenseDevicesHeading: "Active computers",
    licenseUnbindsHeading: "30-day device switches left",
    licenseCurrentDevice: "This computer",
    licenseUnbindBtn: "Remove device",
    privacyTitle: "Privacy & Controls",
    privacyLead:
      "Your browsing history, goals, and unlock notes stay on your computer by default. Below is everything that may go online.",
    privacyDocLink: "Read full privacy details",
    privacyWires: [
      "Rule updates download public hiding lists only—zero browsing or personal data.",
      "Pause feedback is unchecked by default; when checked, it sends only the site and page type—never links or identity.",
      "External AI help is off by default and skips personal URL details; local Ollama runs completely offline.",
      "Encrypted sync (when enabled) syncs only your toggles, schedules, and daily totals—never unlock notes.",
    ],
    privacyAllSitesLabel: "Enable focus check-in on all websites (Pro, extra permission)",
    privacyAllSitesDone: "Enabled",
    privacyAllSitesEnable: "Allow permission",
    privacyThemeLabel: "Appearance",
    privacyThemeModes: { auto: "Auto", light: "Light", dark: "Dark" },
    privacyLanguageLabel: "Language",
    privacyLanguageOptions: {
      auto: "Auto (Follow browser)",
      "zh-CN": "简体中文",
      "en-US": "English",
    },
    privacySyncLabel: "Pro+ Encrypted Sync",
    privacySyncAria: "Pro+ Sync",
    guideAria: "Quick Guide",
    guideTitle: "Quick Start Guide",
    guideDesc:
      "Get started in 3 minutes: keep useful search & creators, hide noisy feeds, and protect your focus time calmly.",
    guideCards: [
      {
        id: "purify",
        title: "1. Six Sites Clean Out of the Box + 15-Min Pause",
        desc: "Covers Bilibili, YouTube, Zhihu, X, Xiaohongshu, and Douyin right away — hiding recommendation feeds while keeping search and subscriptions. Need a quick look? Pause any page for 15 minutes from the popup or clean card.",
        target: "sites",
        cta: "Adjust website switches",
      },
      {
        id: "douyin",
        title: "2. Douyin Clean View & Swipe Lock",
        desc: "Keeps Search, Following, Friends, and Profile while hiding Featured, Recommend, AI Douyin, Playlets, Minigames, and App prompts. Stops accidental mouse wheel or arrow-key video skipping while comments stay scrollable.",
        target: "sites",
        cta: "See Douyin switches",
      },
      {
        id: "lock",
        title: "3. Focus Lock, Daily Schedules & 60s Pause",
        desc: "Start 25/45/60-min locks from the popup or set automatic workday and late-night schedules. Early unlocks ask for 50/150 typed characters and a 60-second pause while the tab stays open.",
        target: "schedule",
        cta: "Set daily schedules",
      },
      {
        id: "intent",
        title: "4. Focus Check-in & Local Focus History",
        desc: "Write down your goal before browsing to get gentle drift reminders. Everything stays inside your browser with easy CSV/JSON backup export anytime.",
        target: "intent",
        cta: "Set up Focus Check-in",
      },
    ],
    guideChecklistKicker: "QUICK CHECKLIST",
    guideChecklistTitle: "Helpful Tips & Shortcuts",
    guideChecklistDesc:
      "Tip: allow Incognito access on your browser extensions page and pin Exscind to your toolbar. You can reopen setup or try the live demo website anytime.",
    guideOpenLedger: "Open Focus History",
    guideOpenOnboarding: "Reopen 3-Step Setup",
    guideOpenSite: "Visit Exscind Website",
    feedbackAria: "Quick Feedback",
    feedbackTitle: "Quick Private Feedback",
    feedbackDesc:
      "See a feed still showing, a needed button hidden, or have a tip? Send a note here — no cookies, personal links, or account info included.",
    feedbackKindLabel: "What happened?",
    feedbackKindAria: "What happened?",
    feedbackKinds: {
      leak: "Missed something: feed / ad still showing",
      false_positive: "Hid too much: a needed button disappeared",
      ux_suggestion: "Feature or wording idea",
    },
    feedbackSiteLabel: "Website",
    feedbackSiteAria: "Website",
    feedbackSiteOther: "Other / Extension UI",
    feedbackRouteLabel: "Page area (no personal link)",
    feedbackRouteAria: "Page area",
    feedbackMessageLabel: "Your note (2–400 chars)",
    feedbackMessageAria: "Your note",
    feedbackMessagePlaceholder:
      "e.g., Playlet tab on Douyin left a blank gap, or wheel scroll still skips on a page…",
    feedbackPreviewPrefix: "Will send only: ",
    feedbackBusy: "Sending…",
    feedbackSubmit: "Send Feedback",
    feedbackGithubLink: "Want to attach a screenshot? Open GitHub →",
    feedbackMinLenErr: "Please enter at least 2 characters describing the issue.",
    feedbackSentOk: (id) => `Thanks! Received (ref: ${id})`,
    feedbackRateLimited: "Too many messages right now. Please try again in an hour or use GitHub.",
    feedbackServiceErr: "Could not reach the feedback service right now. Please retry or use GitHub.",
    feedbackNetErr: "Network unavailable. Please retry or send via GitHub.",
  },
  portal: {
    badgeAria: "Visit Exscind website",
    badgeText: "EXSCIND · CALM MODE",
    statDefault: "Feeds hidden right from load",
    statToday: (hiddenCount) => `${hiddenCount} distractions blocked today`,
    searchButton: "Jump to Search Bar",
    pauseDefault: "Show original feed for 15 min",
    pausePage: "Pause cleanup here for 15 min",
    pauseLocked: "Focus Lock active · pause disabled",
    scrollToastLive: "Clean live room · swipe switching paused while active",
    scrollToastVideo: "Video locked · wheel & arrow skipping disabled (comments still scroll)",
    sites: {
      bilibili: {
        name: "Bilibili Home Feed Hidden",
        subtitle: "Recommendation walls, carousels, and channel promos are hidden. Search and personal links work normally.",
        links: [
          { label: "Following", href: "https://t.bilibili.com/" },
          { label: "Favorites", href: "https://space.bilibili.com/" },
          { label: "Watch Later", href: "https://www.bilibili.com/watchlater/#/list" },
          { label: "History", href: "https://www.bilibili.com/history" },
        ],
      },
      youtube: {
        name: "YouTube Home Feed Hidden",
        subtitle: "Recommended video grids and Shorts are hidden. Search and subscriptions work normally.",
        links: [
          { label: "Subscriptions", href: "/feed/subscriptions" },
          { label: "Watch Later", href: "/playlist?list=WL" },
          { label: "History", href: "/feed/history" },
        ],
      },
      zhihu: {
        name: "Zhihu Feed & Hot List Hidden",
        subtitle: "Recommendation streams and Hot List clutter are hidden. Search and Following stay available.",
        links: [
          { label: "Following", href: "/follow" },
          { label: "Collections", href: "/collections" },
          { label: "Creator Hub", href: "/creator" },
        ],
      },
      x: {
        name: "X “For You” Feed Hidden",
        subtitle: "For You recommendations and right-rail Trends are hidden. Switch to Following or use Search and Bookmarks.",
        links: [
          { label: "Bookmarks", href: "/i/bookmarks" },
          { label: "Lists", href: "/i/lists" },
          { label: "Search", href: "/search" },
        ],
      },
      xiaohongshu: {
        name: "Xiaohongshu Explore Feed Hidden",
        subtitle: "Explore feed and promoted cards are hidden. Search and saved notes stay ready above.",
        links: [
          { label: "Collections", href: "/user/profile" },
          { label: "Notifications", href: "/notification" },
          { label: "Creator Hub", href: "https://creator.xiaohongshu.com/" },
        ],
      },
      douyin: {
        name: "Douyin Feeds Hidden",
        subtitle: "Featured, Recommend, AI Douyin, Playlets, Minigames, and feed ads are muted. Search, Following, Friends, and Profile stay active.",
        links: [
          { label: "Following", href: "/follow" },
          { label: "Friends", href: "/friend" },
          { label: "Profile", href: "/user/self" },
        ],
      },
    },
    xhsRedName: "Xiaohongshu RED Stream Hidden",
    xhsRedSubtitle: "RED video stream is hidden. Search, Profile, Notifications, and Create remain available.",
    xhsLiveName: "Xiaohongshu Live Plaza Hidden",
    xhsLiveSubtitle: "Live grid is hidden. Search, Profile, Notifications, and Create remain available.",
    douyinLiveName: "Douyin Live Plaza Hidden",
    douyinLiveSubtitle: "Live plaza streams are hidden and muted. Search and direct room links stay available.",
    douyinPlayletName: "Douyin Playlets Hidden",
    douyinPlayletSubtitle: "Short-drama streams are hidden and muted. Search, Following, Friends, and Profile stay intact.",
    douyinGameName: "Douyin Minigames Hidden",
    douyinGameSubtitle: "Minigame hubs are hidden. Search, Following, Friends, and Profile stay intact.",
    douyinAiName: "AI Douyin Feed Hidden",
    douyinAiSubtitle: "AI Douyin entertainment feed is hidden. Use the top search bar for deliberate lookups.",
    douyinChannelName: "Douyin Channel Stream Hidden",
    douyinChannelSubtitle: "Channel and theater feeds are hidden. Search, Following, Friends, and Profile stay intact.",
  },
};

export function extensionCopyFor(locale: CopyLocale): ExtensionCopy {
  return locale === "en-US" ? enExtensionCopy : zhExtensionCopy;
}
