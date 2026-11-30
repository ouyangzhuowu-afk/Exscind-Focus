import type { CopyCatalog } from "./catalog";

export const zhCN = {
  locale: "zh-CN",
  productName: "Exscind Focus 剔刃",
  deviation: {
    body: (goal: string) =>
      `检测到当前页面与《${goal}》关联度较低。需要帮你直接关闭它，回到刚才的思路吗？`,
    primary: "回到刚才的思路",
    secondary: "与任务相关，放行本域 15 分钟",
    dismiss: "结束本次意图会话",
  },
  unlock: {
    midnightTitle: (time: string) =>
      `现在是凌晨 ${time}，夜深人静时很容易不知不觉多刷一会儿。`,
    midnightEssay: "如果确实需要临时解除防御，请用 50 字向明早的自己说明原因。",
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
    tamperBadge: "防误关保护 · 扩展管理页",
    wordCount: (effective: number, required: number) =>
      `${effective} / ${required}`,
    guardActive: "专注保护开启中",
    temporaryUnlock: "临时解锁",
  },
  intent: {
    goalPlaceholder: "写下此刻正事（例如：写周报 / 查资料）",
    freeQuota: (remaining: number) =>
      `今天还能免费用 ${remaining} 次任务提醒（每次最长 45 分钟）`,
  },
  ledger: {
    title: "我的专注记录",
  },
  onboarding: {
    incognitoClosed: "无痕窗口也已受保护",
    incognitoAllow: "去扩展详情页打开「在无痕模式下允许」",
    tonightLock: "今晚 23:00 自动开启专注锁（可随时调整）",
  },
  pause: {
    pausePage: "暂停本页 15 分钟",
    anonymousFeedback: "匿名上报页面异常以修复规则",
    confirm: "确认暂停",
  },
} as const satisfies CopyCatalog;
