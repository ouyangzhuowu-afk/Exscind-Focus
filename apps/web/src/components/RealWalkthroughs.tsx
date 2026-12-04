import { useRef, useState } from "react";
import type { CopyLocale } from "@aegis/core";
import { Pause, Play } from "lucide-react";
import { cx } from "../lib/cx";

interface WalkthroughItem {
  readonly id: "bilibili" | "youtube" | "extension";
  readonly tab: string;
  readonly stateTag: string;
  readonly title: string;
  readonly body: string;
  readonly points: readonly string[];
  readonly videoSrc: string;
  readonly posterSrc: string;
  readonly caption: string;
}

const WALKTHROUGHS: Record<"zh" | "en", {
  readonly heading: string;
  readonly lead: string;
  readonly pauseLabel: string;
  readonly playLabel: string;
  readonly items: readonly WalkthroughItem[];
}> = {
  zh: {
    heading: "装上之后，真实浏览器长这样。",
    lead: "下面三段均为实机 Chrome 运行 Exscind Focus 录屏，没有概念动画，也没有后期修饰。",
    pauseLabel: "暂停播放",
    playLabel: "继续播放",
    items: [
      {
        id: "youtube",
        tab: "YouTube 专注看课",
        stateTag: "侧栏已藏",
        title: "看完一节公开课，不再被右边二十个封面拖走。",
        body: "打开 YouTube 播放页，Exscind Focus 在首帧绘制前就把右侧“接下来播放”和短视频架收起，只留视频画面、章节和简介。",
        points: [
          "右侧推荐流与自动连播列表在页面绘制前隐藏",
          "播放器、倍速、字幕、评论区和订阅按钮全部保持原样",
          "YouTube Shorts 链接自动跳回标准横屏播放页",
        ],
        videoSrc: "/demos/walkthrough-youtube.mp4",
        posterSrc: "/demos/walkthrough-youtube-poster.webp",
        caption: "实机录屏：Chrome 运行 Exscind Focus v1.9.0 打开 YouTube 播放页",
      },
      {
        id: "extension",
        tab: "逐站精细开关",
        stateTag: "10 站独立",
        title: "留什么、藏什么，每个网站都能单独调。",
        body: "不想一刀切？在插件控制面板里，10 个平台的首页推荐、频道页、右侧相关推荐、搜索热词和导航红点都可以按需逐项开关。",
        points: [
          "改完即刻生效，不需要反复重装或写脚本",
          "支持每日定时自动开启专注锁，到点稳住注意力",
          "所有规则与专注记录全部存放在本机浏览器",
        ],
        videoSrc: "/demos/walkthrough-extension-v190.mp4",
        posterSrc: "/demos/walkthrough-extension-v190-poster.webp",
        caption: "实机录屏：Exscind Focus 插件真实控制中心（各网站精细开关）",
      },
      {
        id: "bilibili",
        tab: "B 站安静看视频",
        stateTag: "首帧即净",
        title: "打开 B 站查教程，播放器旁边不再刷屏。",
        body: "首页轮播和猜你喜欢一打开就藏好；进到具体视频页后，右侧杂乱推荐也会一并清掉，让你踏踏实实把这节课看完。",
        points: [
          "保留顶部搜索框、关注动态、收藏夹与历史记录",
          "视频页保留分 P 选集、弹幕开关与评论区",
          "需要临时逛原首页时，点一下可放行 15 分钟",
        ],
        videoSrc: "/demos/walkthrough-bilibili.mp4",
        posterSrc: "/demos/walkthrough-bilibili-poster.webp",
        caption: "实机录屏：Chrome 运行 Exscind Focus 打开 B 站视频播放页",
      },
    ],
  },
  en: {
    heading: "What real Chrome tabs look like.",
    lead: "Three unretouched Chrome recordings running Exscind Focus live. No concept mocks.",
    pauseLabel: "Pause clip",
    playLabel: "Play clip",
    items: [
      {
        id: "youtube",
        tab: "YouTube watch page",
        stateTag: "Sidebar hidden",
        title: "Finish one lecture without twenty thumbnails pulling you away.",
        body: "Exscind Focus hides the Up Next rail and Shorts shelf before frame one while keeping the player, chapters, transcript, and subscriptions intact.",
        points: [
          "Right-hand recommendation rail removed before first paint",
          "Player controls, speed, captions, and channel subscribe stay untouched",
          "YouTube Shorts URLs redirect to the standard watch page",
        ],
        videoSrc: "/demos/walkthrough-youtube.mp4",
        posterSrc: "/demos/walkthrough-youtube-poster.webp",
        caption: "Real Chrome recording: YouTube watch page with Exscind Focus v1.9.0 active",
      },
      {
        id: "extension",
        tab: "Per-site controls",
        stateTag: "10 sites",
        title: "Decide what stays and what disappears on every platform.",
        body: "Inside the real extension panel, toggle home feeds, sidebars, search prompts, and badge clutter independently for each of the 10 supported platforms.",
        points: [
          "Changes apply immediately without writing custom scripts",
          "Schedule daily automatic Focus Locks for deep work hours",
          "All rules and focus history remain locally inside your browser",
        ],
        videoSrc: "/demos/walkthrough-extension-v190.mp4",
        posterSrc: "/demos/walkthrough-extension-v190-poster.webp",
        caption: "Real Chrome recording: Exscind Focus per-site rules and schedule panel",
      },
      {
        id: "bilibili",
        tab: "Bilibili watch page",
        stateTag: "Zero flicker",
        title: "Open a tutorial directly without home feed detours.",
        body: "Home banners and sidebar recommendations stay tucked away from document_start, leaving only the video player, episodes, and search bar.",
        points: [
          "Search, subscriptions, bookmarks, and history stay one click away",
          "Episode lists, captions, and comments stay intact",
          "Pause filtering for 15 minutes whenever you choose to browse",
        ],
        videoSrc: "/demos/walkthrough-bilibili.mp4",
        posterSrc: "/demos/walkthrough-bilibili-poster.webp",
        caption: "Real Chrome recording: Bilibili watch page with Exscind Focus active",
      },
    ],
  },
};

export function RealWalkthroughs({ locale }: { readonly locale: CopyLocale }) {
  const isZh = locale === "zh-CN";
  const content = isZh ? WALKTHROUGHS.zh : WALKTHROUGHS.en;
  const [activeId, setActiveId] = useState<WalkthroughItem["id"]>("youtube");
  const [paused, setPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const current = content.items.find((item) => item.id === activeId) ?? content.items[0]!;

  const togglePlayback = () => {
    const node = videoRef.current;
    if (!node) return;
    if (node.paused) {
      void node.play().catch(() => undefined);
      setPaused(false);
    } else {
      node.pause();
      setPaused(true);
    }
  };

  return (
    <section
      id="walkthroughs"
      className="border-t border-rule bg-paper py-24 sm:py-32"
    >
      <div className="ink-container">
        <div className="grid items-end gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="ink-section-title">{content.heading}</h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-ink-2">{content.lead}</p>
          </div>
        </div>

        {/* Clean Ink segmented switcher */}
        <div
          role="tablist"
          aria-label={content.heading}
          className="mt-10 flex flex-wrap gap-2 border-b border-rule pb-5"
        >
          {content.items.map((item) => {
            const selected = item.id === current.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setActiveId(item.id);
                  setPaused(false);
                }}
                className={cx(
                  "ink-btn ink-btn--sm",
                  selected && "ink-btn--primary",
                )}
              >
                <span>{item.tab}</span>
              </button>
            );
          })}
        </div>

        {/* 5 / 7 Split: concrete facts left, real Chrome MP4 recording right */}
        <div className="mt-10 grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <span className="ink-tag ink-tag--in">{current.stateTag}</span>
            <h3 className="mt-4 text-2xl font-bold leading-tight text-ink">
              {current.title}
            </h3>
            <p className="mt-4 text-base leading-relaxed text-ink-2">{current.body}</p>
            <ul className="ink-ruled mt-8">
              {current.points.map((point) => (
                <li key={point} className="py-3.5 text-sm leading-relaxed text-ink-2">
                  {point}
                </li>
              ))}
            </ul>
          </div>

          <figure className="m-0 min-w-0 lg:col-span-7">
            <div className="ink-frame">
              <video
                ref={videoRef}
                key={current.videoSrc}
                src={current.videoSrc}
                poster={current.posterSrc}
                width={1280}
                height={740}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                className="aspect-[1280/740] w-full bg-paper-2 object-cover"
              />
            </div>
            <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
              <span>{current.caption}</span>
              <button
                type="button"
                onClick={togglePlayback}
                className="ink-btn ink-btn--sm"
              >
                {paused ? (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{content.playLabel}</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{content.pauseLabel}</span>
                  </>
                )}
              </button>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
