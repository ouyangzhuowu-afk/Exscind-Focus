import { beforeEach, describe, expect, it, vi } from "vitest";
import { syncPortal } from "./portal";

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
    root.removeAttribute("data-aegis-route");
    root.removeAttribute("data-aegis-site");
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
    expect(host?.shadowRoot?.textContent).toContain("B 站首页推荐已静默");
    expect(host?.shadowRoot?.textContent).toContain("关注动态");
    expect(host?.shadowRoot?.textContent).toContain("临时查看原首页 15 分钟");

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
      "小红书 RED 推荐已静默",
    );

    window.history.pushState({}, "", "/livelist");
    syncPortal(document);
    expect(document.getElementById("exscind-calm-portal")?.shadowRoot?.textContent).toContain(
      "小红书直播广场已静默",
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
    expect(host?.shadowRoot?.textContent).toContain("抖音推荐流已静默");

    const badge = host?.shadowRoot?.querySelector("a.badge-link") as HTMLAnchorElement | null;
    expect(badge).not.toBeNull();
    expect(badge?.href).toBe("https://exscind.pages.dev/");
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
      "抖音频道广场已静默",
    );

    setTestUrl("https://live.douyin.com/");
    syncPortal(document);
    expect(document.getElementById("exscind-calm-portal")?.shadowRoot?.textContent).toContain(
      "抖音直播广场已静默",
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
      "已锁定当前视频",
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
      "已锁定当前直播间",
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
});
