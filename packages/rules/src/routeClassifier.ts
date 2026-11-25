import type { PageRouteId, SiteId } from "@aegis/core";
import { BUNDLED_RULES_MANIFEST } from "./loadRules";

export interface RouteClassification {
  site: SiteId;
  route: PageRouteId;
  redirectUrl?: string;
}

const SHORTS_ID = /^[A-Za-z0-9_-]{11}$/;

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.replace(/\/+$/, "");
  }
  return pathname;
}

function hostMatches(hostname: string, pattern: string): boolean {
  return hostname === pattern || hostname.endsWith(`.${pattern}`);
}

function matchSite(hostname: string): SiteId | null {
  const hits = BUNDLED_RULES_MANIFEST.sites.filter((site) =>
    site.hostPatterns.some((pattern) => hostMatches(hostname, pattern)),
  );
  const site = hits[0];
  if (site === undefined) {
    return null;
  }
  if (hits.length > 1) {
    throw new Error(`Host ${hostname} matched multiple sites`);
  }
  return site.siteId;
}

function classify(
  site: SiteId,
  route: PageRouteId,
  redirectUrl?: string,
): RouteClassification {
  if (redirectUrl !== undefined) {
    return { site, route, redirectUrl };
  }
  return { site, route };
}

function isBilibiliHomeHost(hostname: string): boolean {
  return (
    hostname === "bilibili.com" ||
    hostname === "www.bilibili.com" ||
    hostname === "m.bilibili.com"
  );
}

function hasBody(pathname: string, prefix: string): boolean {
  return pathname.startsWith(prefix) && pathname.length > prefix.length;
}

function classifyBilibili(hostname: string, pathname: string): RouteClassification {
  if (hostname === "t.bilibili.com") {
    return classify("bilibili", "bilibili.dynamic");
  }
  if (
    hostname === "search.bilibili.com" ||
    pathname === "/search" ||
    pathname.startsWith("/search/")
  ) {
    return classify("bilibili", "bilibili.search");
  }
  if (hasBody(pathname, "/video/") || hasBody(pathname, "/list/")) {
    return classify("bilibili", "bilibili.video");
  }
  if (pathname === "/" && isBilibiliHomeHost(hostname)) {
    return classify("bilibili", "bilibili.home");
  }
  return classify("bilibili", "bilibili.section");
}

function shortsRedirect(pathname: string): RouteClassification | null {
  if (!pathname.startsWith("/shorts/")) {
    return null;
  }
  const raw = pathname.slice("/shorts/".length);
  if (raw.length === 0 || raw.includes("/")) {
    return null;
  }
  let id: string;
  try {
    id = decodeURIComponent(raw);
  } catch {
    return null;
  }
  if (!SHORTS_ID.test(id)) {
    return null;
  }
  return classify(
    "youtube",
    "youtube.shorts",
    `https://www.youtube.com/watch?v=${id}`,
  );
}

function classifyYoutube(pathname: string): RouteClassification {
  if (pathname === "/") {
    return classify("youtube", "youtube.home");
  }
  if (pathname === "/watch") {
    return classify("youtube", "youtube.watch");
  }
  if (pathname === "/results") {
    return classify("youtube", "youtube.search");
  }
  return shortsRedirect(pathname) ?? classify("youtube", "youtube.section");
}

function classifyZhihu(hostname: string, pathname: string): RouteClassification {
  if (hostname === "zhuanlan.zhihu.com") {
    return classify("zhihu", "zhihu.question");
  }
  if (pathname === "/question/waiting" || pathname.startsWith("/question/waiting/")) {
    return classify("zhihu", "zhihu.section");
  }
  if (pathname.startsWith("/question/")) {
    const id = pathname.slice("/question/".length).split("/")[0];
    if (id !== undefined && /^[0-9]+$/.test(id)) {
      return classify("zhihu", "zhihu.question");
    }
  }
  if (pathname === "/search" || pathname.startsWith("/search/")) {
    return classify("zhihu", "zhihu.search");
  }
  if (pathname === "/" || pathname === "/hot" || pathname.startsWith("/hot/")) {
    return classify("zhihu", "zhihu.home");
  }
  return classify("zhihu", "zhihu.section");
}

function classifyX(pathname: string): RouteClassification {
  if (/^\/[^/]+\/status\/[^/]+(?:\/.*)?$/.test(pathname)) {
    return classify("x", "x.status");
  }
  if (pathname === "/home" || pathname.startsWith("/home/")) {
    return classify("x", "x.home");
  }
  if (
    pathname === "/explore" ||
    pathname.startsWith("/explore/") ||
    pathname === "/search" ||
    pathname.startsWith("/search/")
  ) {
    return classify("x", "x.explore");
  }
  return classify("x", "x.section");
}

function classifyXiaohongshu(pathname: string): RouteClassification {
  if (pathname === "/search_result" || pathname.startsWith("/search_result/")) {
    return classify("xiaohongshu", "xiaohongshu.search");
  }
  if (pathname === "/" || pathname === "/explore") {
    return classify("xiaohongshu", "xiaohongshu.explore");
  }
  if (pathname.startsWith("/explore/")) {
    const id = pathname.slice("/explore/".length).split("/")[0];
    if (id !== undefined && /^[A-Za-z0-9_-]+$/.test(id)) {
      return classify("xiaohongshu", "xiaohongshu.note");
    }
  }
  return classify("xiaohongshu", "xiaohongshu.section");
}

function classifySite(
  site: SiteId,
  hostname: string,
  pathname: string,
): RouteClassification {
  switch (site) {
    case "bilibili":
      return classifyBilibili(hostname, pathname);
    case "youtube":
      return classifyYoutube(pathname);
    case "zhihu":
      return classifyZhihu(hostname, pathname);
    case "x":
      return classifyX(pathname);
    case "xiaohongshu":
      return classifyXiaohongshu(pathname);
    default: {
      const exhaustive: never = site;
      return exhaustive;
    }
  }
}

/**
 * Pure URL classifier. No DOM access.
 * A five-site host always returns a route. Other hosts stay null.
 * YouTube `/shorts/{id}` returns a clean watch redirect.
 */
export function classifyUrl(urlString: string): RouteClassification | null {
  let url: URL;
  try {
    url = new URL(urlString);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return null;
  }
  const hostname = url.hostname.toLowerCase();
  const site = matchSite(hostname);
  if (site === null) {
    return null;
  }
  return classifySite(site, hostname, normalizePath(url.pathname));
}
