import type { SiteId } from "@aegis/core";
import { officialSiteUrl } from "../shared/endpoints";
import { todayEntry, type PublicSnapshot } from "../shared/model";

const HOST_ID = "exscind-calm-portal";
const TOAST_HOST_ID = "exscind-scroll-lock-toast";
const LOCK_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown"]);
const SCROLL_LOCK_TOAST_INTERVAL_MS = 8_000;
const SCROLL_LOCK_TOAST_DURATION_MS = 1_800;

const HOME_ROUTES = new Set([
  "bilibili.home",
  "youtube.home",
  "zhihu.home",
  "x.home",
  "xiaohongshu.explore",
  "douyin.home",
]);

const XHS_HALLS = new Set(["/red_video", "/livelist"]);

type DouyinLockMode = "off" | "video" | "live";

interface QuickLink {
  label: string;
  href: string;
}

interface PortalCopy {
  name: string;
  subtitle: string;
  searchSelectors: string;
  links: readonly QuickLink[];
  pauseLabel: string;
}

function parseUrl(href: string): URL | null {
  try {
    return new URL(href);
  } catch {
    return null;
  }
}

function normalizedPath(url: URL | null): string {
  const path = url?.pathname ?? "/";
  return path.length > 1 && path.endsWith("/") ? path.replace(/\/+$/, "") : path;
}

function pagePath(href: string): string {
  return normalizedPath(parseUrl(href));
}

function hasDouyinModal(href: string): boolean {
  const parsed = parseUrl(href);
  return Boolean(parsed?.searchParams.get("modal_id"));
}

function isDouyinLiveRoom(href: string): boolean {
  const parsed = parseUrl(href);
  if (!parsed) return false;
  return parsed.hostname.toLowerCase() === "live.douyin.com" && normalizedPath(parsed) !== "/";
}

function isDouyinWhitelistedPage(href: string): boolean {
  const parsed = parseUrl(href);
  if (!parsed) return false;
  const host = parsed.hostname.toLowerCase();
  if (host === "creator.douyin.com") return true;
  const path = normalizedPath(parsed);
  if (host === "live.douyin.com") return path !== "/";
  if (hasDouyinModal(href)) return true;
  return (
    path === "/search" ||
    path.startsWith("/search/") ||
    path === "/video" ||
    path.startsWith("/video/") ||
    path === "/note" ||
    path.startsWith("/note/") ||
    path === "/follow" ||
    path.startsWith("/follow/") ||
    path === "/friend" ||
    path.startsWith("/friend/") ||
    path === "/user" ||
    path.startsWith("/user/")
  );
}

function isDouyinFollowOrFriend(href: string): boolean {
  const parsed = parseUrl(href);
  if (!parsed) return false;
  const host = parsed.hostname.toLowerCase();
  if (host === "live.douyin.com" || host === "creator.douyin.com") return false;
  const path = normalizedPath(parsed);
  return (
    path === "/follow" ||
    path.startsWith("/follow/") ||
    path === "/friend" ||
    path.startsWith("/friend/")
  );
}

const SITE_PORTAL: Record<
  SiteId,
  {
    name: string;
    subtitle: string;
    searchSelectors: string;
    links: readonly QuickLink[];
  }
> = {
  bilibili: {
    name: "B 站首页推荐已静默",
    subtitle: "已为你挡下首页瀑布流、轮播Banner与频道广告，顶栏搜索与个人资产完整保留。",
    searchSelectors: "input.nav-search-input, input[placeholder*='搜索']",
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
    searchSelectors: "ytd-searchbox input#search, input#search",
    links: [
      { label: "订阅内容", href: "/feed/subscriptions" },
      { label: "稍后观看", href: "/playlist?list=WL" },
      { label: "历史记录", href: "/feed/history" },
    ],
  },
  zhihu: {
    name: "知乎首页推荐与热榜已静默",
    subtitle: "已过滤信息流与热榜诱饵，保留站内搜索与你主动关注的动态。",
    searchSelectors: "input.SearchBar-input, input[type='search']",
    links: [
      { label: "关注动态", href: "/follow" },
      { label: "我的收藏", href: "/collections" },
      { label: "创作中心", href: "/creator" },
    ],
  },
  x: {
    name: "X「为你推荐」已静默",
    subtitle: "已隐藏默认算法推荐与右侧趋势，可切换「正在关注」或使用搜索与书签。",
    searchSelectors: "[data-testid='SearchBox_Search_Input']",
    links: [
      { label: "我的书签", href: "/i/bookmarks" },
      { label: "我的列表", href: "/i/lists" },
      { label: "站内搜索", href: "/search" },
    ],
  },
  xiaohongshu: {
    name: "小红书发现流已静默",
    subtitle: "已隐藏首页瀑布流与商业推广，保留顶部搜索与个人收藏入口。",
    searchSelectors: "input.search-input, #search-input",
    links: [
      { label: "我的收藏", href: "/user/profile" },
      { label: "消息通知", href: "/notification" },
      { label: "创作中心", href: "https://creator.xiaohongshu.com/" },
    ],
  },
  douyin: {
    name: "抖音推荐流已静默",
    subtitle: "已屏蔽精选、推荐、AI抖音、短剧、小游戏与信息流广告；保留顶部搜索、关注、朋友与我的。",
    searchSelectors: "input[data-e2e='searchbar-input'], input[placeholder*='搜索']",
    links: [
      { label: "关注", href: "/follow" },
      { label: "朋友", href: "/friend" },
      { label: "我的", href: "/user/self" },
    ],
  },
};

function douyinOverlayTitle(href: string): { name: string; subtitle: string } {
  const parsed = parseUrl(href);
  const host = parsed?.hostname.toLowerCase() ?? "";
  const path = normalizedPath(parsed);
  if (host === "live.douyin.com") {
    return {
      name: "抖音直播广场已静默",
      subtitle: "已隐藏直播广场瀑布流并静音后台媒体，顶部搜索与直播间直达完整保留。",
    };
  }
  if (path === "/playlet" || path.startsWith("/playlet/") || path === "/series" || path.startsWith("/series/") || path === "/drama" || path.startsWith("/drama/")) {
    return {
      name: "抖音短剧板块已静默",
      subtitle: "已拦截短剧娱乐流并静音后台媒体，保留顶部搜索、关注、朋友与我的。",
    };
  }
  if (path === "/game" || path.startsWith("/game/") || path === "/minigame" || path.startsWith("/minigame/")) {
    return {
      name: "抖音小游戏板块已静默",
      subtitle: "已拦截小游戏娱乐入口与内容，保留顶部搜索、关注、朋友与我的。",
    };
  }
  if (path === "/ai" || path.startsWith("/ai/") || path === "/aisearch" || path.startsWith("/aisearch/")) {
    return {
      name: "AI 抖音娱乐流已静默",
      subtitle: "已屏蔽 AI 抖音娱乐入口，如需检索请使用顶部站内搜索框。",
    };
  }
  if (path === "/channel" || path.startsWith("/channel/") || path === "/vs") {
    return {
      name: "抖音频道广场已静默",
      subtitle: "已屏蔽频道与放映厅瀑布流，保留顶部搜索、关注、朋友与我的。",
    };
  }
  return {
    name: SITE_PORTAL.douyin.name,
    subtitle: SITE_PORTAL.douyin.subtitle,
  };
}

function portalCopy(doc: Document, site: SiteId, route: string): PortalCopy | null {
  const href = doc.defaultView?.location.href ?? "";
  const path = pagePath(href);
  if (site === "xiaohongshu" && XHS_HALLS.has(path)) {
    const red = path === "/red_video";
    const base = SITE_PORTAL.xiaohongshu;
    return {
      name: red ? "小红书 RED 推荐已静默" : "小红书直播广场已静默",
      subtitle: red
        ? "已隐藏 RED 推荐视频。顶部搜索、个人主页、消息和发布都还在。"
        : "已隐藏直播广场。顶部搜索、个人主页、消息和发布都还在。",
      searchSelectors: base.searchSelectors,
      links: base.links,
      pauseLabel: "临时查看这一页 15 分钟",
    };
  }
  if (site === "douyin") {
    if (isDouyinWhitelistedPage(href)) return null;
    const base = SITE_PORTAL.douyin;
    const title = douyinOverlayTitle(href);
    return {
      name: title.name,
      subtitle: title.subtitle,
      searchSelectors: base.searchSelectors,
      links: base.links,
      pauseLabel: "临时查看这一页 15 分钟",
    };
  }
  if (!HOME_ROUTES.has(route) || !(site in SITE_PORTAL)) return null;
  const meta = SITE_PORTAL[site];
  return { ...meta, pauseLabel: "临时查看原首页 15 分钟" };
}

function portalCss(dark: boolean, fullOverlay = false): string {
  const bg = dark ? "#09090B" : "#FFFFFF";
  const sub = dark ? "#121215" : "#F4F4F5";
  const border = dark ? "rgba(255,255,255,0.10)" : "#E4E4E7";
  const text = dark ? "#EDEDED" : "#09090B";
  const muted = dark ? "#8C8C96" : "#71717A";
  const accent = dark ? "#FFFFFF" : "#09090B";
  const accentSoft = dark ? "rgba(255,255,255,0.08)" : "rgba(9,9,11,0.06)";
  const shadow = dark
    ? "0 24px 70px -18px rgba(0,0,0,0.85), inset 0 1px 0 rgba(255,255,255,0.08)"
    : "0 16px 40px -12px rgba(9,9,11,0.10), inset 0 1px 0 rgba(255,255,255,0.9)";

  return `
    :host {
      all: initial;
      display: block;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
    }
    .wrap {
      max-width: 560px;
      ${fullOverlay ? "width: 100%; margin: 0 auto;" : "margin: 76px auto 48px;"}
      padding: 0 16px;
      box-sizing: border-box;
    }
    .card {
      background: ${bg};
      border: 1px solid ${border};
      border-radius: 16px;
      padding: 24px 26px;
      color: ${text};
      box-shadow: ${shadow};
    }
    .top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 4px 10px;
      border-radius: 999px;
      background: ${accentSoft};
      color: ${accent};
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.01em;
    }
    a.badge-link {
      text-decoration: none;
      transition: opacity 140ms ease;
    }
    a.badge-link:hover {
      opacity: 0.85;
    }
    .dot {
      width: 6px;
      height: 6px;
      border-radius: 999px;
      background: ${accent};
    }
    .stat {
      font-size: 12px;
      color: ${muted};
      font-variant-numeric: tabular-nums;
    }
    h2 {
      margin: 14px 0 6px;
      font-size: 18px;
      font-weight: 600;
      letter-spacing: -0.02em;
      color: ${text};
    }
    p {
      margin: 0;
      font-size: 13.5px;
      line-height: 1.6;
      color: ${muted};
    }
    .links {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 18px;
    }
    .chip {
      display: inline-flex;
      align-items: center;
      padding: 7px 13px;
      border-radius: 10px;
      border: 1px solid ${border};
      background: ${sub};
      color: ${text};
      font-size: 13px;
      font-weight: 500;
      text-decoration: none;
      transition: border-color 140ms ease, transform 120ms ease;
    }
    .chip:hover {
      border-color: ${accent};
      transform: translateY(-1px);
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      margin-top: 20px;
      padding-top: 16px;
      border-top: 1px solid ${border};
    }
    .btn-primary {
      appearance: none;
      border: 1px solid ${accent};
      background: ${accent};
      color: ${dark ? "#000000" : "#FFFFFF"};
      border-radius: 8px;
      padding: 8px 15px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .btn-ghost {
      appearance: none;
      border: 1px solid ${border};
      background: transparent;
      color: ${muted};
      border-radius: 10px;
      padding: 8px 13px;
      font-size: 12.5px;
      font-weight: 500;
      cursor: pointer;
    }
    .btn-ghost:hover {
      color: ${text};
      border-color: ${muted};
    }
  `;
}

function isDarkPage(doc: Document): boolean {
  const bg = doc.defaultView?.getComputedStyle(doc.documentElement).colorScheme ?? "";
  if (bg.includes("dark")) return true;
  if (doc.documentElement.hasAttribute("dark")) return true;
  return doc.documentElement.dataset.theme === "dark";
}

function sendExtensionMessage<T>(message: unknown): Promise<T | null> {
  const api = (globalThis as { chrome?: typeof chrome }).chrome?.runtime;
  if (!api?.sendMessage) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      api.sendMessage(message, (reply: T) => resolve(reply ?? null));
    } catch {
      resolve(null);
    }
  });
}

interface MediaSilenceState {
  active: boolean;
  observer: MutationObserver;
  sweepTimer: number | null;
  onPlay: (event: Event) => void;
  originalMuted: WeakMap<HTMLMediaElement, boolean>;
}

const mediaSilenceStates = new WeakMap<Document, MediaSilenceState>();

function silenceMediaElement(el: HTMLMediaElement, state: MediaSilenceState): void {
  if (!state.originalMuted.has(el)) {
    state.originalMuted.set(el, el.muted);
  }
  el.setAttribute("data-exscind-silenced", "1");
  el.muted = true;
  if (!el.paused) {
    try {
      el.pause();
    } catch {
      // Ignore synthetic/detached media elements that throw on pause().
    }
  }
}

export function syncMediaSilence(doc: Document, shouldSilence: boolean): void {
  let state = mediaSilenceStates.get(doc);
  if (!shouldSilence) {
    if (!state || !state.active) return;
    state.active = false;
    state.observer.disconnect();
    if (state.sweepTimer !== null) {
      (doc.defaultView ?? globalThis).clearInterval(state.sweepTimer);
      state.sweepTimer = null;
    }
    doc.removeEventListener("play", state.onPlay, true);
    doc.removeEventListener("playing", state.onPlay, true);
    for (const el of doc.querySelectorAll<HTMLMediaElement>("[data-exscind-silenced='1']")) {
      const prevMuted = state.originalMuted.get(el);
      if (prevMuted !== undefined) {
        el.muted = prevMuted;
        state.originalMuted.delete(el);
      }
      el.removeAttribute("data-exscind-silenced");
    }
    return;
  }

  if (!state) {
    const originalMuted = new WeakMap<HTMLMediaElement, boolean>();
    const onPlay = (event: Event) => {
      if (!state?.active) return;
      const target = event.target;
      if (
        target instanceof HTMLMediaElement ||
        (typeof HTMLVideoElement !== "undefined" && target instanceof HTMLVideoElement) ||
        (typeof HTMLAudioElement !== "undefined" && target instanceof HTMLAudioElement)
      ) {
        silenceMediaElement(target, state);
      }
    };
    const observer = new MutationObserver(() => {
      if (!state?.active) return;
      for (const el of doc.querySelectorAll<HTMLMediaElement>("video, audio")) {
        silenceMediaElement(el, state);
      }
    });
    state = { active: false, observer, sweepTimer: null, onPlay, originalMuted };
    mediaSilenceStates.set(doc, state);
  }

  if (!state.active) {
    state.active = true;
    doc.addEventListener("play", state.onPlay, true);
    doc.addEventListener("playing", state.onPlay, true);
    if (doc.documentElement) {
      state.observer.observe(doc.documentElement, { childList: true, subtree: true });
    }
    state.sweepTimer = (doc.defaultView ?? globalThis).setInterval(() => {
      if (!state?.active) return;
      for (const el of doc.querySelectorAll<HTMLMediaElement>("video, audio")) {
        silenceMediaElement(el, state);
      }
    }, 500) as unknown as number;
  }
  for (const el of doc.querySelectorAll<HTMLMediaElement>("video, audio")) {
    silenceMediaElement(el, state);
  }
}

interface ScrollLockState {
  mode: DouyinLockMode;
  lastToastAt: number;
  toastTimer: number | null;
  attached: boolean;
  onWheel: (event: WheelEvent) => void;
  onKeyDown: (event: KeyboardEvent) => void;
}

const scrollLockStates = new WeakMap<Window, ScrollLockState>();

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  return (target as HTMLElement).isContentEditable === true;
}

function hasScrollableSubContainerHeadroom(
  win: Window,
  doc: Document,
  target: EventTarget | null,
  deltaY: number,
): boolean {
  let current: Element | null =
    target instanceof Element ? target : ((target as Node | null)?.parentElement ?? null);
  while (current && current !== doc.body && current !== doc.documentElement) {
    const style = win.getComputedStyle(current);
    const oy = style.overflowY;
    if ((oy === "auto" || oy === "scroll" || oy === "overlay") && current.scrollHeight > current.clientHeight + 1) {
      if (deltaY > 0 && current.scrollTop + current.clientHeight < current.scrollHeight - 1) {
        return true;
      }
      if (deltaY < 0 && current.scrollTop > 1) {
        return true;
      }
    }
    current = current.parentElement;
  }
  return false;
}

function clearScrollLockToast(win: Window, state: ScrollLockState): void {
  if (state.toastTimer !== null) {
    win.clearTimeout(state.toastTimer);
    state.toastTimer = null;
  }
  win.document.getElementById(TOAST_HOST_ID)?.remove();
}

function showScrollLockToast(win: Window, state: ScrollLockState): void {
  if (state.mode === "off") return;
  const now = Date.now();
  if (now - state.lastToastAt < SCROLL_LOCK_TOAST_INTERVAL_MS) return;
  state.lastToastAt = now;

  const doc = win.document;
  const body = doc.body;
  if (!body) return;

  if (state.toastTimer !== null) {
    win.clearTimeout(state.toastTimer);
  }
  const host = doc.getElementById(TOAST_HOST_ID) ?? doc.createElement("div");
  host.id = TOAST_HOST_ID;
  host.style.cssText =
    "position:fixed;bottom:28px;left:50%;transform:translateX(-50%);z-index:2147483647;pointer-events:none;";
  if (!host.parentElement) {
    body.appendChild(host);
  }
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });
  const text =
    state.mode === "live"
      ? "已锁定当前直播间 · 净化开启期间禁止滑切其他直播间"
      : "已锁定当前视频 · 净化开启期间禁止上下滑切换（可正常滚动评论区）";
  const dark = isDarkPage(doc);
  shadow.innerHTML = `<style>
    .pill{padding:9px 15px;border-radius:999px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;font-size:12.5px;font-weight:500;white-space:nowrap;box-shadow:0 12px 32px rgba(0,0,0,0.32);border:1px solid ${dark ? "rgba(255,255,255,0.14)" : "rgba(9,9,11,0.12)"};background:${dark ? "rgba(18,18,22,0.94)" : "rgba(255,255,255,0.96)"};color:${dark ? "#EDEDED" : "#09090B"};}
  </style><div class="pill" role="status" aria-live="polite">${text}</div>`;

  state.toastTimer = win.setTimeout(() => {
    state.toastTimer = null;
    doc.getElementById(TOAST_HOST_ID)?.remove();
  }, SCROLL_LOCK_TOAST_DURATION_MS);
}

export function syncScrollSwitchLock(win: Window, mode: DouyinLockMode): void {
  let state = scrollLockStates.get(win);
  if (mode === "off") {
    if (!state) return;
    state.mode = "off";
    if (state.attached) {
      win.removeEventListener("wheel", state.onWheel, true);
      win.removeEventListener("mousewheel", state.onWheel as EventListener, true);
      win.removeEventListener("keydown", state.onKeyDown, true);
      state.attached = false;
    }
    clearScrollLockToast(win, state);
    return;
  }

  if (!state) {
    state = {
      mode,
      lastToastAt: 0,
      toastTimer: null,
      attached: false,
      onWheel: (event: WheelEvent) => {
        if (!state || state.mode === "off") return;
        if (win.document.documentElement.getAttribute("data-aegis-active") !== "1") return;
        if (event.ctrlKey || event.metaKey) return;
        const rawDelta =
          event.deltaY !== 0
            ? event.deltaY
            : ((event as unknown as { wheelDeltaY?: number; wheelDelta?: number }).wheelDeltaY ??
              (event as unknown as { wheelDelta?: number }).wheelDelta ??
              0);
        if (Math.abs(rawDelta) === 0) return;
        const deltaY = event.deltaY !== 0 ? event.deltaY : -rawDelta;
        if (hasScrollableSubContainerHeadroom(win, win.document, event.target, deltaY)) {
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        showScrollLockToast(win, state);
      },
      onKeyDown: (event: KeyboardEvent) => {
        if (!state || state.mode === "off") return;
        if (win.document.documentElement.getAttribute("data-aegis-active") !== "1") return;
        if (!LOCK_KEYS.has(event.key)) return;
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (isEditableElement(event.target) || isEditableElement(win.document.activeElement)) {
          return;
        }
        const deltaY = event.key === "ArrowDown" || event.key === "PageDown" ? 1 : -1;
        if (hasScrollableSubContainerHeadroom(win, win.document, event.target, deltaY)) {
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        showScrollLockToast(win, state);
      },
    };
    scrollLockStates.set(win, state);
  }

  state.mode = mode;
  if (!state.attached) {
    win.addEventListener("wheel", state.onWheel, { capture: true, passive: false });
    win.addEventListener("mousewheel", state.onWheel as EventListener, { capture: true, passive: false });
    win.addEventListener("keydown", state.onKeyDown, { capture: true });
    state.attached = true;
  }
}

const DOUYIN_SIDEBAR_PRUNE_LABEL = /^(?:精选|抖音精选|推荐|AI\s*抖音|短剧|小游戏|直播|放映厅|发现|热点|小剧场)$/;
const DOUYIN_HEADER_PRUNE_LABEL = /^(?:充钻石|客户端|壁纸|下载客户端)$/;
const DOUYIN_WHITELIST_LABEL = /^(?:关注|朋友|我的|通知|消息|投稿|私信|个人中心)$/;

const prunedStyles = new WeakMap<HTMLElement, { display: string; priority: string }>();

function firstLineLabel(el: Element): string {
  const raw = (el.textContent ?? "").trim();
  if (!raw) return "";
  const first = raw.split(/\r?\n/)[0]?.trim() ?? "";
  return first.replace(/\s+/g, " ").replace(/[0-9]+[+]?$/, "").trim();
}

function isProtectedDouyinNode(el: Element): boolean {
  if (el.id === HOST_ID || el.id === TOAST_HOST_ID || el.closest(`#${HOST_ID}`)) return true;
  const tag = el.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "HTML" || tag === "BODY") return true;
  if (el.querySelector("input[data-e2e='searchbar-input'], a[href*='/follow'], a[href*='/friend'], a[href*='/user/self']")) {
    return true;
  }
  if (el instanceof HTMLAnchorElement) {
    const href = el.getAttribute("href") ?? "";
    if (href.includes("/follow") || href.includes("/friend") || href.includes("/user/self") || href.includes("/search")) {
      return true;
    }
  }
  const label = firstLineLabel(el);
  return DOUYIN_WHITELIST_LABEL.test(label);
}

function containsProtectedLabel(el: Element): boolean {
  if (isProtectedDouyinNode(el)) return true;
  for (const child of el.querySelectorAll("a, button, span, div, p")) {
    if (isProtectedDouyinNode(child)) return true;
  }
  return false;
}

function markPruned(el: HTMLElement): void {
  if (el.getAttribute("data-exscind-pruned") === "1") return;
  prunedStyles.set(el, {
    display: el.style.getPropertyValue("display"),
    priority: el.style.getPropertyPriority("display"),
  });
  el.setAttribute("data-exscind-pruned", "1");
  el.style.setProperty("display", "none", "important");
}

function liftSinglePillContainer(el: HTMLElement, maxHeight: number, maxWidth: number): HTMLElement {
  let current: HTMLElement = el;
  const baseTextLen = (el.textContent ?? "").trim().length;
  for (let depth = 0; depth < 3; depth += 1) {
    const parent = current.parentElement;
    if (!parent) break;
    const pTag = parent.tagName;
    if (pTag === "BODY" || pTag === "HTML" || pTag === "NAV" || pTag === "ASIDE" || pTag === "HEADER" || pTag === "MAIN") {
      break;
    }
    if (parent.getAttribute("data-e2e") === "douyin-navigation") break;
    if (containsProtectedLabel(parent)) break;
    const rect = parent.getBoundingClientRect();
    if (rect.height > 0 && (rect.height > maxHeight || rect.width > maxWidth)) break;
    const pText = (parent.textContent ?? "").trim();
    if (pText.length > baseTextLen + 20) break;
    current = parent;
  }
  return current;
}

export function syncDouyinChromePrune(doc: Document, shouldPrune: boolean): void {
  if (!shouldPrune) {
    for (const el of doc.querySelectorAll<HTMLElement>("[data-exscind-pruned='1']")) {
      const prev = prunedStyles.get(el);
      if (prev && prev.display) {
        el.style.setProperty("display", prev.display, prev.priority);
      } else {
        el.style.removeProperty("display");
      }
      el.removeAttribute("data-exscind-pruned");
    }
    return;
  }

  for (const selector of [
    "[data-e2e='video-switch-next-area']",
    "[data-e2e='video-switch-prev-area']",
    "[data-e2e='live-switch-prev']",
    "[data-e2e='live-switch-next']",
    "[data-e2e='live-slide-guide']",
    ".xgplayer-playswitch-prev",
    ".xgplayer-playswitch-next",
    "[aria-label='上一个']",
    "[aria-label='下一个']",
  ]) {
    for (const el of doc.querySelectorAll<HTMLElement>(selector)) {
      if (!isProtectedDouyinNode(el)) markPruned(el);
    }
  }

  const navRoot = doc.querySelector("[data-e2e='douyin-navigation']");
  for (const el of doc.querySelectorAll<HTMLElement>("a, button, [role='link'], [role='menuitem'], [role='tab'], li, div, span")) {
    if (el.getAttribute("data-exscind-pruned") === "1") continue;
    if (isProtectedDouyinNode(el)) continue;

    const rawText = (el.textContent ?? "").trim();
    if (!rawText || rawText.length > 48) continue;

    const rect = el.getBoundingClientRect();
    const hasLayout = rect.width > 0 && rect.height > 0;

    // 1) Bottom-left download APP promo box
    if (rawText.includes("下载 APP") || rawText.includes("下载App") || rawText.includes("手机随时看更方便")) {
      if (el.children.length <= 4 && !containsProtectedLabel(el)) {
        if (!hasLayout || (rect.left < 280 && rect.width <= 260 && rect.height <= 220)) {
          markPruned(liftSinglePillContainer(el, 220, 260));
          continue;
        }
      }
    }

    const label = firstLineLabel(el);
    if (!label) continue;

    // 2) Top-right header noise (充钻石, 客户端, 壁纸)
    if (DOUYIN_HEADER_PRUNE_LABEL.test(label) && !containsProtectedLabel(el)) {
      const inHeader = Boolean(el.closest("header")) || (hasLayout ? rect.top < 100 && rect.width < 160 : el.children.length <= 2);
      if (inHeader) {
        markPruned(liftSinglePillContainer(el, 68, 160));
        continue;
      }
    }

    // 3) Left sidebar entertainment entries (精选, 推荐, AI抖音, 短剧, 小游戏, 直播, 放映厅)
    if (DOUYIN_SIDEBAR_PRUNE_LABEL.test(label) && !containsProtectedLabel(el)) {
      const inNav =
        Boolean(navRoot?.contains(el)) ||
        Boolean(el.closest("nav, aside")) ||
        (hasLayout ? rect.left < 260 && rect.width <= 250 && rect.height <= 72 : el.children.length <= 3);
      if (inNav) {
        markPruned(liftSinglePillContainer(el, 68, 250));
      }
    }
  }
}

function applyDouyinOverlayStyle(doc: Document, host: HTMLElement, dark: boolean, href: string): void {
  const parsed = parseUrl(href);
  const liveHost = parsed?.hostname.toLowerCase() === "live.douyin.com";
  const win = doc.defaultView;
  const searchEl = doc.querySelector("input[data-e2e='searchbar-input'], input[placeholder*='搜索']");
  const searchRect = searchEl?.getBoundingClientRect();
  const top =
    searchRect && searchRect.height > 0 && searchRect.bottom > 0 && searchRect.bottom < 120
      ? Math.max(56, Math.min(110, Math.round(searchRect.bottom + 14)))
      : 72;

  let left = 0;
  if (!liveHost && (win?.innerWidth ?? 1280) >= 640) {
    const navEl =
      doc.querySelector("[data-e2e='douyin-navigation']") ??
      doc.querySelector("a[href*='/follow']")?.closest("nav, aside") ??
      null;
    const navRect = navEl?.getBoundingClientRect();
    left =
      navRect && navRect.width > 40 && navRect.width <= 240 && navRect.left <= 40
        ? Math.max(0, Math.min(220, Math.round(navRect.right)))
        : 172;
  }

  host.style.cssText = `position:fixed;top:${top}px;left:${left}px;right:0;bottom:0;z-index:2147483640;display:flex;align-items:center;justify-content:center;padding:24px 16px;overflow-y:auto;box-sizing:border-box;background:${dark ? "#09090B" : "#FAFAFA"};`;
}

function douyinLockMode(
  site: SiteId,
  route: string,
  href: string,
  active: boolean,
  catHome: boolean,
  catSidebar: boolean,
  catSection: boolean,
  hallMounted: boolean,
): DouyinLockMode {
  if (!active || site !== "douyin" || hallMounted) return "off";
  if (isDouyinLiveRoom(href) && catSection) return "live";
  if (route === "douyin.video" && catSidebar) return "video";
  if (route === "douyin.home" && hasDouyinModal(href) && catHome) return "video";
  if (route === "douyin.section" && catSection && isDouyinFollowOrFriend(href)) return "video";
  if ((route === "douyin.search" || route === "douyin.section") && hasDouyinModal(href) && catSection) {
    return "video";
  }
  return "off";
}

export function syncPortal(doc: Document): void {
  const root = doc.documentElement;
  const active = root.getAttribute("data-aegis-active") === "1";
  const catHome = root.getAttribute("data-aegis-cat-home") === "1";
  const catSidebar = root.getAttribute("data-aegis-cat-sidebar") === "1";
  const catSection = root.getAttribute("data-aegis-cat-section") === "1";
  const catNav = root.getAttribute("data-aegis-cat-nav") === "1";
  const route = root.getAttribute("data-aegis-route") ?? "";
  const site = (root.getAttribute("data-aegis-site") ?? "") as SiteId;
  const href = doc.defaultView?.location.href ?? "";
  const path = pagePath(href);
  const hall =
    (site === "xiaohongshu" && XHS_HALLS.has(path)) ||
    (site === "douyin" && route === "douyin.section" && !isDouyinWhitelistedPage(href));

  const existing = doc.getElementById(HOST_ID);
  const xFollowingActive =
    site === "x" &&
    route === "x.home" &&
    Boolean(
      doc.querySelector(
        "[data-testid='primaryColumn'] [role='tablist'] > div:nth-child(2) [role='tab'][aria-selected='true'], [data-testid='primaryColumn'] [role='tablist'] [role='presentation']:nth-child(2) [role='tab'][aria-selected='true']",
      ),
    );
  const categoryOn = hall ? catSection : catHome;
  const meta = portalCopy(doc, site, route);
  const showPortal = active && categoryOn && meta !== null && !xFollowingActive;

  syncDouyinChromePrune(doc, site === "douyin" && active && catNav);
  syncMediaSilence(doc, site === "douyin" && showPortal);
  if (doc.defaultView) {
    syncScrollSwitchLock(
      doc.defaultView,
      douyinLockMode(site, route, href, active, catHome, catSidebar, catSection, showPortal),
    );
  }

  if (!showPortal || !meta) {
    existing?.remove();
    return;
  }

  const body = doc.body;
  if (!body) return;

  const host = existing ?? doc.createElement("div");
  host.id = HOST_ID;
  host.setAttribute("data-exscind-site", site);
  if (!existing) {
    body.appendChild(host);
  }

  const dark = isDarkPage(doc);
  if (site === "douyin") {
    applyDouyinOverlayStyle(doc, host, dark, href);
  } else {
    host.style.cssText = "";
  }

  const renderKey = `${site}:${route}:${meta.name}:${dark ? 1 : 0}`;
  if (existing && existing.getAttribute("data-exscind-key") === renderKey) {
    return;
  }
  host.setAttribute("data-exscind-key", renderKey);

  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  shadow.innerHTML = "";
  const style = doc.createElement("style");
  style.textContent = portalCss(dark, site === "douyin");

  const wrap = doc.createElement("div");
  wrap.className = "wrap";

  const card = doc.createElement("section");
  card.className = "card";
  card.setAttribute("aria-label", meta.name);

  const top = doc.createElement("div");
  top.className = "top";

  const badge = doc.createElement("a");
  badge.className = "badge badge-link";
  badge.href = officialSiteUrl();
  badge.target = "_blank";
  badge.rel = "noopener noreferrer";
  badge.setAttribute("aria-label", "访问 Exscind 剔刃官网");
  const dot = doc.createElement("span");
  dot.className = "dot";
  const badgeText = doc.createElement("span");
  badgeText.textContent = "EXSCIND 剔刃 · 静默模式";
  badge.append(dot, badgeText);

  const stat = doc.createElement("span");
  stat.className = "stat";
  stat.textContent = "0ms 首帧静默";
  top.append(badge, stat);

  const title = doc.createElement("h2");
  title.textContent = meta.name;

  const desc = doc.createElement("p");
  desc.textContent = meta.subtitle;

  const links = doc.createElement("nav");
  links.className = "links";
  for (const item of meta.links) {
    const a = doc.createElement("a");
    a.className = "chip";
    a.href = item.href;
    a.textContent = item.label;
    links.appendChild(a);
  }

  const actions = doc.createElement("div");
  actions.className = "actions";

  const searchBtn = doc.createElement("button");
  searchBtn.type = "button";
  searchBtn.className = "btn-primary";
  searchBtn.textContent = "聚焦站内搜索框";
  searchBtn.addEventListener("click", () => {
    const input = doc.querySelector<HTMLInputElement>(meta.searchSelectors);
    if (input) {
      input.focus();
      input.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  });

  const pauseBtn = doc.createElement("button");
  pauseBtn.type = "button";
  pauseBtn.className = "btn-ghost";
  pauseBtn.textContent = meta.pauseLabel;
  pauseBtn.addEventListener("click", () => {
    void sendExtensionMessage({
      type: "pause-page",
      feedback: false,
      url: doc.defaultView?.location.href ?? "",
      tabId: -1,
    });
  });

  actions.append(searchBtn, pauseBtn);
  card.append(top, title, desc, links, actions);
  wrap.appendChild(card);
  shadow.append(style, wrap);

  void sendExtensionMessage<{ snapshot?: PublicSnapshot }>({ type: "get-snapshot" }).then((reply) => {
    const snap = reply?.snapshot;
    if (!snap) return;
    const today = todayEntry(snap.ledger, snap.today);
    stat.textContent = `今日已挡下 ${today.elementsHidden} 处诱饵`;
  });
}

export function startPortal(win: Window): void {
  const flagged = win as Window & { __exscindPortal?: boolean };
  if (flagged.__exscindPortal) {
    syncPortal(win.document);
    return;
  }
  flagged.__exscindPortal = true;

  let bodyObserver: MutationObserver | null = null;
  let scheduled = false;

  const ensureBodyObserver = () => {
    const root = win.document.documentElement;
    const want =
      root.getAttribute("data-aegis-site") === "douyin" &&
      root.getAttribute("data-aegis-active") === "1";
    if (!want) {
      if (bodyObserver) {
        bodyObserver.disconnect();
        bodyObserver = null;
      }
      return;
    }
    if (bodyObserver || !win.document.body) return;
    bodyObserver = new MutationObserver(() => {
      if (scheduled) return;
      scheduled = true;
      const tick = () => {
        scheduled = false;
        syncPortal(win.document);
      };
      if (typeof win.requestAnimationFrame === "function") {
        win.requestAnimationFrame(tick);
      } else {
        win.setTimeout(tick, 16);
      }
    });
    bodyObserver.observe(win.document.body, { childList: true, subtree: true });
  };

  const run = () => {
    syncPortal(win.document);
    ensureBodyObserver();
  };
  if (win.document.body) {
    run();
  } else {
    win.addEventListener("DOMContentLoaded", run, { once: true });
  }

  const observer = new MutationObserver(run);
  observer.observe(win.document.documentElement, {
    attributes: true,
    attributeFilter: [
      "data-aegis-active",
      "data-aegis-cat-home",
      "data-aegis-cat-sidebar",
      "data-aegis-cat-section",
      "data-aegis-cat-nav",
      "data-aegis-route",
      "data-aegis-site",
    ],
  });
  win.addEventListener("resize", () => {
    if (win.document.documentElement.getAttribute("data-aegis-site") === "douyin") {
      syncPortal(win.document);
    }
  });
  let href = win.location.href;
  win.setInterval(() => {
    if (win.location.href === href) return;
    href = win.location.href;
    run();
  }, 500);
}

if (typeof window !== "undefined" && import.meta.env.MODE !== "test") {
  startPortal(window);
}
