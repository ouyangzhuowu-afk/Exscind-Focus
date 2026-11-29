import { beforeEach, describe, expect, it, vi } from "vitest";
import { reduceFocus } from "@aegis/core";
import { createPersisted, toSnapshot } from "../shared/model";
import { syncDouyinChromePrune, syncPortal } from "./portal";

function setTestUrl(url: string): void {
  const happy = (window as unknown as { happyDOM?: { setURL: (next: string) => void } }).happyDOM;
  if (happy?.setURL) {
    happy.setURL(url);
    return;
  }
  window.history.pushState({}, "", url);
}

describe("calm home portal", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    const root = document.documentElement;
    root.removeAttribute("data-aegis-active");
    root.removeAttribute("data-aegis-cat-home");
    root.removeAttribute("data-aegis-cat-sidebar");
    root.removeAttribute("data-aegis-cat-section");
    root.removeAttribute("data-aegis-cat-nav");
    root.removeAttribute("data-aegis-route");
    root.removeAttribute("data-aegis-site");
    syncDouyinChromePrune(document, false);
    setTestUrl("https://www.bilibili.com/");
    syncPortal(document);
  });

  it("mounts Shadow DOM calm card on bilibili.home and unmounts when home category turns off", () => {
    const root = document.documentElement;
    root.setAttribute("data-aegis-active", "1");
    root.setAttribute("data-aegis-cat-home", "1");
    root.setAttribute("data-aegis-site", "bilibili");
    root.setAttribute("data-aegis-route", "bilibili.home");

    syncPortal(document);
    const host = document.getElementById("exscind-calm-portal");
    expect(host).not.toBeNull();
    expect(host?.shadowRoot?.textContent).toContain("已为你收起 B 站首页推荐");
    expect(host?.shadowRoot?.textContent).toContain("关注动态");
    expect(host?.shadowRoot?.textContent).toContain("临时看原首页 15 分钟");

    root.setAttribute("data-aegis-cat-home", "0");
    syncPortal(document);
    expect(document.getElementById("exscind-calm-portal")).toBeNull();
  });

  it("mounts on Xiaohongshu RED and live halls and stays off profile pages", () => {
    const root = document.documentElement;
    root.setAttribute("data-aegis-active", "1");
    root.setAttribute("data-aegis-cat-section", "1");
    root.setAttribute("data-aegis-site", "xiaohongshu");
    root.setAttribute("data-aegis-route", "xiaohongshu.section");
    window.history.pushState({}, "", "/red_video");

    syncPortal(document);
    expect(document.getElementById("exscind-calm-portal")?.shadowRoot?.textContent).toContain(
      "已收起小红书视频推荐流",
    );

    window.history.pushState({}, "", "/livelist");
    syncPortal(document);
    expect(document.getElementById("exscind-calm-portal")?.shadowRoot?.textContent).toContain(
      "已收起小红书直播广场",
    );

    window.history.pushState({}, "", "/user/profile/abc");
    syncPortal(document);
    expect(document.getElementById("exscind-calm-portal")).toBeNull();
  });

  it("stays unmounted on non-home video routes", () => {
    const root = document.documentElement;
    root.setAttribute("data-aegis-active", "1");
    root.setAttribute("data-aegis-cat-home", "1");
    root.setAttribute("data-aegis-site", "bilibili");
    root.setAttribute("data-aegis-route", "bilibili.video");

    syncPortal(document);
    expect(document.getElementById("exscind-calm-portal")).toBeNull();
  });

  it("links the calm portal badge to the official site and silences Douyin home media until paused or toggled off", () => {
    setTestUrl("https://www.douyin.com/");
    const video = document.createElement("video");
    video.muted = false;
    const pauseSpy = vi.spyOn(video, "pause").mockImplementation(() => {});
    Object.defineProperty(video, "paused", { configurable: true, get: () => false });
    document.body.appendChild(video);

    const root = document.documentElement;
    root.setAttribute("data-aegis-active", "1");
    root.setAttribute("data-aegis-cat-home", "1");
    root.setAttribute("data-aegis-site", "douyin");
    root.setAttribute("data-aegis-route", "douyin.home");

    syncPortal(document);
    const host = document.getElementById("exscind-calm-portal");
    expect(host).not.toBeNull();
    expect(host?.shadowRoot?.textContent).toContain("已为你收起抖音刷屏推荐");

    const badge = host?.shadowRoot?.querySelector("a.badge-link") as HTMLAnchorElement | null;
    expect(badge).not.toBeNull();
    expect(badge?.href).toBe("https://exscind.app/");
    expect(badge?.target).toBe("_blank");
    expect(badge?.rel).toContain("noopener");

    expect(video.muted).toBe(true);
    expect(pauseSpy).toHaveBeenCalledTimes(1);
    expect(video.getAttribute("data-exscind-silenced")).toBe("1");

    // 15m pause or toggle off releases media silence immediately
    root.setAttribute("data-aegis-active", "0");
    syncPortal(document);
    expect(document.getElementById("exscind-calm-portal")).toBeNull();
    expect(video.muted).toBe(false);
    expect(video.hasAttribute("data-exscind-silenced")).toBe(false);
  });

  it("handles Douyin halls, personal sections, and modal_id video views correctly", () => {
    const root = document.documentElement;
    root.setAttribute("data-aegis-active", "1");
    root.setAttribute("data-aegis-cat-home", "1");
    root.setAttribute("data-aegis-cat-section", "1");
    root.setAttribute("data-aegis-site", "douyin");
    root.setAttribute("data-aegis-route", "douyin.home");

    // modal_id on home means watching a chosen video, so no calm card blocks it
    setTestUrl("https://www.douyin.com/?modal_id=7300001");
    syncPortal(document);
    expect(document.getElementById("exscind-calm-portal")).toBeNull();

    // Channel/VS/live-root halls mount calm card
    root.setAttribute("data-aegis-route", "douyin.section");
    setTestUrl("https://www.douyin.com/channel/300201");
    syncPortal(document);
    expect(document.getElementById("exscind-calm-portal")?.shadowRoot?.textContent).toContain(
      "已收起抖音频道与放映厅",
    );

    setTestUrl("https://live.douyin.com/");
    syncPortal(document);
    expect(document.getElementById("exscind-calm-portal")?.shadowRoot?.textContent).toContain(
      "已收起抖音直播广场",
    );

    // Follow, user profile, live rooms, creator center do not mount calm card
    for (const url of [
      "https://www.douyin.com/follow",
      "https://www.douyin.com/user/MS4w",
      "https://live.douyin.com/12345678",
      "https://creator.douyin.com/",
    ]) {
      setTestUrl(url);
      syncPortal(document);
      expect(document.getElementById("exscind-calm-portal"), url).toBeNull();
    }
  });

  it("locks wheel and arrow keys on Douyin video and live rooms while preserving comment scroll and instant release", () => {
    const root = document.documentElement;
    setTestUrl("https://www.douyin.com/video/7300001");
    root.setAttribute("data-aegis-active", "1");
    root.setAttribute("data-aegis-cat-sidebar", "1");
    root.setAttribute("data-aegis-cat-section", "1");
    root.setAttribute("data-aegis-site", "douyin");
    root.setAttribute("data-aegis-route", "douyin.video");

    const comments = document.createElement("div");
    comments.style.overflowY = "auto";
    Object.defineProperty(comments, "scrollHeight", { configurable: true, value: 400 });
    Object.defineProperty(comments, "clientHeight", { configurable: true, value: 100 });
    Object.defineProperty(comments, "scrollTop", { configurable: true, writable: true, value: 20 });

    const commentItem = document.createElement("p");
    comments.appendChild(commentItem);
    const input = document.createElement("input");
    document.body.append(comments, input);

    syncPortal(document);

    // Canvas wheel is blocked and shows video lock toast
    const canvasWheel = new WheelEvent("wheel", { deltaY: 120, bubbles: true, cancelable: true });
    document.body.dispatchEvent(canvasWheel);
    expect(canvasWheel.defaultPrevented).toBe(true);
    expect(document.getElementById("exscind-scroll-lock-toast")?.shadowRoot?.textContent).toContain(
      "已防止手滑切走当前视频",
    );

    // Scrollable comment sub-container with headroom passes through
    const commentWheel = new WheelEvent("wheel", { deltaY: 80, bubbles: true, cancelable: true });
    commentItem.dispatchEvent(commentWheel);
    expect(commentWheel.defaultPrevented).toBe(false);

    // Boundary scroll at bottom of comments does not leak to page
    comments.scrollTop = 300;
    const boundaryWheel = new WheelEvent("wheel", { deltaY: 80, bubbles: true, cancelable: true });
    commentItem.dispatchEvent(boundaryWheel);
    expect(boundaryWheel.defaultPrevented).toBe(true);

    // ArrowDown on body is blocked; Space on body & ArrowDown in input pass through
    const arrowEvent = new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true });
    document.body.dispatchEvent(arrowEvent);
    expect(arrowEvent.defaultPrevented).toBe(true);

    const spaceEvent = new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true });
    document.body.dispatchEvent(spaceEvent);
    expect(spaceEvent.defaultPrevented).toBe(false);

    const inputArrow = new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true });
    input.dispatchEvent(inputArrow);
    expect(inputArrow.defaultPrevented).toBe(false);

    // Live room shows live toast
    setTestUrl("https://live.douyin.com/998877");
    root.setAttribute("data-aegis-route", "douyin.section");
    syncPortal(document);
    vi.useFakeTimers();
    vi.setSystemTime(Date.now() + 9_000);
    const liveWheel = new WheelEvent("wheel", { deltaY: 100, bubbles: true, cancelable: true });
    document.body.dispatchEvent(liveWheel);
    expect(liveWheel.defaultPrevented).toBe(true);
    expect(document.getElementById("exscind-scroll-lock-toast")?.shadowRoot?.textContent).toContain(
      "当前正在纯净看直播 · 暂不允许上下滑切直播间",
    );
    vi.useRealTimers();

    // Toggling off releases lock immediately and removes toast
    root.setAttribute("data-aegis-active", "0");
    syncPortal(document);
    expect(document.getElementById("exscind-scroll-lock-toast")).toBeNull();
    const freeWheel = new WheelEvent("wheel", { deltaY: 120, bubbles: true, cancelable: true });
    document.body.dispatchEvent(freeWheel);
    expect(freeWheel.defaultPrevented).toBe(false);
  });

  it("locks wheel and arrow keys on Douyin /follow and /friend while keeping /user/* scrollable", () => {
    const root = document.documentElement;
    root.setAttribute("data-aegis-active", "1");
    root.setAttribute("data-aegis-cat-section", "1");
    root.setAttribute("data-aegis-site", "douyin");
    root.setAttribute("data-aegis-route", "douyin.section");

    for (const url of ["https://www.douyin.com/follow", "https://www.douyin.com/friend"]) {
      setTestUrl(url);
      syncPortal(document);
      expect(document.getElementById("exscind-calm-portal"), url).toBeNull();

      const wheel = new WheelEvent("wheel", { deltaY: 120, bubbles: true, cancelable: true });
      document.body.dispatchEvent(wheel);
      expect(wheel.defaultPrevented, url).toBe(true);

      const arrow = new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true });
      document.body.dispatchEvent(arrow);
      expect(arrow.defaultPrevented, url).toBe(true);
    }

    setTestUrl("https://www.douyin.com/user/MS4w");
    syncPortal(document);
    const userWheel = new WheelEvent("wheel", { deltaY: 120, bubbles: true, cancelable: true });
    document.body.dispatchEvent(userWheel);
    expect(userWheel.defaultPrevented).toBe(false);
  });

  it("mounts fixed calm overlay on /jingxuan, /playlet, /minigame, /ai and prunes sidebar distraction pills without hiding 关注/朋友/我的", () => {
    const root = document.documentElement;
    root.setAttribute("data-aegis-active", "1");
    root.setAttribute("data-aegis-cat-home", "1");
    root.setAttribute("data-aegis-cat-nav", "1");
    root.setAttribute("data-aegis-site", "douyin");
    root.setAttribute("data-aegis-route", "douyin.home");

    document.body.innerHTML = `
      <header>
        <input data-e2e="searchbar-input" />
        <div><a href="/diamond">充钻石</a></div>
        <div><button type="button">壁纸</button></div>
      </header>
      <aside>
        <nav data-e2e="douyin-navigation">
          <div id="pill-jingxuan"><a href="/jingxuan"><span>精选</span></a></div>
          <div id="pill-recommend"><div role="link">推荐</div></div>
          <div id="pill-ai"><div role="link">AI抖音</div></div>
          <div id="pill-follow"><a href="/follow">关注 99+</a></div>
          <div id="pill-friend"><a href="/friend">朋友 18</a></div>
          <div id="pill-mine"><a href="/user/self">我的</a></div>
          <div id="pill-playlet"><div role="link">短剧</div></div>
          <div id="pill-minigame"><div role="link">小游戏</div></div>
        </nav>
        <div id="promo-download">
          <span>抖音精选</span>
          <span>手机随时看更方便</span>
          <button type="button">下载 APP</button>
        </div>
      </aside>
    `;

    for (const [url, expectText] of [
      ["https://www.douyin.com/jingxuan", "已为你收起抖音刷屏推荐"],
      ["https://www.douyin.com/playlet", "已收起抖音短剧板块"],
      ["https://www.douyin.com/minigame", "已收起抖音小游戏板块"],
      ["https://www.douyin.com/ai", "已收起 AI 抖音推荐流"],
    ] as const) {
      setTestUrl(url);
      syncPortal(document);
      const host = document.getElementById("exscind-calm-portal") as HTMLElement | null;
      expect(host, url).not.toBeNull();
      expect(host?.style.position).toBe("fixed");
      expect(host?.shadowRoot?.textContent).toContain(expectText);
    }

    for (const id of ["pill-jingxuan", "pill-recommend", "pill-ai", "pill-playlet", "pill-minigame", "promo-download"]) {
      const node = document.getElementById(id) as HTMLElement;
      expect(node.getAttribute("data-exscind-pruned"), id).toBe("1");
      expect(node.style.display, id).toBe("none");
    }
    for (const id of ["pill-follow", "pill-friend", "pill-mine"]) {
      const node = document.getElementById(id) as HTMLElement;
      expect(node.hasAttribute("data-exscind-pruned"), id).toBe(false);
      expect(node.style.display, id).not.toBe("none");
    }

    // Restores pruned items cleanly when toggled off
    root.setAttribute("data-aegis-active", "0");
    syncPortal(document);
    expect(document.getElementById("exscind-calm-portal")).toBeNull();
    expect((document.getElementById("pill-playlet") as HTMLElement).hasAttribute("data-exscind-pruned")).toBe(false);
    expect((document.getElementById("pill-playlet") as HTMLElement).style.display).toBe("");
  });

  it("disables the portal pause button while focus lock is active", async () => {
    const now = 1_700_000_000_000;
    const state = createPersisted(now, "Asia/Shanghai");
    state.focus = reduceFocus(state.focus, {
      type: "start_ad_hoc",
      nowMs: now,
      durationMs: 25 * 60_000,
    }).state;
    const snap = toSnapshot(state, now);
    const previous = globalThis.chrome;
    globalThis.chrome = {
      runtime: {
        sendMessage: (_msg: unknown, cb: (reply: unknown) => void) => {
          cb({ snapshot: snap });
        },
      },
    } as unknown as typeof chrome;

    try {
      const root = document.documentElement;
      root.setAttribute("data-aegis-active", "1");
      root.setAttribute("data-aegis-cat-home", "1");
      root.setAttribute("data-aegis-site", "zhihu");
      root.setAttribute("data-aegis-route", "zhihu.home");
      setTestUrl("https://www.zhihu.com/");

      syncPortal(document);
      await Promise.resolve();

      const pauseBtn = document
        .getElementById("exscind-calm-portal")
        ?.shadowRoot?.querySelector<HTMLButtonElement>(".btn-ghost");
      expect(pauseBtn?.disabled).toBe(true);
      expect(pauseBtn?.textContent).toBe("专注锁开启中 · 暂时不能暂停");
    } finally {
      globalThis.chrome = previous;
    }
  });

  it("mounts calm cards on Reddit, Instagram, LinkedIn, and TikTok, silences TikTok/IG home media, and locks Reels/TikTok swipe switching accurately", () => {
    const root = document.documentElement;
    root.setAttribute("data-aegis-active", "1");
    root.setAttribute("data-aegis-locale", "en-US");
    root.setAttribute("data-aegis-cat-home", "1");
    root.setAttribute("data-aegis-cat-sidebar", "1");
    root.setAttribute("data-aegis-cat-section", "1");
    root.setAttribute("data-aegis-cat-nav", "1");

    // Instagram & LinkedIn home keep followed feeds instead of mounting full-page blocking calm cards
    for (const [site, route, url] of [
      ["instagram", "instagram.home", "https://www.instagram.com/"],
      ["linkedin", "linkedin.home", "https://www.linkedin.com/"],
    ] as const) {
      document.body.innerHTML = "";
      setTestUrl(url);
      root.setAttribute("data-aegis-site", site);
      root.setAttribute("data-aegis-route", route);
      syncPortal(document);
      expect(document.getElementById("exscind-calm-portal"), url).toBeNull();
    }

    for (const [site, route, url, expectTitle] of [
      ["reddit", "reddit.home", "https://www.reddit.com/", "Reddit Home Feed Hidden"],
      ["tiktok", "tiktok.home", "https://www.tiktok.com/foryou", "TikTok"],
    ] as const) {
      document.body.innerHTML = "";
      setTestUrl(url);
      root.setAttribute("data-aegis-site", site);
      root.setAttribute("data-aegis-route", route);
      syncPortal(document);
      expect(document.getElementById("exscind-calm-portal")?.shadowRoot?.textContent).toContain(expectTitle);
    }

    // TikTok home silences autoplay video
    const ttVideo = document.createElement("video");
    ttVideo.muted = false;
    vi.spyOn(ttVideo, "pause").mockImplementation(() => {});
    Object.defineProperty(ttVideo, "paused", { configurable: true, get: () => false });
    document.body.appendChild(ttVideo);
    syncPortal(document);
    expect(ttVideo.muted).toBe(true);

    // TikTok video locks swipe switching; profile grid and studio do not
    setTestUrl("https://www.tiktok.com/@alice/video/7300001");
    root.setAttribute("data-aegis-site", "tiktok");
    root.setAttribute("data-aegis-route", "tiktok.video");
    syncPortal(document);
    expect(document.getElementById("exscind-calm-portal")).toBeNull();
    const ttWheel = new WheelEvent("wheel", { deltaY: 120, bubbles: true, cancelable: true });
    document.body.dispatchEvent(ttWheel);
    expect(ttWheel.defaultPrevented).toBe(true);

    setTestUrl("https://www.tiktok.com/@alice");
    root.setAttribute("data-aegis-route", "tiktok.section");
    syncPortal(document);
    const ttProfileWheel = new WheelEvent("wheel", { deltaY: 120, bubbles: true, cancelable: true });
    document.body.dispatchEvent(ttProfileWheel);
    expect(ttProfileWheel.defaultPrevented).toBe(false);

    // Instagram /reels/ root shows calm card; single /reel/<id> locks swipe switching; /direct/* stays unlocked
    setTestUrl("https://www.instagram.com/reels/");
    root.setAttribute("data-aegis-site", "instagram");
    root.setAttribute("data-aegis-route", "instagram.reels");
    syncPortal(document);
    expect(document.getElementById("exscind-calm-portal")).not.toBeNull();

    setTestUrl("https://www.instagram.com/reel/Cx123/");
    syncPortal(document);
    expect(document.getElementById("exscind-calm-portal")).toBeNull();
    const igWheel = new WheelEvent("wheel", { deltaY: 120, bubbles: true, cancelable: true });
    document.body.dispatchEvent(igWheel);
    expect(igWheel.defaultPrevented).toBe(true);

    setTestUrl("https://www.instagram.com/direct/inbox/");
    root.setAttribute("data-aegis-route", "instagram.section");
    syncPortal(document);
    const dmWheel = new WheelEvent("wheel", { deltaY: 120, bubbles: true, cancelable: true });
    document.body.dispatchEvent(dmWheel);
    expect(dmWheel.defaultPrevented).toBe(false);
  });
});
