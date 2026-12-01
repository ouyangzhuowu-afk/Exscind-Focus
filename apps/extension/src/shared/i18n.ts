import type {
  CopyLocale,
  LicensePlanCode,
  LicenseTier,
  RuleCategory,
  SiteId,
} from "@aegis/core";
import { PUBLIC_BETA_LABEL_EN, PUBLIC_BETA_LABEL_ZH } from "./release";

export function localeSiteOrder(locale: CopyLocale): readonly SiteId[] {
  return locale === "en-US"
    ? [
        "youtube",
        "x",
        "reddit",
        "instagram",
        "linkedin",
        "tiktok",
        "bilibili",
        "zhihu",
        "xiaohongshu",
        "douyin",
      ]
    : [
        "bilibili",
        "youtube",
        "zhihu",
        "x",
        "xiaohongshu",
        "douyin",
        "reddit",
        "instagram",
        "linkedin",
        "tiktok",
      ];
}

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
      case "reddit":
        return "Reddit";
      case "instagram":
        return "Instagram";
      case "linkedin":
        return "LinkedIn";
      case "tiktok":
        return "TikTok";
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
    case "reddit":
      return "Reddit";
    case "instagram":
      return "Instagram";
    case "linkedin":
      return "LinkedIn";
    case "tiktok":
      return "TikTok";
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
    readonly pausedTag: string;
    readonly planBeta: string;
    readonly planFree: string;
    readonly planPro: string;
    readonly planBadgeAria: string;
    readonly purifyHeading: string;
    readonly purifySubline: (hiddenCount: number) => string;
    readonly platformMatrixLabel: (enabled: number, total: number) => string;
    readonly freeMatrixLabel: (active: number, max: number) => string;
    readonly trialBadge: (days: number) => string;
    readonly customizeScenes: string;
    readonly morePlatforms: (count: number) => string;
    readonly fewerPlatforms: string;
    readonly platformGroupAria: string;
    readonly lockedControlHint: string;
    readonly lockKicker: string;
    readonly lockHeading: string;
    readonly lockDesc: string;
    readonly durationAria: string;
    readonly startLock: string;
    readonly intentKicker: string;
    readonly intentHeading: string;
    readonly intentDesc: string;
    readonly intentMinutes: (mins: number) => string;
    readonly intentOngoingHint: string;
    readonly intentEnd: string;
    readonly intentStartAria: string;
    readonly intentModeAria: string;
    readonly intentModeGentle: string;
    readonly intentModeStrict: string;
    readonly intentExcludeToggle: string;
    readonly intentExcludePlaceholder: string;
    readonly intentAllSitesBtn: string;
    readonly intentStrictBadge: string;
    readonly intentExcludeSummary: (terms: string) => string;
    readonly intentLockedEndHint: string;
    readonly intentAiReadyHint: string;
    readonly footerFeedbackAria: string;
    readonly footerLedgerAria: string;
    readonly footerSettingsAria: string;
    readonly trialNudgeTitle: (days: number) => string;
    readonly trialNudgeBody: (hiddenCount: number) => string;
    readonly trialNudgeCta: string;
    readonly trialNudgeKey: string;
    readonly trialNudgeDismissAria: string;
    readonly scheduleTriggerPro: string;
    readonly scheduleTriggerFree: string;
    readonly reviewNudgeText: string;
    readonly reviewNudgeCta: string;
    readonly reviewNudgeDismissAria: string;
  };
  readonly upgrade: {
    readonly cta: string;
    readonly enterKey: string;
    readonly dismissAria: string;
    readonly reasons: Record<
      "third_site" | "scenes" | "schedule",
      {
        readonly title: string;
        readonly body: string;
        readonly price: string;
      }
    >;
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
    readonly driftBadge: string;
    readonly driftGoalLabel: (goal: string) => string;
    readonly driftTitle: string;
    readonly driftBody: string;
    readonly driftCloseBtn: string;
    readonly driftAllowHostBtn: string;
    readonly driftEndBtn: string;
    readonly driftLockedHint: string;
    readonly driftRequestUnlockBtn: string;
  };
  readonly onboarding: {
    readonly documentTitle: string;
    readonly pickSitesHeading: string;
    readonly pickSitesHint: string;
    readonly sites: readonly { id: SiteId; name: string; keeps: string }[];
    readonly selectionSummary: (count: number) => string;
    readonly pickAtLeastOne: string;
    readonly lockHeading: string;
    readonly lockHint: string;
    readonly lockDurationLabel: string;
    readonly lockRecommendedTag: string;
    readonly lockFrictionSteps: readonly string[];
    readonly tonightOption: string;
    readonly startLockCta: (minutes: number) => string;
    readonly skipLockCta: string;
    readonly doneLockedHeading: string;
    readonly doneUnlockedHeading: string;
    readonly doneLockedBadge: (hms: string) => string;
    readonly doneHint: string;
    readonly previewSitesLabel: string;
    readonly openSiteCta: (siteName: string) => string;
    readonly incognitoOptionalLabel: string;
    readonly closeStep: string;
    readonly prevStep: string;
    readonly nextStep: string;
  };
  readonly options: {
    readonly documentTitle: string;
    readonly loadingTitle: string;
    readonly loadingBody: string;
    readonly failedTitle: string;
    readonly failedBody: string;
    readonly navAria: string;
    readonly navGroups: {
      readonly control: string;
      readonly insights: string;
      readonly system: string;
    };
    readonly statusPro: string;
    readonly statusFree: string;
    readonly statusTrial: (days: number) => string;
    readonly statusLocked: string;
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
    readonly intentDesc: string;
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
    readonly licenseDesc: string;
    readonly licenseCoverageTitle: string;
    readonly licenseCoverageRows: readonly string[];
    readonly licensePricingCta: string;
    readonly licenseRedeemCta: string;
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
    readonly privacyAllSitesDesc: string;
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
    readonly feedbackEmailLink: string;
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
    readonly igReelsName: string;
    readonly igReelsSubtitle: string;
    readonly igExploreName: string;
    readonly igExploreSubtitle: string;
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
    wordmarkAria: "访问 Exscind Focus 剔刃官网",
    brandSub: "剔刃",
    switchToLocaleLabel: "Switch language to English",
    switchButtonText: "EN",
    fallbackError: "操作没有完成，请稍后再试。",
    retry: "重试",
    betaLabelZh: PUBLIC_BETA_LABEL_ZH,
    betaLabelEn: PUBLIC_BETA_LABEL_EN,
  },
  popup: {
    documentTitle: "Exscind Focus 剔刃 — 藏起刷屏推荐与专注锁",
    loadingTitle: "正在唤醒 Exscind Focus…",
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
    pausedTag: "已暂停",
    planBeta: "公测 Pro",
    planFree: "免费版",
    planPro: "Pro 会员",
    planBadgeAria: "查看当前套餐与会员状态",
    purifyHeading: "推荐清理",
    purifySubline: (hiddenCount) => `今天已藏起 ${hiddenCount} 处推荐`,
    platformMatrixLabel: (enabled, total) => `已开启 ${enabled}/${total}`,
    freeMatrixLabel: (active, max) => `免费已选 ${active}/${max}`,
    trialBadge: (days) => `试用 ${days}天`,
    customizeScenes: "细致设置 →",
    morePlatforms: (count) => `更多平台 (+${count})`,
    fewerPlatforms: "收起其余平台",
    platformGroupAria: "网站清理开关",
    lockedControlHint: "专注锁开启期间不能关掉清理",
    lockKicker: "防刷保护",
    lockHeading: "专注锁",
    lockDesc: "锁定期禁关屏蔽，提前解锁需冷静 60 秒。",
    durationAria: "专注时长",
    startLock: "开启专注锁",
    intentKicker: "防跑偏护航",
    intentHeading: "防走神提醒",
    intentDesc: "写下当前任务，刷跑偏时顶部温和提醒。",
    intentMinutes: (mins) => `${mins} 分钟`,
    intentOngoingHint: "护航中 · 随时可结束",
    intentEnd: "结束任务",
    intentStartAria: "开始防走神护航",
    intentModeAria: "跑偏拦截方式",
    intentModeGentle: "温和提醒",
    intentModeStrict: "强拦截",
    intentExcludeToggle: "+ 排除词",
    intentExcludePlaceholder: "不想看到的内容（如：培训广告、八卦）",
    intentAllSitesBtn: "开启全网站检测（覆盖切标签页跑偏）",
    intentStrictBadge: "强拦截",
    intentExcludeSummary: (terms) => `排除：${terms}`,
    intentLockedEndHint: "专注锁生效中，请先完成临时解锁后再结束强拦截",
    intentAiReadyHint: "已接 AI · 启动时自动扩写同义词",
    footerFeedbackAria: "快速反馈",
    footerLedgerAria: "我的专注记录",
    footerSettingsAria: "设置",
    trialNudgeTitle: (days) => (days <= 1 ? "7 天体验还剩最后 1 天" : `7 天体验还剩 ${days} 天`),
    trialNudgeBody: (hiddenCount) =>
      `本周已帮你挡住 ${hiddenCount} 次分心推荐，早鸟买断折合每天不到 ¥0.3（年付每天 ¥0.16）。`,
    trialNudgeCta: "保留全部 10 站 →",
    trialNudgeKey: "激活码",
    trialNudgeDismissAria: "关闭试用提醒",
    scheduleTriggerPro: "每日定时锁 →",
    scheduleTriggerFree: "每日定时自动锁 · Pro",
    reviewNudgeText: "用着顺手的话，去商店给个五星好评",
    reviewNudgeCta: "去给好评 →",
    reviewNudgeDismissAria: "暂不评价",
  },
  upgrade: {
    cta: "查看升级方案 →",
    enterKey: "已有激活码",
    dismissAria: "收起升级卡片",
    reasons: {
      third_site: {
        title: "免费版已选满 1 个网站",
        body: "升级 Pro 即可同时开启全部 10 个平台、分场景深清、每日定时锁与抖音/TikTok 滚轮锁。",
        price: "年付 ¥59（每天 ¥0.16）· 早鸟买断 ¥99（3 台设备）",
      },
      scenes: {
        title: "分场景清理与滚轮锁属于 Pro",
        body: "免费版永久保留首页推荐清理；升级 Pro 可关闭侧边栏、热榜、频道页与短视频滚轮连播。",
        price: "年付 ¥59（每天 ¥0.16）· 早鸟买断 ¥99（3 台设备）",
      },
      schedule: {
        title: "每日定时自动专注属于 Pro",
        body: "设好工作或深夜时段自动上锁，无需每次手动点击，帮自己稳稳管住手。",
        price: "年付 ¥59（每天 ¥0.16）· 早鸟买断 ¥99（3 台设备）",
      },
    },
  },
  guard: {
    documentTitle: "Exscind Focus 剔刃 — 专注解锁冷静期",
    fallbackError: "刚才没有操作成功，请稍后再试。",
    releasedTitle: "已临时放行 10 分钟",
    releasedBodyPrefix: "本次放行将在",
    releasedBodySuffix: "结束，办完正事就可以切回去了。",
    closePage: "关闭这一页",
    remainingFocus: (hms) => `还剩专注 ${hms}`,
    nowIs: (clock) => `现在是 ${clock}。`,
    idleNotice: "现在没有开启中的专注锁。",
    tamperPassHint: "为了防误关，扩展管理页不能用紧急通行证，请写 50 字说明并等待 60 秒。",
    passConfirmText: (remainingAfter) =>
      `确定用掉 1 张紧急通行证吗？本次直接放行 10 分钟，本月还剩 ${remainingAfter} 张`,
    passCancel: "算了",
    passConfirmBtn: "确认放行",
    essayAria: "解锁原因",
    holdHint: "长按 0.8 秒确认",
    targetSiteLabel: (site) => `目标站点：${site}`,
    driftBadge: "偏离任务强拦截",
    driftGoalLabel: (goal) => `当前目标：《${goal}》`,
    driftTitle: "这一页和刚才定下的任务不相关",
    driftBody: "强拦截已把当前网页切换到冷静页，避免不知不觉刷偏。",
    driftCloseBtn: "关闭此页，回到刚才的目标",
    driftAllowHostBtn: "放行本域 15 分钟",
    driftEndBtn: "结束本次任务",
    driftLockedHint: "专注锁与强拦截同时生效中，不能直接关闭任务或放行整站。",
    driftRequestUnlockBtn: "真有急事 · 申请临时解锁",
  },
  onboarding: {
    documentTitle: "Exscind Focus 剔刃 — 3 步快速设置",
    pickSitesHeading: "先选 1–2 个最容易让你刷停不下来的网站",
    pickSitesHint: "不封网站，只把首页推荐藏起来；搜索、关注和收藏夹全都留着。",
    sites: [
      { id: "bilibili", name: "B 站", keeps: "保留搜索与关注" },
      { id: "youtube", name: "YouTube", keeps: "保留搜索与订阅" },
      { id: "zhihu", name: "知乎", keeps: "保留搜索与关注" },
      { id: "x", name: "X", keeps: "保留搜索与正在关注" },
      { id: "xiaohongshu", name: "小红书", keeps: "保留搜索与收藏" },
      { id: "douyin", name: "抖音", keeps: "保留搜索与关注" },
      { id: "reddit", name: "Reddit", keeps: "保留搜索与已加入社区" },
      { id: "instagram", name: "Instagram", keeps: "保留搜索、私信与通知" },
      { id: "linkedin", name: "LinkedIn", keeps: "保留搜索、消息与职位" },
      { id: "tiktok", name: "TikTok", keeps: "保留搜索、关注与个人主页" },
    ],
    selectionSummary: (count) =>
      `免费版到期后可永久任选 1 站 · 新装前 7 天解锁全部 10 站（已选 ${count} 站）`,
    pickAtLeastOne: "请至少选择 1 个网站再继续",
    lockHeading: "现在就给自己踩一脚刹车",
    lockHint: "开启后不能顺手关掉净化；真有急事，亲手写满 50 字再等 60 秒就能临时解锁。",
    lockDurationLabel: "选择本次体验时长",
    lockRecommendedTag: "推荐",
    lockFrictionSteps: [
      "提前解锁需手写 50 字理由（禁粘贴）",
      "再等待 60 秒冷静期倒计时",
    ],
    tonightOption: "顺便开启每晚 23:00 自动锁（防深夜连刷）",
    startLockCta: (minutes) => `开启 ${minutes} 分钟专注锁并看效果`,
    skipLockCta: "先不开锁，直接体验推荐清理",
    doneLockedHeading: "已经开始护航了",
    doneUnlockedHeading: "推荐清理已生效",
    doneLockedBadge: (hms) => `专注锁生效中 · 剩余 ${hms}`,
    doneHint: "清理规则已开启。你可以直接关掉这页开始工作，或自选下面任意已开启的网站看看效果：",
    previewSitesLabel: "自选网站预览（可选）",
    openSiteCta: (name) => `打开 ${name} →`,
    incognitoOptionalLabel: "顺手防无痕窗口偷刷",
    closeStep: "完成并关闭",
    prevStep: "上一步",
    nextStep: "选好了，下一步 →",
  },
  options: {
    documentTitle: "Exscind Focus 剔刃 — 设置与专注记录",
    loadingTitle: "正在打开设置…",
    loadingBody: "正在读取电脑上的规则和专注记录。",
    failedTitle: "扩展刚休眠，暂时没连上",
    failedBody: "点一下下方按钮重试就好。",
    navAria: "设置菜单",
    navGroups: {
      control: "清理与专注",
      insights: "记录与订阅",
      system: "隐私与帮助",
    },
    statusPro: "Pro 会员",
    statusFree: "免费版",
    statusTrial: (days) => `Pro 试用 · 剩 ${days} 天`,
    statusLocked: "专注锁保护中",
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
      reddit: { name: "Reddit", domain: "reddit.com" },
      instagram: { name: "Instagram", domain: "instagram.com" },
      linkedin: { name: "LinkedIn", domain: "linkedin.com" },
      tiktok: { name: "TikTok", domain: "tiktok.com" },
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
    sitesDesc: "选好网站后可单独开关首页、频道、侧栏、热搜与红点入口，改完刷新网页即生效。",
    sitesFreeNote: (max) =>
      `免费版可任选 ${max} 个站永久清理首页；侧栏、热搜、Shorts 转横屏与抖音防滑走属于 Pro 功能。`,
    sitesLockedNote: "专注锁正在保护中：锁定期内不能关掉已打开的清理开关，需要先解锁才能修改。",
    sitesTabsAria: "选择网站",
    siteMasterTitle: (site) => `${site} 清理总开关`,
    siteMasterDesc: (site) => `关掉之后，打开 ${site} 会恢复平台原本的完整样子。`,
    siteMasterAria: (site) => `${site}清理总开关`,
    ledgerDesc: "统计只留在当前电脑浏览器里，不会上传；可复制成绩单打卡，或导出 CSV / JSON 备份。",
    ledgerFocus7d: "近 7 天专注时间",
    ledgerMinuteUnit: "分钟",
    ledgerResisted: "忍住没点开",
    ledgerCountUnit: "次",
    ledgerStreak: "连续专注天数",
    ledgerDayUnit: "天",
    ledgerStreakExempt: (used) => `本月请假护盾已用 ${used}/1 次`,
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
      `Exscind Focus 剔刃 · 本周专注成绩单：专注 ${focusMins} 分钟 · 抵御分心 ${resisted} 次 · 连续 ${streakDays} 天 ${base}`,
    ledgerExportRow: "导出数据备份 (CSV · JSON)",
    ledgerUnlockPro: "解锁 Pro 永久保存记录",
    scheduleAria: "专注排期",
    scheduleTitle: "每日定时锁定",
    scheduleDesc: "设好固定时段后每天到点自动锁住娱乐入口，不用靠自觉；锁定生效期间不能删改。",
    scheduleFreeNote: "每日自动定时属于 Pro 功能（新装 7 天免费试用期内可用）。平时点右上角图标可随时手动锁 25 / 45 / 60 分钟。",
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
    intentDesc: "点右上角图标写下任务目标即可护航，可选填排除词并开启「强拦截」；内置本机同义词扩展，无需联网。",
    intentL1Title: "内置基础识别（免费 · 默认已开）",
    intentL1Desc: "完全不联网，在本机对照任务目标与网页标题判断有没有跑偏。",
    intentL1Badge: "运行中",
    intentL2Title: "接入自己的 AI 帮手（可选）",
    intentL2Desc: "普通用户保持关闭即可；只有想用自有密钥或本机 Ollama 看边缘网页时才需要填写。",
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
    licenseDesc: "查看当前套餐或试用天数，粘贴激活码解锁全部功能，并管理绑定的最多 3 台电脑。",
    licenseCoverageTitle: "套餐包含与换机说明",
    licenseCoverageRows: [
      "免费版（¥0）：任选 1 个网站藏首页（弹窗随时换）+ 手动专注锁 + 每天 1 次防走神 + 7 天记录。",
      "Pro 版（季卡 / 年付 / V1.x 买断功能相同）：全 10 站 5 处深清、短视频防刷、每日定时、无限防走神与终身导出，1 码用 3 台电脑。",
      "换机方法：在下面列表点「解绑旧设备」即可腾出名额（每 30 天可自主解绑 3 次）。",
    ],
    licensePricingCta: "查看套餐价格与购买 →",
    licenseRedeemCta: "凭订单号找回激活码 →",
    licenseBetaBody: "当前全部本地功能都可以免费体验：每日定时、无限次防走神提醒、自定义 AI、终身专注记录和表格导出。",
    licenseBetaPricingLink: "看看 Pro 早鸟买断和年付方案 →",
    licenseTrialBadge: (days) => `7 天免绑卡 Pro 试用中 · 还剩 ${days} 天`,
    licenseTrialEnded: "7 天试用已经结束，你之前的设置和专注记录都完整留着。升级 Pro 即可解锁全部 10 个网站深层清理和每日定时锁定。",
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
    privacyAllSitesDesc: "默认只在支持的 10 个网站检查跑偏；授权后在其他任意网页分心也能收到顶部温和提醒（仅本机比对标题）。",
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
    guideDesc: "不封死网站，只关掉刷屏推荐；需要专心时用有分量的专注锁护住时间。",
    guideCards: [
      {
        id: "purify",
        title: "1. 十大平台打开即干净（免费 1 站 · Pro 全 10 站）",
        desc: "打开网站自动藏起首页推荐和热榜，保留搜索和关注；临时想看原页面点弹窗底部「暂停 15 分钟」。",
        target: "sites",
        cta: "调整各网站清理开关",
      },
      {
        id: "douyin",
        title: "2. 抖音防连续刷屏 & 防手滑切走（Pro / 7 天试用内可用）",
        desc: "隐藏精选、短剧与小游戏，只留搜索、关注和朋友；单条视频与直播锁定滚轮/方向键防切集，评论区正常滚动。",
        target: "sites",
        cta: "看看抖音的开关设置",
      },
      {
        id: "lock",
        title: "3. 专注锁、每日定时与 60 秒冷静期",
        desc: "点右上角图标可手动锁 25/45/60 分钟，或设每日自动锁定；提前解锁需亲手写理由并等 60 秒。",
        target: "schedule",
        cta: "设置每日定时",
      },
      {
        id: "intent",
        title: "4. 防走神提醒与本地专注记录",
        desc: "点图标在底部写下当前任务即可开启护航；所有统计只留本机，随时导出表格备份。",
        target: "intent",
        cta: "看看防走神设置",
      },
    ],
    guideChecklistKicker: "新手必备小贴士",
    guideChecklistTitle: "几步小设置 & 常用入口",
    guideChecklistDesc: "建议首次在浏览器扩展「详情」打开「允许在无痕模式下运行」，并把小图标固定在工具栏上；以后随时可以点这里重看引导或去官网试玩演示。",
    guideOpenLedger: "看我的专注记录",
    guideOpenOnboarding: "重看 3 步引导",
    guideOpenSite: "打开 Exscind Focus 官网",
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
    feedbackEmailLink: "想贴截图？发邮件给支持邮箱 →",
    feedbackMinLenErr: "请至少填写 2 个字的简要描述。",
    feedbackSentOk: (id) => `已收到，反馈编号 ${id}`,
    feedbackRateLimited: "提交过于频繁，请 1 小时后再试或发邮件至 support@exscind.app。",
    feedbackServiceErr: "暂时未能送达反馈服务，请稍后重试或附截图发送至 support@exscind.app。",
    feedbackNetErr: "网络不可用或服务未响应，请稍后重试或发送邮件至 support@exscind.app。",
  },
  portal: {
    badgeAria: "访问 Exscind Focus 剔刃官网",
    badgeText: "EXSCIND FOCUS 剔刃 · 纯净模式",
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
      reddit: {
        name: "已为你收起 Reddit 首页推荐",
        subtitle: "r/popular、r/all 与推广卡片已隐藏，保留站内搜索、已加入社区和发帖入口。",
        links: [
          { label: "我的社区", href: "/subreddits/mine" },
          { label: "站内搜索", href: "/search" },
          { label: "发帖", href: "/submit" },
        ],
      },
      instagram: {
        name: "已为你收起 Instagram 首页动态",
        subtitle: "首页推荐流、Reels 与建议关注已收起并静音，保留顶部搜索、私信与通知。",
        links: [
          { label: "私信收件箱", href: "/direct/inbox/" },
          { label: "通知", href: "/accounts/activity/" },
          { label: "个人主页", href: "/accounts/edit/" },
        ],
      },
      linkedin: {
        name: "已为你收起 LinkedIn 首页动态流",
        subtitle: "动态墙、LinkedIn News 与推广广告已隐藏，保留职位搜索、消息沟通和人脉管理。",
        links: [
          { label: "消息", href: "/messaging/" },
          { label: "职位搜索", href: "/jobs/" },
          { label: "人脉", href: "/mynetwork/" },
        ],
      },
      tiktok: {
        name: "已为你收起 TikTok 推荐视频流",
        subtitle: "For You / Explore 与直播卡片已静音隐藏，只留搜索、关注、好友和个人主页。",
        links: [
          { label: "关注", href: "/following" },
          { label: "好友", href: "/friends" },
          { label: "个人主页", href: "/profile" },
        ],
      },
    },
    xhsRedName: "已收起小红书视频推荐流",
    xhsRedSubtitle: "推荐刷屏已藏好，顶栏搜索、个人主页、消息和发布入口都能正常点。",
    xhsLiveName: "已收起小红书直播广场",
    xhsLiveSubtitle: "直播推荐页已藏好，顶栏搜索、个人主页、消息和发布入口都能正常点。",
    igReelsName: "已收起 Instagram Reels 刷屏流",
    igReelsSubtitle: "Reels 瀑布流已静音收起，保留搜索、私信与通知。",
    igExploreName: "已收起 Instagram 探索发现网格",
    igExploreSubtitle: "探索页推荐网格已收起，可直接通过搜索或私信定位目标。",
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
    wordmarkAria: "Visit Exscind Focus website",
    brandSub: "",
    switchToLocaleLabel: "切换为简体中文",
    switchButtonText: "中",
    fallbackError: "Action did not complete. Please try again shortly.",
    retry: "Retry",
    betaLabelZh: PUBLIC_BETA_LABEL_ZH,
    betaLabelEn: PUBLIC_BETA_LABEL_EN,
  },
  popup: {
    documentTitle: "Exscind Focus — Feed Cleaner & Focus Lock",
    loadingTitle: "Waking up Exscind Focus…",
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
    pausedTag: "Paused",
    planBeta: "Beta Pro",
    planFree: "Free",
    planPro: "Pro",
    planBadgeAria: "View plan and membership",
    purifyHeading: "Feed Cleanup",
    purifySubline: (hiddenCount) => `${hiddenCount} distractions hidden today`,
    platformMatrixLabel: (enabled, total) => `${enabled}/${total} on`,
    freeMatrixLabel: (active, max) => `Free ${active}/${max}`,
    trialBadge: (days) => `${days}d trial`,
    customizeScenes: "Fine-tune →",
    morePlatforms: (count) => `More platforms (+${count})`,
    fewerPlatforms: "Show fewer",
    platformGroupAria: "Website cleanup switches",
    lockedControlHint: "Cannot turn off while Focus Lock is running",
    lockKicker: "FOCUS GUARD",
    lockHeading: "Focus Lock",
    lockDesc: "Locks cleanup on; 60s wait to unlock early.",
    durationAria: "Focus duration",
    startLock: "Start Focus Lock",
    intentKicker: "STAY ON TRACK",
    intentHeading: "Stay on Track",
    intentDesc: "Set a task for gentle off-topic reminders.",
    intentMinutes: (mins) => `${mins} min`,
    intentOngoingHint: "Watching · stop anytime",
    intentEnd: "Finish Goal",
    intentStartAria: "Start focus check-in",
    intentModeAria: "Off-topic handling mode",
    intentModeGentle: "Gentle",
    intentModeStrict: "Strict",
    intentExcludeToggle: "+ Exclude",
    intentExcludePlaceholder: "Skip topics (e.g. gossip, ads)",
    intentAllSitesBtn: "Enable all-site protection for new tabs",
    intentStrictBadge: "Strict Guard",
    intentExcludeSummary: (terms) => `Skipping: ${terms}`,
    intentLockedEndHint: "Unlock Focus Lock temporarily before ending Strict Guard",
    intentAiReadyHint: "AI connected · auto-expands related terms on start",
    footerFeedbackAria: "Quick Feedback",
    footerLedgerAria: "Focus History",
    footerSettingsAria: "Settings",
    trialNudgeTitle: (days) =>
      days <= 1 ? "Last day of your 7-day Pro trial" : `${days} days left in your Pro trial`,
    trialNudgeBody: (hiddenCount) =>
      `Blocked ${hiddenCount} feed distractions this week. Pro starts at $0.07/day or a $39 V1.x buyout.`,
    trialNudgeCta: "Keep all 10 sites →",
    trialNudgeKey: "Have a key?",
    trialNudgeDismissAria: "Dismiss trial reminder",
    scheduleTriggerPro: "Daily schedules →",
    scheduleTriggerFree: "Daily auto-schedule · Pro",
    reviewNudgeText: "Finding Exscind Focus helpful? A 5-star review helps others find us",
    reviewNudgeCta: "Rate 5★ →",
    reviewNudgeDismissAria: "Dismiss review prompt",
  },
  upgrade: {
    cta: "See Pro plans →",
    enterKey: "Enter license key",
    dismissAria: "Dismiss upgrade card",
    reasons: {
      third_site: {
        title: "Free 1-site limit reached",
        body: "Upgrade to Pro to protect all 10 platforms, deep page zones, daily focus schedules, and short-video scroll lock.",
        price: "$24/yr ($0.07/day) · $39 V1.x early-bird buyout (3 devices)",
      },
      scenes: {
        title: "Deep scenes & scroll lock are Pro",
        body: "Free always keeps home feeds clean. Upgrade to Pro for sidebars, trending tabs, and TikTok/Reels/Douyin scroll lock.",
        price: "$24/yr ($0.07/day) · $39 V1.x early-bird buyout (3 devices)",
      },
      schedule: {
        title: "Daily focus schedules are Pro",
        body: "Auto-lock distractions during work blocks or late nights without having to remember each time.",
        price: "$24/yr ($0.07/day) · $39 V1.x early-bird buyout (3 devices)",
      },
    },
  },
  guard: {
    documentTitle: "Exscind Focus — Calm Unlock Gate",
    fallbackError: "That didn't go through. Please try again shortly.",
    releasedTitle: "Unlocked for 10 minutes",
    releasedBodyPrefix: "This temporary break ends at",
    releasedBodySuffix: ". Finish what you needed and come right back.",
    closePage: "Close this tab",
    remainingFocus: (hms) => `${hms} focus left`,
    nowIs: (clock) => `It is ${clock}.`,
    idleNotice: "No focus lock is running right now.",
    tamperPassHint:
      "Emergency passes are off on the browser extensions page—write 50 characters and wait 60 seconds instead.",
    passConfirmText: (remainingAfter) =>
      `Use 1 emergency pass for a 10-minute unlock? You'll have ${remainingAfter} left this month.`,
    passCancel: "Cancel",
    passConfirmBtn: "Confirm Unlock",
    essayAria: "Unlock reflection",
    holdHint: "Hold 0.8s to confirm",
    targetSiteLabel: (site) => `Target: ${site}`,
    driftBadge: "STRICT FOCUS GUARD",
    driftGoalLabel: (goal) => `Goal: ${goal}`,
    driftTitle: "This page drifted away from your goal",
    driftBody: "Strict Focus Guard redirected this tab so you don't lose track.",
    driftCloseBtn: "Close Tab & Return to Goal",
    driftAllowHostBtn: "Allow this site for 15 min",
    driftEndBtn: "Finish Goal",
    driftLockedHint: "Focus Lock + Strict Guard is active. Unlock temporarily before ending your goal.",
    driftRequestUnlockBtn: "Request Temporary Unlock",
  },
  onboarding: {
    documentTitle: "Exscind Focus — 3-Step Quick Setup",
    pickSitesHeading: "Pick 1–2 sites that pull you into endless scrolling",
    pickSitesHint: "We never block the site—just hide the home feed while keeping Search and Subscriptions.",
    sites: [
      { id: "youtube", name: "YouTube", keeps: "Keeps search & subscriptions" },
      { id: "x", name: "X", keeps: "Keeps search & Following" },
      { id: "reddit", name: "Reddit", keeps: "Keeps search & joined subreddits" },
      { id: "instagram", name: "Instagram", keeps: "Keeps search, Direct & alerts" },
      { id: "linkedin", name: "LinkedIn", keeps: "Keeps search, Messaging & Jobs" },
      { id: "tiktok", name: "TikTok", keeps: "Keeps search, Following & Profile" },
      { id: "bilibili", name: "Bilibili", keeps: "Keeps search & subscriptions" },
      { id: "zhihu", name: "Zhihu", keeps: "Keeps search & following" },
      { id: "xiaohongshu", name: "Xiaohongshu", keeps: "Keeps search & saved notes" },
      { id: "douyin", name: "Douyin", keeps: "Keeps search & following" },
    ],
    selectionSummary: (count) =>
      `Free forever for any 1 site · 7-day full 10-site trial (${count} selected)`,
    pickAtLeastOne: "Pick at least 1 website to continue",
    lockHeading: "Start your first mindful Focus Lock",
    lockHint: "Cleanup stays locked on—unlocking early asks for 50 hand-typed chars plus a 60s cooldown.",
    lockDurationLabel: "Pick a lock duration",
    lockRecommendedTag: "Recommended",
    lockFrictionSteps: [
      "Hand-type 50 chars to unlock early (no paste)",
      "Wait through a 60-second active cooldown",
    ],
    tonightOption: "Also auto-lock nightly at 23:00",
    startLockCta: (minutes) => `Start ${minutes}-min Focus Lock`,
    skipLockCta: "Skip lock for now",
    doneLockedHeading: "Focus Lock is live",
    doneUnlockedHeading: "Feed cleanup is active",
    doneLockedBadge: (hms) => `Focus Lock active · ${hms} left`,
    doneHint: "Your cleanup rules are active. Close this page to get started, or pick any enabled site below to preview:",
    previewSitesLabel: "Optional preview",
    openSiteCta: (name) => `Open ${name} →`,
    incognitoOptionalLabel: "Optional: protect private windows",
    closeStep: "Done & close",
    prevStep: "Back",
    nextStep: "Continue →",
  },
  options: {
    documentTitle: "Exscind Focus — Settings & Focus History",
    loadingTitle: "Loading settings…",
    loadingBody: "Reading your local settings and focus history.",
    failedTitle: "Extension just woke up — click to reconnect",
    failedBody: "It went idle in the background for a moment. Click below to retry.",
    navAria: "Settings menu",
    navGroups: {
      control: "Control",
      insights: "Insights",
      system: "System",
    },
    statusPro: "Pro Active",
    statusFree: "Free Plan",
    statusTrial: (days) => `Pro Trial · ${days}d left`,
    statusLocked: "Focus Lock active",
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
      reddit: { name: "Reddit", domain: "reddit.com" },
      instagram: { name: "Instagram", domain: "instagram.com" },
      linkedin: { name: "LinkedIn", domain: "linkedin.com" },
      tiktok: { name: "TikTok", domain: "tiktok.com" },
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
      "Pick a website tab to toggle its Master Switch or individual distraction zones, then reload the page.",
    sitesFreeNote: (max) =>
      `Free plan includes home-feed cleanup on any ${max === 1 ? "1 site" : `${max} sites`}. Video sidebars, trends, Shorts redirect & Douyin swipe-lock unlock with Pro.`,
    sitesLockedNote:
      "Focus Lock is on: enabled websites and switches can't be turned off until you unlock.",
    sitesTabsAria: "Choose website",
    siteMasterTitle: (site) => `${site} Master Switch`,
    siteMasterDesc: (site) =>
      `When turned off, ${site} loads normally with everything shown.`,
    siteMasterAria: (site) => `${site} master switch`,
    ledgerDesc: "All focus metrics stay locally inside this browser. Copy your Weekly Recap or export CSV/JSON backups in Pro.",
    ledgerFocus7d: "Focus time (7 days)",
    ledgerMinuteUnit: "min",
    ledgerResisted: "Distractions resisted",
    ledgerCountUnit: "",
    ledgerStreak: "Focus streak",
    ledgerDayUnit: "d",
    ledgerStreakExempt: (used) => `Monthly streak skip used ${used}/1`,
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
      `Exscind Focus · Weekly Focus: ${focusMins} min focused · ${resisted} impulses resisted · ${streakDays}-day streak ${base}`,
    ledgerExportRow: "Export Backup (CSV · JSON)",
    ledgerUnlockPro: "Unlock Pro Lifetime History",
    scheduleAria: "Focus Schedules",
    scheduleTitle: "Daily Focus Schedules",
    scheduleDesc:
      "Automatically lock distracting feeds during set hours every day. Active schedules stay locked until their window ends.",
    scheduleFreeNote: "Daily auto-schedules unlock with Pro (active during your 7-day trial). Free lets you start 25/45/60-min manual locks from the popup.",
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
    intentDesc: "Set your goal (plus optional exclude words or Strict Guard) in the toolbar popup. Local matching works offline.",
    intentL1Title: "Built-in Focus Check (Free · Active)",
    intentL1Desc: "Always on and offline. Compares your task against page titles inside your browser.",
    intentL1Badge: "Active",
    intentL2Title: "Connect Your Own AI (Optional)",
    intentL2Desc: "Leave off unless you want your own API key or local Ollama to check borderline pages.",
    intentL2Aria: "Connect your own AI",
    intentOllamaNote: "Runs right on your computer. Nothing goes over the internet.",
    intentConsentText:
      "I understand: when calling an AI service above, Exscind Focus sends only my current goal, clean page address without personal links, page title, summary, and up to 500 characters of opening text — never cookies, passwords, forms, or browsing history.",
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
    licenseDesc: "View your plan status, activate a license key, and manage up to 3 linked computers.",
    licenseCoverageTitle: "Plan Coverage & Device Transfers",
    licenseCoverageRows: [
      "Free ($0): unlimited home-feed hiding on any 1 site (swap in popup) + manual Focus Lock + 1 daily check-in + 7-day history.",
      "Pro (Quarterly, Annual & V1.x Pass): all 10 sites × 5 zones, binge guards, daily schedules, unlimited check-ins & lifetime export on 3 computers.",
      "Switching computers: click Remove device below to free a slot (3 self-service transfers per 30 days).",
    ],
    licensePricingCta: "View Pricing & Buy →",
    licenseRedeemCta: "Look up code from order →",
    licenseBetaBody:
      "All local Pro features are free to try right now: daily schedules, unlimited focus check-ins, custom AI, lifetime focus history, and CSV/JSON backups.",
    licenseBetaPricingLink: "View Pro Early-Bird & Annual Plans →",
    licenseTrialBadge: (days) => `7-day free Pro trial · ${days}d left`,
    licenseTrialEnded:
      "Your 7-day trial has ended with all settings and history kept safe. Upgrade to Pro for all 10 sites, extra page cleanups, and daily schedules.",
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
    privacyAllSitesDesc: "Runs on the 10 preset sites by default. Grant permission to get gentle off-task nudges on any site (checked locally).",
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
      "Keep search and creators you care about, hide infinite feeds, and lock in focus calmly.",
    guideCards: [
      {
        id: "purify",
        title: "1. Ten Sites Clean Out of the Box (Free picks 1 · Pro unlocks all 10)",
        desc: "Hides home feeds and hot lists automatically while keeping search and subscriptions. Toggle pills in the popup or pause a page for 15 minutes.",
        target: "sites",
        cta: "Adjust website switches",
      },
      {
        id: "douyin",
        title: "2. Douyin Clean View & Swipe Lock (Pro / 7-day Trial)",
        desc: "Keeps Search, Following, and Friends while muting Featured, Playlets, and Minigames. Wheel and arrow keys stop skipping videos while comments still scroll.",
        target: "sites",
        cta: "See Douyin switches",
      },
      {
        id: "lock",
        title: "3. Focus Lock, Daily Schedules & 60s Pause",
        desc: "Start 25/45/60-min Focus Locks from the popup or automate hours under Daily Schedules. Early unlock requires 50 typed chars plus a 60s pause.",
        target: "schedule",
        cta: "Set daily schedules",
      },
      {
        id: "intent",
        title: "4. Stay on Track & Local Focus History",
        desc: "Enter your task at the bottom of the popup before browsing. All stats stay on your computer with CSV/JSON backup export.",
        target: "intent",
        cta: "Set up Focus Check-in",
      },
    ],
    guideChecklistKicker: "QUICK CHECKLIST",
    guideChecklistTitle: "Helpful Tips & Shortcuts",
    guideChecklistDesc:
      "Tip: allow Incognito access on your browser extensions page and pin Exscind Focus to your toolbar. You can reopen setup or try the live demo website anytime.",
    guideOpenLedger: "Open Focus History",
    guideOpenOnboarding: "Reopen 3-Step Setup",
    guideOpenSite: "Visit Exscind Focus Website",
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
    feedbackEmailLink: "Want to attach a screenshot? Email support →",
    feedbackMinLenErr: "Please enter at least 2 characters describing the issue.",
    feedbackSentOk: (id) => `Thanks! Received (ref: ${id})`,
    feedbackRateLimited: "Too many messages right now. Please try again in an hour or email support@exscind.app.",
    feedbackServiceErr: "Could not reach the feedback service right now. Please retry or email support@exscind.app.",
    feedbackNetErr: "Network unavailable. Please retry or email support@exscind.app.",
  },
  portal: {
    badgeAria: "Visit Exscind Focus website",
    badgeText: "EXSCIND FOCUS · CALM MODE",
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
      reddit: {
        name: "Reddit Home Feed Hidden",
        subtitle: "r/popular, r/all, and promoted posts are hidden. Search, joined communities, and post composer stay ready.",
        links: [
          { label: "Communities", href: "/subreddits/mine" },
          { label: "Search", href: "/search" },
          { label: "Create Post", href: "/submit" },
        ],
      },
      instagram: {
        name: "Instagram Home Feed Hidden",
        subtitle: "Algorithmic home feed, Reels, and Suggested accounts are hidden and muted. Search, Direct, and alerts stay active.",
        links: [
          { label: "Direct Inbox", href: "/direct/inbox/" },
          { label: "Notifications", href: "/accounts/activity/" },
          { label: "Profile", href: "/accounts/edit/" },
        ],
      },
      linkedin: {
        name: "LinkedIn Feed Hidden",
        subtitle: "Main algorithmic feed, LinkedIn News sidebar, and promoted cards are hidden. Messaging, Jobs, and Network stay ready.",
        links: [
          { label: "Messaging", href: "/messaging/" },
          { label: "Jobs", href: "/jobs/" },
          { label: "My Network", href: "/mynetwork/" },
        ],
      },
      tiktok: {
        name: "TikTok “For You” Feed Hidden",
        subtitle: "For You, Explore, and Live discovery feeds are hidden and muted. Search, Following, Friends, and Profile stay intact.",
        links: [
          { label: "Following", href: "/following" },
          { label: "Friends", href: "/friends" },
          { label: "Profile", href: "/profile" },
        ],
      },
    },
    xhsRedName: "Xiaohongshu RED Stream Hidden",
    xhsRedSubtitle: "RED video stream is hidden. Search, Profile, Notifications, and Create remain available.",
    xhsLiveName: "Xiaohongshu Live Plaza Hidden",
    xhsLiveSubtitle: "Live grid is hidden. Search, Profile, Notifications, and Create remain available.",
    igReelsName: "Instagram Reels Feed Hidden",
    igReelsSubtitle: "Endless Reels feed is hidden and muted. Search and Direct inbox stay available.",
    igExploreName: "Instagram Explore Grid Hidden",
    igExploreSubtitle: "Algorithmic Explore grid is hidden. Use Search or Direct messages above.",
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
