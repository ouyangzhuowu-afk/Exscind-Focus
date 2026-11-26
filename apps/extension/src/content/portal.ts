import type { SiteId } from "@aegis/core";
import { todayEntry, type PublicSnapshot } from "../shared/model";

const HOST_ID = "exscind-calm-portal";

const HOME_ROUTES = new Set([
  "bilibili.home",
  "youtube.home",
  "zhihu.home",
  "x.home",
  "xiaohongshu.explore",
]);

const XHS_HALLS = new Set(["/red_video", "/livelist"]);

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

function pagePath(href: string): string {
  try {
    const path = new URL(href).pathname;
    return path.length > 1 && path.endsWith("/") ? path.replace(/\/+$/, "") : path;
  } catch {
    return "/";
  }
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
};

function portalCopy(doc: Document, site: SiteId, route: string): PortalCopy | null {
  const path = pagePath(doc.defaultView?.location.href ?? "");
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
  if (!HOME_ROUTES.has(route) || !(site in SITE_PORTAL)) return null;
  const meta = SITE_PORTAL[site];
  return { ...meta, pauseLabel: "临时查看原首页 15 分钟" };
}

function portalCss(dark: boolean): string {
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
      margin: 76px auto 48px;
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

export function syncPortal(doc: Document): void {
  const root = doc.documentElement;
  const active = root.getAttribute("data-aegis-active") === "1";
  const catHome = root.getAttribute("data-aegis-cat-home") === "1";
  const catSection = root.getAttribute("data-aegis-cat-section") === "1";
  const route = root.getAttribute("data-aegis-route") ?? "";
  const site = (root.getAttribute("data-aegis-site") ?? "") as SiteId;
  const path = pagePath(doc.defaultView?.location.href ?? "");
  const hall = site === "xiaohongshu" && XHS_HALLS.has(path);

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
  if (!active || !categoryOn || !meta || xFollowingActive) {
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

  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });
  const dark = isDarkPage(doc);

  shadow.innerHTML = "";
  const style = doc.createElement("style");
  style.textContent = portalCss(dark);

  const wrap = doc.createElement("div");
  wrap.className = "wrap";

  const card = doc.createElement("section");
  card.className = "card";
  card.setAttribute("aria-label", meta.name);

  const top = doc.createElement("div");
  top.className = "top";

  const badge = doc.createElement("span");
  badge.className = "badge";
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

  const run = () => syncPortal(win.document);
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
      "data-aegis-cat-section",
      "data-aegis-route",
      "data-aegis-site",
    ],
  });
  let href = win.location.href;
  win.setInterval(() => {
    if (win.location.href === href) return;
    href = win.location.href;
    syncPortal(win.document);
  }, 500);
}

if (typeof window !== "undefined" && import.meta.env.MODE !== "test") {
  startPortal(window);
}
