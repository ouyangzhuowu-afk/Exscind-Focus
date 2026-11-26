import type { PageRouteId, SiteId } from "@aegis/core";
import { BUNDLED_RULES_MANIFEST } from "./loadRules";

export interface RouteClassification {
  site: SiteId;
  route: PageRouteId;
  redirectUrl?: string;
}

const SHORTS_ID = /^[A-Za-z0-9_-]{11}$/;

function normalizePath(pathname: string): string {
  return pathname.length > 1 && pathname.endsWith("/") ? pathname.replace(/\/+$/, "") : pathname;
}

/** Pathname with a trailing slash removed. Invalid URLs count as the site root. */
export function pagePath(urlString: string): string {
  try {
    return normalizePath(new URL(urlString).pathname);
  } catch {
    return "/";
  }
}

function hostMatches(hostname: string, pattern: string): boolean {
  return hostname === pattern || hostname.endsWith(`.${pattern}`);
}

function matchSite(hostname: string): SiteId | null {
  const hits = BUNDLED_RULES_MANIFEST.sites.filter((site) =>
    site.hostPatterns.some((pattern) => hostMatches(hostname, pattern)),
  );
  const site = hits[0];
  if (site === undefined) return null;
  if (hits.length > 1) throw new Error(`Host ${hostname} matched multiple sites`);
  return site.siteId;
}

function leaf(site: SiteId, name: string, redirectUrl?: string): RouteClassification {
  const route = `${site}.${name}` as PageRouteId;
  return redirectUrl !== undefined ? { site, route, redirectUrl } : { site, route };
}

/** Exact prefix yields "". A longer path yields its first segment. Anything else is undefined. */
function segment(pathname: string, prefix: string): string | undefined {
  if (pathname === prefix) return "";
  const mark = `${prefix}/`;
  if (!pathname.startsWith(mark)) return undefined;
  const rest = pathname.slice(mark.length);
  const cut = rest.indexOf("/");
  return cut === -1 ? rest : rest.slice(0, cut);
}

function classifyBilibili(hostname: string, pathname: string): RouteClassification {
  if (hostname === "t.bilibili.com") return leaf("bilibili", "dynamic");
  if (hostname === "search.bilibili.com" || segment(pathname, "/search") !== undefined) {
    return leaf("bilibili", "search");
  }
  if (segment(pathname, "/video") || segment(pathname, "/list")) return leaf("bilibili", "video");
  if (pathname === "/" && /^(?:www\.|m\.)?bilibili\.com$/.test(hostname)) return leaf("bilibili", "home");
  return leaf("bilibili", "section");
}

function shortsRedirect(pathname: string): RouteClassification | null {
  const id = segment(pathname, "/shorts");
  if (!id || id !== pathname.slice("/shorts/".length)) return null;
  let decoded: string;
  try {
    decoded = decodeURIComponent(id);
  } catch {
    return null;
  }
  if (!SHORTS_ID.test(decoded)) return null;
  return leaf("youtube", "shorts", `https://www.youtube.com/watch?v=${decoded}`);
}

function classifyYoutube(pathname: string): RouteClassification {
  if (pathname === "/") return leaf("youtube", "home");
  if (pathname === "/watch") return leaf("youtube", "watch");
  if (pathname === "/results") return leaf("youtube", "search");
  return shortsRedirect(pathname) ?? leaf("youtube", "section");
}

function classifyZhihu(hostname: string, pathname: string): RouteClassification {
  if (hostname === "zhuanlan.zhihu.com") return leaf("zhihu", "question");
  const question = segment(pathname, "/question");
  if (question === "waiting") return leaf("zhihu", "section");
  if (question !== undefined && /^[0-9]+$/.test(question)) return leaf("zhihu", "question");
  if (segment(pathname, "/search") !== undefined) return leaf("zhihu", "search");
  if (pathname === "/" || segment(pathname, "/hot") !== undefined) return leaf("zhihu", "home");
  return leaf("zhihu", "section");
}

function classifyX(pathname: string): RouteClassification {
  if (/^\/[^/]+\/status\/[^/]+(?:\/.*)?$/.test(pathname)) return leaf("x", "status");
  if (pathname === "/" || segment(pathname, "/home") !== undefined) return leaf("x", "home");
  if (segment(pathname, "/explore") !== undefined || segment(pathname, "/search") !== undefined) {
    return leaf("x", "explore");
  }
  return leaf("x", "section");
}

function classifyXiaohongshu(pathname: string): RouteClassification {
  if (segment(pathname, "/search_result") !== undefined) return leaf("xiaohongshu", "search");
  if (pathname === "/" || pathname === "/explore") return leaf("xiaohongshu", "explore");
  const note = segment(pathname, "/explore");
  if (note && /^[A-Za-z0-9_-]+$/.test(note)) return leaf("xiaohongshu", "note");
  return leaf("xiaohongshu", "section");
}

function classifySite(site: SiteId, hostname: string, pathname: string): RouteClassification {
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
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  const hostname = url.hostname.toLowerCase();
  const site = matchSite(hostname);
  if (site === null) return null;
  return classifySite(site, hostname, normalizePath(url.pathname));
}
