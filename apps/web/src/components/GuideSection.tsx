import type { CopyLocale } from "@aegis/core";
import { ArrowUpRight, BookOpen, Download, ShieldAlert, Sliders } from "lucide-react";
import { REPO_URL } from "../copy/landing";
import { CrosshairCorners, FadeUp, SpecularCell } from "./MotionPrimitives";

interface GuideSectionProps {
  readonly locale: CopyLocale;
  readonly onOpenInstall: () => void;
  readonly onOpenFeedback?: () => void;
}

const GUIDE_CONTENT = {
  zh: {
    eyebrow: "QUICK START GUIDE",
    title: "3 分钟上手：不封死网站，只把算法噪音切掉。",
    subtitle:
      "从安装加载到 7 天温和戒断节奏，扩展设置页内也同步内置了「新手指南」面板，随时可回查。",
    openInstall: "打开 1 分钟安装指引",
    openFullDoc: "阅读完整文档（docs/user-guide.md）",
    openFeedback: "5 秒反馈漏网 / 误杀",
    steps: [
      {
        index: "01",
        tag: "INSTALL & SETUP",
        title: "Edge 商店一键直装，或 Chrome 手动加载",
        body: "Microsoft Edge 用户可直接从官方商店一键安装并自动更新；Chrome 商店筹备中，点击下方打开指引下载 v1.5.0 安装包，在 chrome://extensions 开启「开发者模式」加载并建议允许无痕模式运行。",
        highlights: ["Edge 商店一键直装", "固定工具栏图标", "开启无痕模式防绕过"],
      },
      {
        index: "02",
        tag: "DOUYIN & 6 SITES",
        title: "六大平台边界：特别强化抖音净化",
        body: "B 站、YouTube（Shorts 自动转普通观看页）、知乎、X、小红书与抖音全覆盖。抖音保留顶部搜索框与左侧「关注」「朋友」「我的」，隐藏并静默精选、推荐、AI 抖音、短剧、小游戏与下载 APP；视频、关注、朋友与直播间禁止滚轮/方向键翻页，评论与弹幕列表可独立滚动。",
        highlights: ["抖音保留关注/朋友/我的", "视频与直播间防滚轮翻页", "评论区/弹幕独立滚动"],
      },
      {
        index: "03",
        tag: "7-DAY HABIT",
        title: "新手 7 天温和起步节奏",
        body: "第 1 天先只体验零闪烁净化与抖音防滑切，用搜索和关注主动找内容；第 2–3 天每天挑 1 段工作时间在弹窗开启 25 分钟专注锁；第 4–7 天在设置配好深夜自动排期与意图目标。",
        highlights: ["第 1 天：静默 + 主动搜索", "第 2–3 天：25m 专注锁", "第 4–7 天：排期 + 意图"],
      },
      {
        index: "04",
        tag: "SAFETY VALVES",
        title: "临时查看原站 & 本地安全阀",
        body: "急着看某页面原貌？点弹窗底部「暂停 15 分钟」或静默卡按钮，到期自动恢复，不必全站关闭。需要恢复更多抖音/某站栏目，也可在设置「站点净化」里单独开关 5 类场景。",
        highlights: ["当前页 15 分钟安全阀", "5 类场景分平台细调", "100% 本地零数据上传"],
      },
    ],
  },
  en: {
    eyebrow: "QUICK START GUIDE",
    title: "Up and running in 3 minutes: strip the feed, keep the tool.",
    subtitle:
      "Follow this quick walkthrough from installation to daily focus habits. The same guide also lives inside Extension Settings -> Quick Guide.",
    openInstall: "Open 1-min Install Guide",
    openFullDoc: "Read Full Guide (docs/user-guide.md)",
    openFeedback: "5s Badcase Feedback",
    steps: [
      {
        index: "01",
        tag: "INSTALL & SETUP",
        title: "1-click Edge Add-ons or manual Chrome install",
        body: "On Microsoft Edge, install in one click from Edge Add-ons with automatic updates. Chrome Web Store is coming soon — unzip the v1.5.0 package into a permanent folder, enable Developer mode on chrome://extensions, load unpacked, and allow Incognito access.",
        highlights: ["Edge Add-ons 1-click", "Pin toolbar icon", "Allow in Incognito"],
      },
      {
        index: "02",
        tag: "DOUYIN & 6 SITES",
        title: "Six-site boundaries & strict Douyin shield",
        body: "Covers Bilibili, YouTube (Shorts auto-redirect to watch), Zhihu, X, Xiaohongshu, and Douyin. On Douyin, Search plus Following, Friends, and Profile stay intact while Featured, Recommend, AI Douyin, Playlets, and Minigames are hidden & muted; wheel/arrow video switching is locked on video, follow, friends, and live rooms while comments/live chat still scroll freely.",
        highlights: ["Keep Search & Following", "Lock wheel/arrow switch", "Comments scroll freely"],
      },
      {
        index: "03",
        tag: "7-DAY HABIT",
        title: "Gentle 7-day onboarding rhythm",
        body: "Day 1: keep silent purification on and navigate only via search or subscriptions. Days 2–3: start one 25-minute Focus Lock during deep work. Days 4–7: turn on late-night auto schedules and L1 Intent goals.",
        highlights: ["Day 1: Search-first feeds", "Days 2–3: 25m Focus Lock", "Days 4–7: Schedules + Intent"],
      },
      {
        index: "04",
        tag: "SAFETY VALVES",
        title: "15-min pause valve & per-scene controls",
        body: "Need a quick peek at the original page? Click Pause 15 min at the bottom of the popup and purification restores automatically afterward. Fine-tune all 5 scene categories per site anytime in Extension Settings.",
        highlights: ["Auto-resuming 15m pause", "5 scenes per platform", "100% local-first privacy"],
      },
    ],
  },
} as const;

const STEP_ICONS = [Download, ShieldAlert, BookOpen, Sliders] as const;

export function GuideSection({ locale, onOpenInstall, onOpenFeedback }: GuideSectionProps) {
  const t = locale === "zh-CN" ? GUIDE_CONTENT.zh : GUIDE_CONTENT.en;

  return (
    <section
      id="guide"
      aria-label={locale === "zh-CN" ? "使用指南" : "User Guide"}
      className="border-b border-white/[0.08] bg-[#08080A]"
    >
      <div className="relative mx-auto max-w-[1120px] border-x border-white/[0.08] px-5 py-24 sm:px-8">
        <CrosshairCorners />

        <FadeUp className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-zinc-500">
              {t.eyebrow}
            </p>
            <h2 className="font-editorial silver-ink mt-3 text-[30px] font-normal leading-[1.18] tracking-[-0.02em] sm:text-[40px]">
              {t.title}
            </h2>
          </div>
          <div className="space-y-4 lg:col-span-5">
            <p className="text-[14.5px] leading-[1.75] text-zinc-400">{t.subtitle}</p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenInstall}
                className="btn-tactile inline-flex h-9 items-center rounded-full bg-white px-4 text-[12.5px] font-medium text-black hover:bg-zinc-200"
              >
                {t.openInstall}
              </button>
              <a
                href={`${REPO_URL}/blob/main/docs/user-guide.md`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1 rounded-full border border-white/15 bg-[#0A0A0C] px-4 text-[12.5px] text-zinc-300 transition-colors hover:border-white/35 hover:text-white"
              >
                <span>{t.openFullDoc}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              {onOpenFeedback ? (
                <button
                  type="button"
                  onClick={onOpenFeedback}
                  className="inline-flex h-9 items-center rounded-full border border-white/15 bg-[#0A0A0C] px-4 text-[12.5px] text-zinc-300 transition-colors hover:border-white/35 hover:text-white"
                >
                  {t.openFeedback}
                </button>
              ) : null}
            </div>
          </div>
        </FadeUp>

        <div className="mt-12 grid grid-cols-1 border-l border-t border-white/[0.08] md:grid-cols-2">
          {t.steps.map((step, idx) => {
            const Icon = STEP_ICONS[idx % STEP_ICONS.length]!;
            return (
              <SpecularCell key={step.index} className="p-6 sm:p-8">
                <div className="flex items-center justify-between font-mono text-[11px] text-zinc-500">
                  <span>{step.index}</span>
                  <span className="rounded border border-white/10 bg-white/[0.03] px-2 py-0.5 text-zinc-400">
                    {step.tag}
                  </span>
                </div>
                <div className="mt-4 flex items-center gap-2.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-[#050506] text-zinc-300">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <h3 className="text-[17px] font-medium tracking-[-0.015em] text-white">
                    {step.title}
                  </h3>
                </div>
                <p className="mt-3 text-[13.5px] leading-[1.7] text-zinc-400">{step.body}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {step.highlights.map((chip) => (
                    <span
                      key={chip}
                      className="rounded-md border border-white/[0.08] bg-[#050506] px-2.5 py-1 font-mono text-[11px] text-zinc-300"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </SpecularCell>
            );
          })}
        </div>
      </div>
    </section>
  );
}
