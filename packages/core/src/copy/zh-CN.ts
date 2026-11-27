import type { CopyCatalog } from "./catalog";

export const zhCN = {
  locale: "zh-CN",
  productName: "剔刃",
  deviation: {
    body: (goal: string) =>
      `检测到当前页面与《${goal}》关联度较低。需要帮你直接关闭它，回到刚才的思路吗？`,
    primary: "回到刚才的思路",
    secondary: "与任务相关，放行本域 15 分钟",
    dismiss: "结束本次意图会话",
  },
  unlock: {
    midnightTitle: (time: string) =>
      `现在是凌晨 ${time}，大脑前额叶处于低电量状态。`,
    midnightEssay: "如果确实需要临时解除防御，请用 150 字向明早的自己说明原因。",
    dayEssay: (count) =>
      `如果确实需要临时解除防御，请用 ${count} 字向自己说明原因。`,
    duplicateHint: "检测到较多重复内容，请补充具体的解锁原因。",
    offlinePassDisabled:
      "离线状态下无法校验跨端余量，请联网后使用或改用常规解锁",
    focusPaused: "窗口失焦，计时已暂停 · 切回此页面后继续",
    backToFocus: "算了，回到专注",
    confirmRelease: "确认临时解锁 10 分钟",
    enterCooldown: "进入 60 秒冷静期",
    pasteBlocked: "已禁用复制粘贴，请亲手输入思考过程",
    emergencyPass: (remaining: number) =>
      `确有急事？使用紧急通行证直接放行 10 分钟（本月剩余 ${remaining} 张）`,
    nightBadge: "夜间保护期",
    tamperBadge: "高危管理路径保护 · 扩展管理页",
    wordCount: (effective: number, required: number) =>
      `${effective} / ${required}`,
    guardActive: "高摩擦保护生效中",
    temporaryUnlock: "临时解锁",
  },
  intent: {
    goalPlaceholder: "此刻你要完成什么任务？",
    freeQuota: (remaining: number) =>
      `今日免费 L1 体验剩余 ${remaining} 次（最长 45 分钟）`,
  },
  ledger: {
    title: "注意力账本",
  },
  onboarding: {
    incognitoClosed: "无痕逃逸路径已封堵",
    incognitoAllow: "打开扩展详情页勾选「在无痕模式下允许」",
    tonightLock: "今晚 23:00 自动开启专注锁（可随时调整）",
  },
  pause: {
    pausePage: "暂停本页 15 分钟",
    anonymousFeedback: "匿名上报页面异常以修复规则",
    confirm: "确认暂停",
  },
} as const satisfies CopyCatalog;
