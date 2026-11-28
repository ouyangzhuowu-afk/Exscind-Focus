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
    documentTitle: "Exscind 剔刃 — 信息流净化与专注防御",
    loadingTitle: "正在唤醒剔刃…",
    loadingBody: "正在读取本地净化规则与专注状态，不经过任何远程服务器。",
    failedTitle: "扩展后台暂时未响应",
    failedBody: "后台服务刚刚休眠或尚未就绪，点击下方按钮即可重新连接。",
    capsuleDefaultSilent: "当前站点 · 默认静默",
    capsulePaused: (site) => `${site} · 本页暂停`,
    capsuleActive: (site) => `${site} · 净化中`,
    capsuleSilent: (site) => `${site} · 默认静默`,
    themeToDark: "切换深色模式",
    themeToLight: "切换浅色模式",
    statusReady: "全站就绪",
    purifyHeading: "剔刃净化",
    purifySubline: (hiddenCount) => `今日已剔除 ${hiddenCount} 处诱饵 · 0ms 闪烁`,
    platformMatrixLabel: (enabled, total) => `${total} 平台快捷切换（${enabled}/${total}）`,
    freeMatrixLabel: (active, max) => `免费版自选平台（${active}/${max}）`,
    trialBadge: (days) => `Pro 体验 ${days} 天`,
    customizeScenes: "场景细调 →",
    platformGroupAria: "平台净化开关",
    lockedControlHint: "专注锁生效期间不可关闭净化",
    lockKicker: "防沉迷拦截",
    lockHeading: "专注锁",
    durationAria: "专注时长",
    startLock: "开启专注锁",
    intentKicker: "当前意图",
    intentHeading: "意图会话",
    intentMinutes: (mins) => `${mins} 分钟`,
    intentOngoingHint: "持续守护中 · 手动结束",
    intentEnd: "结束会话",
    intentStartAria: "开始意图会话",
    footerFeedbackAria: "体验反馈",
    footerLedgerAria: "注意力账本",
    footerSettingsAria: "设置",
  },
  guard: {
    documentTitle: "Exscind 剔刃 — 专注解锁冷静期",
    fallbackError: "操作没有完成，请稍后再试。",
    releasedTitle: "已临时放行 10 分钟",
    releasedBodyPrefix: "本次放行将于",
    releasedBodySuffix: "结束。你可以继续处理刚才的事。",
    closePage: "关闭此页",
    remainingFocus: (hms) => `剩余专注 ${hms}`,
    nowIs: (clock) => `现在是 ${clock}。`,
    idleNotice: "当前没有生效中的专注锁。",
    tamperPassHint: "防篡改保护页不支持使用通行证，请完成 150 字说明与 60 秒冷静期",
    passConfirmText: (remainingAfter) =>
      `确定用掉 1 张紧急通行证？本次放行 10 分钟，本月还剩 ${remainingAfter} 张`,
    passCancel: "取消",
    passConfirmBtn: "确认放行",
    essayAria: "解锁原因",
    holdHint: "长按 0.8 秒确认",
    targetSiteLabel: (site) => `目标站点：${site}`,
  },
  onboarding: {
    documentTitle: "Exscind 剔刃 — 初次启程引导",
    pickSitesHeading: "选择净化站点",
    sites: [
      { id: "bilibili", name: "B 站", keeps: "保留搜索与订阅" },
      { id: "youtube", name: "YouTube", keeps: "保留搜索与订阅" },
      { id: "zhihu", name: "知乎", keeps: "保留搜索与关注" },
      { id: "x", name: "X", keeps: "保留搜索与正在关注" },
      { id: "xiaohongshu", name: "小红书", keeps: "保留搜索与收藏" },
      { id: "douyin", name: "抖音", keeps: "保留搜索与关注" },
    ],
    dailyHoursPrompt: "每天大约被推荐流偷走多少小时？",
    annualLostSummary: (hours, days) => `按此节奏，每年约被算法偷走 ${hours} 小时（≈ ${days} 天）`,
    previewHeading: "瞬间安静",
    previewKeepText: "搜索与订阅保持可用",
    previewToggleAria: "预览剔刃净化",
    previewChips: ["推荐", "热搜", "连播"],
    previewOnLine: "搜索框与你的订阅都在，其余噪声已移出视野。",
    previewOffLine: "算法噪声仍在视野里。",
    step3Heading: "无痕保护与今晚专注锁",
    prevStep: "上一步",
    nextStep: "继续",
    finishStep: "完成",
  },
  options: {
    documentTitle: "Exscind 剔刃 — 高级设置与账本",
    loadingTitle: "正在加载设置…",
    loadingBody: "正在读取本地规则与注意力账本。",
    failedTitle: "扩展后台暂时未响应",
    failedBody: "后台服务尚未就绪，点击下方按钮重试。",
    navAria: "设置导航",
    nav: {
      sites: "站点净化",
      ledger: "注意力账本",
      schedule: "专注排期",
      intent: "意图防火墙",
      license: "授权与设备",
      privacy: "隐私边界",
      feedback: "体验反馈",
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
        title: "首页信息流",
        desc: "屏蔽首页推荐瀑布流、轮播与热榜",
        hides: "隐藏：推荐流/热榜",
        keeps: "保留：搜索/个人入口",
      },
      section: {
        title: "专题与频道页",
        desc: "净化分区、话题、频道与探索页的推荐流",
        hides: "隐藏：分区推荐",
        keeps: "保留：订阅/正文",
      },
      sidebar: {
        title: "侧边栏推荐",
        desc: "移除详情页右侧相关视频、热议与广告卡片",
        hides: "隐藏：侧栏相关/广告",
        keeps: "保留：播放器/目录",
      },
      search: {
        title: "搜索结果净化",
        desc: "保留搜索框与精准结果，剔除热搜词与干扰",
        hides: "隐藏：热搜/推广",
        keeps: "保留：搜索框/结果",
      },
      nav: {
        title: "导航栏诱饵",
        desc: "隐藏红点角标、热门入口与多余发现按钮",
        hides: "隐藏：发现/直播角标",
        keeps: "保留：核心导航",
      },
    },
    sitesSectionAria: "站点净化",
    sitesTitle: "站点与场景净化",
    sitesDesc: "为 6 大平台独立管理总开关与 5 类页面场景（首页、专题/频道、侧边栏、搜索、导航），修改即时同步生效。",
    sitesFreeNote: (max) =>
      `免费版支持自选任意 ${max} 个平台（无限次首页净化），专题/侧栏/搜索/导航与抖音防滑切属于 Pro。`,
    sitesLockedNote: "专注锁生效中：不可关闭已启用的平台或净化场景，如需调整请先完成临时解锁。",
    sitesTabsAria: "选择平台",
    siteMasterTitle: (site) => `${site} 净化总开关`,
    siteMasterDesc: (site) => `关闭后，${site} 全站将保持原始页面，不再注入任何净化规则。`,
    siteMasterAria: (site) => `${site}净化总开关`,
    ledgerDesc: "100% 本地存储记录，专注数据不离开当前设备。",
    ledgerFocus7d: "近 7 天专注时长",
    ledgerMinuteUnit: "分钟",
    ledgerResisted: "成功抵御冲动",
    ledgerCountUnit: "次",
    ledgerStreak: "连续专注 Streak",
    ledgerDayUnit: "天",
    ledgerStreakExempt: (used) => `断签豁免 ${used}/1`,
    ledgerWeekTitle: "近 7 天专注分布",
    ledgerWeekMeta: (avgMins, totalHidden) => `日均 ${avgMins} 分钟 · 累计屏蔽 ${totalHidden} 处诱饵`,
    ledgerBarsAria: "近 7 天专注分钟",
    ledgerBarTitle: (date, mins, resisted) => `${date} 专注 ${mins} 分钟 · 抵御 ${resisted} 次`,
    ledgerBarToday: "今日",
    ledgerBarWeekdays: ["周日", "周一", "周二", "周三", "周四", "周五", "周六"],
    ledgerWeeklyShare: "本周专注战报",
    ledgerCopyShare: "复制分享战报",
    ledgerCopiedShare: "已复制战报",
    ledgerShareText: (focusMins, resisted, streakDays, base) =>
      `Exscind 剔刃 · 本周专注战报：专注 ${focusMins} 分钟 · 抵御冲动 ${resisted} 次 · 连续专注 ${streakDays} 天 ${base}`,
    ledgerExportRow: "JSON · CSV 导出",
    ledgerUnlockPro: "解锁 Pro 终身账本",
    scheduleAria: "专注排期",
    scheduleTitle: "专注排期",
    scheduleDesc: "设置每日固定专注时间段，到点自动锁止干扰站点；排期生效期间禁止临时修改。",
    scheduleFreeNote: "免费版不支持周期排期，单次专注锁最长 60 分钟。",
    scheduleEmptyHint: "还没有排期。选一个快捷预设，或下方自定义星期与时间段。",
    schedulePresetWorkday: "工作日 09:30–12:00",
    schedulePresetNight: "每晚 23:00–06:00",
    scheduleRepeatDays: "重复星期",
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
    scheduleAdd: "添加排期",
    scheduleCancelEdit: "取消编辑",
    scheduleActiveTag: "生效中",
    scheduleEnabledTag: "已启用",
    scheduleDisabledTag: "已停用",
    scheduleToggleAria: (id) => `启用排期 ${id}`,
    scheduleEdit: "编辑",
    scheduleDelete: "删除",
    scheduleDurationHour: (hours) => `${hours} 小时`,
    scheduleDurationOvernight: (span) => `跨夜 ${span}`,
    intentTitle: "意图防火墙",
    intentL1Title: "L1 本地引擎",
    intentL1Desc: "默认开启，0ms。URL、标题与首屏摘要留在这台设备上。",
    intentL1Badge: "已启用",
    intentL2Title: "L2 远程 BYOK / 本地 Ollama",
    intentL2Desc: "默认关闭。远程端点只在 L1 无法直接判定时调用。",
    intentL2Aria: "远程 BYOK",
    intentOllamaNote: "本地运行，内容不离开这台电脑。",
    intentConsentText:
      "我确认外发字段只包括当前专注目标、去除查询参数的域名与路径、标题、meta description，以及不超过 500 字的首屏纯文本。不发送 Cookie、URL 参数、表单、历史或完整 HTML。",
    intentProviderLabel: "端点",
    intentProviderOff: "关闭",
    intentProviderOpenai: "OpenAI 兼容",
    intentProviderDeepseek: "DeepSeek",
    intentProviderOllama: "本地 Ollama",
    intentEndpointLabel: "地址",
    intentKeyLabel: "密钥",
    intentSaveBtn: "保存边界",
    intentSavedTip: "已保存",
    intentTestBtn: "测试连接",
    licenseTitle: "授权与设备",
    licenseBetaBody: "当前全部本地能力均可免费使用。周期排期、无限次 L1、BYOK、终身账本和导出留在这台设备上。",
    licenseBetaPricingLink: "查看 Pro 早鸟买断与年付方案 →",
    licenseTrialBadge: (days) => `7 天免绑卡 Pro 体验中 · 剩余 ${days} 天`,
    licenseTrialEnded: "7 天体验已结束，你的偏好与历史账本已完整保留；升级 Pro 解锁全部 6 站深度净化与周期专注锁。",
    licenseRegionCn: "中国大陆",
    licenseRegionGlobal: "Global",
    licenseCodeLabel: "激活码",
    licenseActivateBtn: "激活",
    licenseTierHeading: "当前授权层级",
    licenseTierName: (tier) => (tier === "pro_ai" ? "Pro AI" : tier === "pro" ? "Pro" : "免费版"),
    licensePlanHeading: "授权方案",
    licensePlanName: (planCode) => {
      switch (planCode) {
        case "pro_quarterly":
          return "Pro 季卡";
        case "pro_annual":
          return "Pro 年付";
        case "pro_lifetime_regular":
          return "Pro 永久买断";
        case "pro_lifetime_early":
        default:
          return "Pro 早鸟买断";
      }
    },
    licenseValidityHeading: "有效期",
    licenseLifetimeValue: "V1.x 永久有效",
    licenseValidUntil: (date) => `有效期至 ${date}`,
    licenseGraceBanner: "订阅已到期，已为您保留 3 天宽限期；如刚完成自动续费，点此立即刷新状态。",
    licenseRefreshBtn: "刷新授权状态",
    licenseDevicesHeading: "已绑定设备",
    licenseUnbindsHeading: "30 天可解绑",
    licenseCurrentDevice: "本机",
    licenseUnbindBtn: "解绑旧设备",
    privacyTitle: "隐私边界",
    privacyLead: "浏览记录、专注目标与 50/150 字原文默认不离开这台设备。下面只列出可以主动打开的联网口。",
    privacyDocLink: "零上传隐私说明",
    privacyWires: [
      "规则更新仅获取通用样式规则，不携带任何个人身份、浏览历史或账号数据。",
      "临时暂停反馈默认关闭；勾选后仅发送当前站点与页面类型，不包含页面网址、历史或账号。",
      "远程 AI 判定默认关闭，仅发送脱敏摘要；本地 Ollama 全程在你的电脑内运行。",
      "多端同步启用后，只同步你的个人规则、排期与每日汇总统计，不上传解锁反思原文。",
    ],
    privacyAllSitesLabel: "全网净化（Pro，可选主机权限）",
    privacyAllSitesDone: "已选择",
    privacyAllSitesEnable: "启用可选权限",
    privacyThemeLabel: "主题",
    privacyThemeModes: { auto: "自动", light: "日间", dark: "夜间" },
    privacyLanguageLabel: "界面语言",
    privacyLanguageOptions: {
      auto: "自动（跟随浏览器）",
      "zh-CN": "简体中文",
      "en-US": "English",
    },
    privacySyncLabel: "Pro+ 端到端同步",
    privacySyncAria: "Pro+ 同步",
    guideAria: "新手指南",
    guideTitle: "新人使用指南",
    guideDesc: "3 分钟摸清 Exscind 剔刃的核心用法：不封死网站，只把算法噪音移出视野，同时用温和摩擦护住你的注意力。",
    guideCards: [
      {
        id: "purify",
        title: "1. 六站首帧净化与 15 分钟安全阀",
        desc: "已预设覆盖 B 站、YouTube、知乎、X、小红书与抖音：隐藏瀑布流与热榜，保留搜索框与关注入口。需要临时看原页面时，点弹窗底部的「暂停 15 分钟」或静默卡片按钮即可自动恢复。",
        target: "sites",
        cta: "前往站点与场景细调",
      },
      {
        id: "douyin",
        title: "2. 抖音整屏静默 & 防滑切",
        desc: "抖音保留顶部搜索与左侧「关注」「朋友」「我的」，整屏静默并隐藏精选/推荐/AI抖音/短剧/小游戏/下载APP；在关注、朋友、视频与直播间禁止滚轮及方向键翻页，评论与弹幕列表仍可独立滚动。",
        target: "sites",
        cta: "查看抖音场景开关",
      },
      {
        id: "lock",
        title: "3. 专注锁、排期与冷静期",
        desc: "在工具栏弹窗一键开启 25/45/60 分钟专注锁，或在排期面板设置工作日/深夜自动锁定。提前解锁需亲手写完 50/150 字反思并经历 60 秒前台冷静期（切走窗口会暂停计时）。",
        target: "schedule",
        cta: "配置专注排期",
      },
      {
        id: "intent",
        title: "4. 意图防火墙与本地注意力账本",
        desc: "上网前在弹窗写明任务目标，偏离到娱乐内容时会收到温和提醒；所有专注时长、拦截次数与反思仅存于本地，可在账本导出 JSON/CSV 或复制本周战报。",
        target: "intent",
        cta: "设置意图边界",
      },
    ],
    guideChecklistKicker: "ONBOARDING & DOCS",
    guideChecklistTitle: "推荐起步清单 & 快速入口",
    guideChecklistDesc: "首次建议在浏览器扩展「详情」打开「允许在无痕模式下运行」并固定工具栏图标；也可以随时重看引导或前往官网沙盒与文档。",
    guideOpenLedger: "查看注意力账本",
    guideOpenOnboarding: "重新查看 3 步安装引导",
    guideOpenSite: "访问 Exscind 官网",
    feedbackAria: "体验反馈",
    feedbackTitle: "5 秒脱敏体验反馈",
    feedbackDesc: "遇到推荐/广告漏网、正常按钮被误藏或有体验建议，直接在这里提交；不附带 Cookie、完整网址或账号身份。",
    feedbackKindLabel: "问题类型",
    feedbackKindAria: "问题类型",
    feedbackKinds: {
      leak: "漏网：仍有推荐 / 广告 / 翻页",
      false_positive: "误杀：正常功能被隐藏",
      ux_suggestion: "体验建议",
    },
    feedbackSiteLabel: "所属平台",
    feedbackSiteAria: "所属平台",
    feedbackSiteOther: "其他平台 / 扩展自身",
    feedbackRouteLabel: "页面位置（不含网址参数）",
    feedbackRouteAria: "页面路由标识",
    feedbackMessageLabel: "具体表现或建议（2–400 字）",
    feedbackMessageAria: "具体表现或建议",
    feedbackMessagePlaceholder: "例如：抖音左上角“短剧”按钮隐藏后留下空白灰块，或某页滚轮仍可切视频…",
    feedbackPreviewPrefix: "将仅发送：",
    feedbackBusy: "发送中…",
    feedbackSubmit: "提交脱敏反馈",
    feedbackGithubLink: "需附截图？前往 GitHub 模板提交 →",
    feedbackMinLenErr: "请至少填写 2 个字的简要描述。",
    feedbackSentOk: (id) => `已收到，反馈编号 ${id}`,
    feedbackRateLimited: "提交过于频繁，请 1 小时后再试或前往 GitHub 提交截图。",
    feedbackServiceErr: "暂时未能送达反馈服务，请稍后重试或附截图提交 GitHub Issue。",
    feedbackNetErr: "网络不可用或服务未响应，请稍后重试或通过 GitHub 提交。",
  },
  portal: {
    badgeAria: "访问 Exscind 剔刃官网",
    badgeText: "EXSCIND 剔刃 · 静默模式",
    statDefault: "0ms 首帧静默",
    statToday: (hiddenCount) => `今日已挡下 ${hiddenCount} 处诱饵`,
    searchButton: "聚焦站内搜索框",
    pauseDefault: "临时查看原首页 15 分钟",
    pausePage: "临时查看这一页 15 分钟",
    pauseLocked: "专注锁生效中 · 不可暂停",
    scrollToastLive: "已锁定当前直播间 · 净化开启期间禁止滑切其他直播间",
    scrollToastVideo: "已锁定当前视频 · 净化开启期间禁止上下滑切换（可正常滚动评论区）",
    sites: {
      bilibili: {
        name: "B 站首页推荐已静默",
        subtitle: "已为你挡下首页瀑布流、轮播Banner与频道广告，顶栏搜索与个人资产完整保留。",
        links: [
          { label: "关注动态", href: "https://t.bilibili.com/" },
          { label: "我的收藏", href: "https://space.bilibili.com/" },
          { label: "稍后再看", href: "https://www.bilibili.com/watchlater/#/list" },
          { label: "历史记录", href: "https://www.bilibili.com/history" },
        ],
      },
      youtube: {
        name: "YouTube 首页推荐已静默",
        subtitle: "已隐藏首页推荐视频网格与 Shorts，搜索框与订阅频道可直接使用。",
        links: [
          { label: "订阅内容", href: "/feed/subscriptions" },
          { label: "稍后观看", href: "/playlist?list=WL" },
          { label: "历史记录", href: "/feed/history" },
        ],
      },
      zhihu: {
        name: "知乎首页推荐与热榜已静默",
        subtitle: "已过滤信息流与热榜诱饵，保留站内搜索与你主动关注的动态。",
        links: [
          { label: "关注动态", href: "/follow" },
          { label: "我的收藏", href: "/collections" },
          { label: "创作中心", href: "/creator" },
        ],
      },
      x: {
        name: "X「为你推荐」已静默",
        subtitle: "已隐藏默认算法推荐与右侧趋势，可切换「正在关注」或使用搜索与书签。",
        links: [
          { label: "我的书签", href: "/i/bookmarks" },
          { label: "我的列表", href: "/i/lists" },
          { label: "站内搜索", href: "/search" },
        ],
      },
      xiaohongshu: {
        name: "小红书发现流已静默",
        subtitle: "已隐藏首页瀑布流与商业推广，保留顶部搜索与个人收藏入口。",
        links: [
          { label: "我的收藏", href: "/user/profile" },
          { label: "消息通知", href: "/notification" },
          { label: "创作中心", href: "https://creator.xiaohongshu.com/" },
        ],
      },
      douyin: {
        name: "抖音推荐流已静默",
        subtitle: "已屏蔽精选、推荐、AI抖音、短剧、小游戏与信息流广告；保留顶部搜索、关注、朋友与我的。",
        links: [
          { label: "关注", href: "/follow" },
          { label: "朋友", href: "/friend" },
          { label: "我的", href: "/user/self" },
        ],
      },
    },
    xhsRedName: "小红书 RED 推荐已静默",
    xhsRedSubtitle: "已隐藏 RED 推荐视频。顶部搜索、个人主页、消息和发布都还在。",
    xhsLiveName: "小红书直播广场已静默",
    xhsLiveSubtitle: "已隐藏直播广场。顶部搜索、个人主页、消息和发布都还在。",
    douyinLiveName: "抖音直播广场已静默",
    douyinLiveSubtitle: "已隐藏直播广场瀑布流并静音后台媒体，顶部搜索与直播间直达完整保留。",
    douyinPlayletName: "抖音短剧板块已静默",
    douyinPlayletSubtitle: "已拦截短剧娱乐流并静音后台媒体，保留顶部搜索、关注、朋友与我的。",
    douyinGameName: "抖音小游戏板块已静默",
    douyinGameSubtitle: "已拦截小游戏娱乐入口与内容，保留顶部搜索、关注、朋友与我的。",
    douyinAiName: "AI 抖音娱乐流已静默",
    douyinAiSubtitle: "已屏蔽 AI 抖音娱乐入口，如需检索请使用顶部站内搜索框。",
    douyinChannelName: "抖音频道广场已静默",
    douyinChannelSubtitle: "已屏蔽频道与放映厅瀑布流，保留顶部搜索、关注、朋友与我的。",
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
    documentTitle: "Exscind — Surgical Feed Purifier & Focus Lock",
    loadingTitle: "Waking Exscind…",
    loadingBody: "Loading local cleanup rules and focus state on this device.",
    failedTitle: "Extension background did not respond",
    failedBody: "The local worker just went idle or is still starting. Click below to reconnect.",
    capsuleDefaultSilent: "Current site · Off by default",
    capsulePaused: (site) => `${site} · Paused here`,
    capsuleActive: (site) => `${site} · Purifying`,
    capsuleSilent: (site) => `${site} · Off by default`,
    themeToDark: "Switch to dark theme",
    themeToLight: "Switch to light theme",
    statusReady: "All sites ready",
    purifyHeading: "Exscind Shield",
    purifySubline: (hiddenCount) => `${hiddenCount} distractions hidden today · 0ms flicker`,
    platformMatrixLabel: (enabled, total) => `${total} platforms (${enabled}/${total} active)`,
    freeMatrixLabel: (active, max) => `Free picks (${active}/${max} active)`,
    trialBadge: (days) => `Pro trial · ${days}d`,
    customizeScenes: "Customize →",
    platformGroupAria: "Platform purification switches",
    lockedControlHint: "Cannot turn off while focus lock is active",
    lockKicker: "IMPULSE SHIELD",
    lockHeading: "Focus Lock",
    durationAria: "Focus duration",
    startLock: "Start Focus Lock",
    intentKicker: "ACTIVE GOAL",
    intentHeading: "Intent Session",
    intentMinutes: (mins) => `${mins} min`,
    intentOngoingHint: "Ongoing session · manual end",
    intentEnd: "End Session",
    intentStartAria: "Start intent session",
    footerFeedbackAria: "Feedback",
    footerLedgerAria: "Attention Ledger",
    footerSettingsAria: "Settings",
  },
  guard: {
    documentTitle: "Exscind — Focus Cooldown Gate",
    fallbackError: "Action did not complete. Please try again shortly.",
    releasedTitle: "Unlocked for 10 minutes",
    releasedBodyPrefix: "This temporary pass ends at",
    releasedBodySuffix: ". Finish what you needed and return to your work.",
    closePage: "Close this tab",
    remainingFocus: (hms) => `${hms} focus left`,
    nowIs: (clock) => `It is ${clock}.`,
    idleNotice: "No focus lock is active right now.",
    tamperPassHint:
      "Emergency passes are disabled on extension management pages. Complete 150 characters and the 60s cooldown.",
    passConfirmText: (remainingAfter) =>
      `Use 1 emergency pass for a 10-minute unlock? ${remainingAfter} passes will remain this month.`,
    passCancel: "Cancel",
    passConfirmBtn: "Confirm Unlock",
    essayAria: "Unlock reflection",
    holdHint: "Hold 0.8s to confirm",
    targetSiteLabel: (site) => `Target: ${site}`,
  },
  onboarding: {
    documentTitle: "Exscind — Quick Start",
    pickSitesHeading: "Choose platforms to purify",
    sites: [
      { id: "bilibili", name: "Bilibili", keeps: "Keeps search & subscriptions" },
      { id: "youtube", name: "YouTube", keeps: "Keeps search & subscriptions" },
      { id: "zhihu", name: "Zhihu", keeps: "Keeps search & following" },
      { id: "x", name: "X", keeps: "Keeps search & Following" },
      { id: "xiaohongshu", name: "Xiaohongshu", keeps: "Keeps search & saved notes" },
      { id: "douyin", name: "Douyin", keeps: "Keeps search & following" },
    ],
    dailyHoursPrompt: "Roughly how many hours a day get pulled into algorithmic feeds?",
    annualLostSummary: (hours, days) =>
      `At that pace, algorithmic feeds take ~${hours} hours a year (≈ ${days} days).`,
    previewHeading: "Instant calm",
    previewKeepText: "Search & subscriptions stay intact",
    previewToggleAria: "Preview Exscind shield",
    previewChips: ["For You", "Trending", "Autoplay"],
    previewOnLine: "Search and your followed creators stay; the rest of the noise disappears.",
    previewOffLine: "Algorithmic noise is still in view.",
    step3Heading: "Private tabs & tonight lock",
    prevStep: "Back",
    nextStep: "Continue",
    finishStep: "Finish",
  },
  options: {
    documentTitle: "Exscind — Settings & Attention Ledger",
    loadingTitle: "Loading settings…",
    loadingBody: "Reading local cleanup rules and attention ledger.",
    failedTitle: "Extension background did not respond",
    failedBody: "The local worker is not ready yet. Click below to retry.",
    navAria: "Settings navigation",
    nav: {
      sites: "Sites & Scope",
      ledger: "Attention Ledger",
      schedule: "Focus Schedules",
      intent: "Intent Firewall",
      license: "Edition & Devices",
      privacy: "Privacy Boundaries",
      feedback: "Feedback",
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
        desc: "Hide home recommendation grids, carousels, and hot lists",
        hides: "Hides: home feed & hot lists",
        keeps: "Keeps: search & profile",
      },
      section: {
        title: "Sections & Channels",
        desc: "Clear channel, topic, and explore recommendation streams",
        hides: "Hides: channel feeds",
        keeps: "Keeps: subscriptions & content",
      },
      sidebar: {
        title: "Sidebars",
        desc: "Remove related videos, trending panels, and ad cards",
        hides: "Hides: sidebar recs & ads",
        keeps: "Keeps: player & outline",
      },
      search: {
        title: "Search Clutter",
        desc: "Keep search inputs and results while stripping promoted cards",
        hides: "Hides: hot searches & ads",
        keeps: "Keeps: search & results",
      },
      nav: {
        title: "Navigation Bait",
        desc: "Hide badge counters, live tabs, and extra discovery prompts",
        hides: "Hides: live & discover badges",
        keeps: "Keeps: core navigation",
      },
    },
    sitesSectionAria: "Sites & Scope",
    sitesTitle: "Sites & Scene Purification",
    sitesDesc:
      "Control master switches and 5 page surfaces across all 6 platforms. Changes take effect immediately.",
    sitesFreeNote: (max) =>
      `Free keeps unlimited home-feed cleanup on any ${max} platforms. Deep scenes and Douyin scroll-lock belong to Pro.`,
    sitesLockedNote:
      "Focus lock is active: enabled platforms and scenes cannot be turned off until unlocked.",
    sitesTabsAria: "Select platform",
    siteMasterTitle: (site) => `${site} Master Switch`,
    siteMasterDesc: (site) =>
      `When turned off, ${site} loads unmodified with zero purification rules injected.`,
    siteMasterAria: (site) => `${site} master switch`,
    ledgerDesc: "100% local browser storage. Your attention stats never leave this device.",
    ledgerFocus7d: "Focus time (7d)",
    ledgerMinuteUnit: "min",
    ledgerResisted: "Impulses resisted",
    ledgerCountUnit: "",
    ledgerStreak: "Focus Streak",
    ledgerDayUnit: "d",
    ledgerStreakExempt: (used) => `Grace day ${used}/1`,
    ledgerWeekTitle: "Last 7 Days · Focus Activity",
    ledgerWeekMeta: (avgMins, totalHidden) =>
      `${avgMins} min/day avg · ${totalHidden} distractions hidden`,
    ledgerBarsAria: "Last 7 days focus minutes",
    ledgerBarTitle: (date, mins, resisted) => `${date}: ${mins} min focus · ${resisted} resisted`,
    ledgerBarToday: "Today",
    ledgerBarWeekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    ledgerWeeklyShare: "Weekly Focus Summary",
    ledgerCopyShare: "Copy Summary",
    ledgerCopiedShare: "Copied",
    ledgerShareText: (focusMins, resisted, streakDays, base) =>
      `Exscind · Weekly Focus: ${focusMins} min focused · ${resisted} impulses resisted · ${streakDays}-day streak ${base}`,
    ledgerExportRow: "JSON · CSV Export",
    ledgerUnlockPro: "Unlock Pro Lifetime Ledger",
    scheduleAria: "Focus Schedules",
    scheduleTitle: "Recurring Focus Schedules",
    scheduleDesc:
      "Lock distracting sites automatically on a weekly timetable. Active schedules cannot be edited mid-window.",
    scheduleFreeNote: "Recurring schedules belong to Pro. Free ad-hoc focus locks run up to 60 minutes.",
    scheduleEmptyHint: "No schedules yet. Pick a preset or set your own days and hours below.",
    schedulePresetWorkday: "Weekdays 09:30–12:00",
    schedulePresetNight: "Nightly 23:00–06:00",
    scheduleRepeatDays: "Repeat days",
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
    scheduleActiveTag: "Active now",
    scheduleEnabledTag: "Enabled",
    scheduleDisabledTag: "Disabled",
    scheduleToggleAria: (id) => `Enable schedule ${id}`,
    scheduleEdit: "Edit",
    scheduleDelete: "Delete",
    scheduleDurationHour: (hours) => `${hours} hr`,
    scheduleDurationOvernight: (span) => `Overnight ${span}`,
    intentTitle: "Intent Firewall",
    intentL1Title: "L1 Local Engine",
    intentL1Desc: "Always on, 0ms latency. URLs, page titles, and snippets stay on this device.",
    intentL1Badge: "Active",
    intentL2Title: "L2 Remote BYOK / Local Ollama",
    intentL2Desc: "Off by default. Only consulted when L1 hits a borderline page.",
    intentL2Aria: "Remote BYOK",
    intentOllamaNote: "Runs locally on this computer. Nothing leaves your device.",
    intentConsentText:
      "I confirm remote checks only send my active goal, URL path without query parameters, title, meta description, and up to 500 characters of lead text — never cookies, forms, history, or full HTML.",
    intentProviderLabel: "Provider",
    intentProviderOff: "Off",
    intentProviderOpenai: "OpenAI Compatible",
    intentProviderDeepseek: "DeepSeek",
    intentProviderOllama: "Local Ollama",
    intentEndpointLabel: "Endpoint URL",
    intentKeyLabel: "API Key",
    intentSaveBtn: "Save Boundaries",
    intentSavedTip: "Saved",
    intentTestBtn: "Test Connection",
    licenseTitle: "Edition & Bound Devices",
    licenseBetaBody:
      "All local Pro capabilities are unlocked free right now: schedules, unlimited L1, BYOK, lifetime ledger, and local exports.",
    licenseBetaPricingLink: "View Pro Early-Bird & Annual Plans →",
    licenseTrialBadge: (days) => `7-day no-card Pro trial · ${days}d left`,
    licenseTrialEnded:
      "Your 7-day trial has ended with all settings and history intact. Upgrade to Pro for all 6 sites, deep scenes, and scheduled locks.",
    licenseRegionCn: "Mainland China",
    licenseRegionGlobal: "Global",
    licenseCodeLabel: "License key",
    licenseActivateBtn: "Activate",
    licenseTierHeading: "Active tier",
    licenseTierName: (tier) => (tier === "pro_ai" ? "Pro AI" : tier === "pro" ? "Pro" : "Free"),
    licensePlanHeading: "Plan",
    licensePlanName: (planCode) => {
      switch (planCode) {
        case "pro_quarterly":
          return "Pro Quarterly";
        case "pro_annual":
          return "Pro Annual";
        case "pro_lifetime_regular":
          return "Pro Buyout";
        case "pro_lifetime_early":
        default:
          return "Pro Early-Bird";
      }
    },
    licenseValidityHeading: "Validity",
    licenseLifetimeValue: "Lifetime (V1.x)",
    licenseValidUntil: (date) => `Valid until ${date}`,
    licenseGraceBanner:
      "Subscription ended — you have a 3-day grace period. Just renewed? Refresh status now.",
    licenseRefreshBtn: "Refresh status",
    licenseDevicesHeading: "Bound devices",
    licenseUnbindsHeading: "30-day unbinds left",
    licenseCurrentDevice: "This device",
    licenseUnbindBtn: "Unbind device",
    privacyTitle: "Privacy Boundaries",
    privacyLead:
      "Browsing history, focus goals, and unlock notes stay on your device by default. Only opt-in connections are listed below.",
    privacyDocLink: "Zero-upload privacy details",
    privacyWires: [
      "Rule updates fetch only public stylesheet selectors with zero account or browsing data.",
      "Pause feedback is off by default; if checked, it sends only the site and page type — never URLs, history, or identity.",
      "Remote AI checks are off by default and strip sensitive parameters; local Ollama runs entirely offline.",
      "Cross-device sync, when enabled, syncs only rules, schedules, and daily totals — never unlock essays.",
    ],
    privacyAllSitesLabel: "Enable on all websites (Pro, optional host access)",
    privacyAllSitesDone: "Granted",
    privacyAllSitesEnable: "Enable optional access",
    privacyThemeLabel: "Theme",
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
      "Get the most out of Exscind in 3 minutes: keep useful search & creators, clear algorithmic noise, and protect deep work with calm friction.",
    guideCards: [
      {
        id: "purify",
        title: "1. Six-Site 0ms Shield & 15-Min Pause Valve",
        desc: "Covers Bilibili, YouTube, Zhihu, X, Xiaohongshu, and Douyin out of the box — hiding recommendation streams while keeping search and subscriptions. Need temporary access? Pause any page for 15 minutes right from the popup or portal card.",
        target: "sites",
        cta: "Adjust sites & scenes",
      },
      {
        id: "douyin",
        title: "2. Douyin Calm Shield & Scroll Lock",
        desc: "Keeps Search, Following, Friends, and Profile while muting Featured, Recommend, AI Douyin, Playlets, Minigames, and Download prompts. Blocks vertical wheel and arrow-key video advancing on Following/Friends/Watch/Live while leaving comments scrollable.",
        target: "sites",
        cta: "Inspect Douyin switches",
      },
      {
        id: "lock",
        title: "3. Focus Lock, Schedules & Cooldown",
        desc: "Start 25/45/60-min locks from the popup or configure automatic workday and late-night schedules. Early unlock requires 50/150 typed characters and a 60-second active-tab cooldown.",
        target: "schedule",
        cta: "Configure schedules",
      },
      {
        id: "intent",
        title: "4. Intent Firewall & Local Attention Ledger",
        desc: "Set a task goal before browsing to get gentle drift reminders. All hidden counts, focus minutes, and reflections stay on your device, with JSON/CSV export ready anytime.",
        target: "intent",
        cta: "Set intent boundaries",
      },
    ],
    guideChecklistKicker: "ONBOARDING & DOCS",
    guideChecklistTitle: "Setup Checklist & Links",
    guideChecklistDesc:
      "Tip: allow Incognito access on your browser extensions page and pin Exscind to your toolbar. You can reopen onboarding or visit the live interactive sandbox anytime.",
    guideOpenLedger: "Open Attention Ledger",
    guideOpenOnboarding: "Reopen 3-Step Onboarding",
    guideOpenSite: "Visit Exscind Website",
    feedbackAria: "Feedback",
    feedbackTitle: "5-Second Private Feedback",
    feedbackDesc:
      "Spot a leaked recommendation, hidden button, or UX improvement? Send a note here — zero cookies, query URLs, or personal data included.",
    feedbackKindLabel: "Issue type",
    feedbackKindAria: "Issue type",
    feedbackKinds: {
      leak: "Leak: recommendation / ad / scroll still visible",
      false_positive: "False positive: needed UI hidden",
      ux_suggestion: "UX / feature suggestion",
    },
    feedbackSiteLabel: "Platform",
    feedbackSiteAria: "Platform",
    feedbackSiteOther: "Other / Extension UI",
    feedbackRouteLabel: "Page route (no URL parameters)",
    feedbackRouteAria: "Page route",
    feedbackMessageLabel: "Details or suggestion (2–400 chars)",
    feedbackMessageAria: "Details or suggestion",
    feedbackMessagePlaceholder:
      "e.g., Playlet tab on Douyin still shows a blank gap, or wheel scroll still advances on a page…",
    feedbackPreviewPrefix: "Will send only: ",
    feedbackBusy: "Sending…",
    feedbackSubmit: "Send Feedback",
    feedbackGithubLink: "Need to attach a screenshot? Open GitHub Issue →",
    feedbackMinLenErr: "Please enter at least 2 characters describing the issue.",
    feedbackSentOk: (id) => `Received! Reference ID: ${id}`,
    feedbackRateLimited: "Too many reports right now. Please try again in an hour or post on GitHub.",
    feedbackServiceErr: "Could not reach the feedback service right now. Please retry or open a GitHub Issue.",
    feedbackNetErr: "Network unavailable. Please retry or submit via GitHub.",
  },
  portal: {
    badgeAria: "Visit Exscind website",
    badgeText: "EXSCIND · CALM MODE",
    statDefault: "0ms first-frame shield",
    statToday: (hiddenCount) => `${hiddenCount} distractions blocked today`,
    searchButton: "Focus Search Bar",
    pauseDefault: "Pause home feed for 15 min",
    pausePage: "Pause this page for 15 min",
    pauseLocked: "Focus lock active · pause blocked",
    scrollToastLive: "Live room locked · swipe switching disabled during purification",
    scrollToastVideo: "Video locked · vertical wheel & arrow advance blocked (comments still scroll)",
    sites: {
      bilibili: {
        name: "Bilibili Home Feed Shielded",
        subtitle: "Recommendation waterfalls, carousels, and channel promos are hidden. Search and personal links stay intact.",
        links: [
          { label: "Following", href: "https://t.bilibili.com/" },
          { label: "Favorites", href: "https://space.bilibili.com/" },
          { label: "Watch Later", href: "https://www.bilibili.com/watchlater/#/list" },
          { label: "History", href: "https://www.bilibili.com/history" },
        ],
      },
      youtube: {
        name: "YouTube Home Feed Shielded",
        subtitle: "Recommended video grids and Shorts are hidden. Search and subscriptions work normally.",
        links: [
          { label: "Subscriptions", href: "/feed/subscriptions" },
          { label: "Watch Later", href: "/playlist?list=WL" },
          { label: "History", href: "/feed/history" },
        ],
      },
      zhihu: {
        name: "Zhihu Feed & Hot List Shielded",
        subtitle: "Recommendation streams and hot list bait are cleared. Search and Following stay available.",
        links: [
          { label: "Following", href: "/follow" },
          { label: "Collections", href: "/collections" },
          { label: "Creator Hub", href: "/creator" },
        ],
      },
      x: {
        name: "X “For You” Feed Shielded",
        subtitle: "Default algorithmic timeline and right-rail trends are hidden. Switch to Following or use Search and Bookmarks.",
        links: [
          { label: "Bookmarks", href: "/i/bookmarks" },
          { label: "Lists", href: "/i/lists" },
          { label: "Search", href: "/search" },
        ],
      },
      xiaohongshu: {
        name: "Xiaohongshu Explore Feed Shielded",
        subtitle: "Explore waterfall and promoted cards are hidden. Search and saved notes stay ready above.",
        links: [
          { label: "Collections", href: "/user/profile" },
          { label: "Notifications", href: "/notification" },
          { label: "Creator Hub", href: "https://creator.xiaohongshu.com/" },
        ],
      },
      douyin: {
        name: "Douyin Feeds Shielded",
        subtitle: "Featured, Recommend, AI Douyin, Playlets, Minigames, and feed ads are muted. Search, Following, Friends, and Profile remain active.",
        links: [
          { label: "Following", href: "/follow" },
          { label: "Friends", href: "/friend" },
          { label: "Profile", href: "/user/self" },
        ],
      },
    },
    xhsRedName: "Xiaohongshu RED Stream Shielded",
    xhsRedSubtitle: "RED recommendation stream is hidden. Search, Profile, Notifications, and Create remain available.",
    xhsLiveName: "Xiaohongshu Live Plaza Shielded",
    xhsLiveSubtitle: "Live recommendation grid is hidden. Search, Profile, Notifications, and Create remain available.",
    douyinLiveName: "Douyin Live Plaza Shielded",
    douyinLiveSubtitle: "Live plaza streams are hidden and muted. Search and direct room links remain available.",
    douyinPlayletName: "Douyin Playlets Shielded",
    douyinPlayletSubtitle: "Short-drama streams are blocked and muted. Search, Following, Friends, and Profile stay intact.",
    douyinGameName: "Douyin Minigames Shielded",
    douyinGameSubtitle: "Minigame entertainment hubs are blocked. Search, Following, Friends, and Profile stay intact.",
    douyinAiName: "AI Douyin Feed Shielded",
    douyinAiSubtitle: "AI Douyin entertainment feed is hidden. Use the top search bar for deliberate lookups.",
    douyinChannelName: "Douyin Channel Stream Shielded",
    douyinChannelSubtitle: "Channel and theater recommendation feeds are hidden. Search, Following, Friends, and Profile stay intact.",
  },
};

export function extensionCopyFor(locale: CopyLocale): ExtensionCopy {
  return locale === "en-US" ? enExtensionCopy : zhExtensionCopy;
}
