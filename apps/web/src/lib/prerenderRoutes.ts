import type { CopyLocale } from "@aegis/core";

export interface PrerenderRouteEntry {
  readonly out: string;
  readonly pathname: `/${string}/` | "/";
  readonly locale: CopyLocale;
  readonly priority: "1.0" | "0.9" | "0.8" | "0.7" | "0.5";
  readonly altZhPath: string | null;
  readonly altEnPath: string | null;
  readonly noindex?: boolean;
}

export const PRERENDER_ROUTES: readonly PrerenderRouteEntry[] = [
  { out: "index.html", pathname: "/", locale: "zh-CN", priority: "1.0", altZhPath: "/", altEnPath: "/en/" },
  { out: "en/index.html", pathname: "/en/", locale: "en-US", priority: "1.0", altZhPath: "/", altEnPath: "/en/" },

  { out: "en/youtube/index.html", pathname: "/en/youtube/", locale: "en-US", priority: "0.9", altZhPath: "/youtube/", altEnPath: "/en/youtube/" },
  { out: "en/x/index.html", pathname: "/en/x/", locale: "en-US", priority: "0.9", altZhPath: null, altEnPath: "/en/x/" },
  { out: "en/reddit/index.html", pathname: "/en/reddit/", locale: "en-US", priority: "0.9", altZhPath: null, altEnPath: "/en/reddit/" },
  { out: "en/instagram/index.html", pathname: "/en/instagram/", locale: "en-US", priority: "0.9", altZhPath: null, altEnPath: "/en/instagram/" },
  { out: "en/linkedin/index.html", pathname: "/en/linkedin/", locale: "en-US", priority: "0.9", altZhPath: null, altEnPath: "/en/linkedin/" },
  { out: "en/tiktok/index.html", pathname: "/en/tiktok/", locale: "en-US", priority: "0.9", altZhPath: null, altEnPath: "/en/tiktok/" },

  { out: "bilibili/index.html", pathname: "/bilibili/", locale: "zh-CN", priority: "0.9", altZhPath: "/bilibili/", altEnPath: null },
  { out: "zhihu/index.html", pathname: "/zhihu/", locale: "zh-CN", priority: "0.9", altZhPath: "/zhihu/", altEnPath: null },
  { out: "xiaohongshu/index.html", pathname: "/xiaohongshu/", locale: "zh-CN", priority: "0.9", altZhPath: "/xiaohongshu/", altEnPath: null },
  { out: "douyin/index.html", pathname: "/douyin/", locale: "zh-CN", priority: "0.9", altZhPath: "/douyin/", altEnPath: null },
  { out: "youtube/index.html", pathname: "/youtube/", locale: "zh-CN", priority: "0.9", altZhPath: "/youtube/", altEnPath: "/en/youtube/" },

  { out: "compare/index.html", pathname: "/compare/", locale: "zh-CN", priority: "0.8", altZhPath: "/compare/", altEnPath: "/en/compare/" },
  { out: "en/compare/index.html", pathname: "/en/compare/", locale: "en-US", priority: "0.8", altZhPath: "/compare/", altEnPath: "/en/compare/" },
  { out: "compare/website-blockers/index.html", pathname: "/compare/website-blockers/", locale: "zh-CN", priority: "0.8", altZhPath: "/compare/website-blockers/", altEnPath: "/en/compare/website-blockers/" },
  { out: "en/compare/website-blockers/index.html", pathname: "/en/compare/website-blockers/", locale: "en-US", priority: "0.8", altZhPath: "/compare/website-blockers/", altEnPath: "/en/compare/website-blockers/" },
  { out: "en/compare/unhook/index.html", pathname: "/en/compare/unhook/", locale: "en-US", priority: "0.8", altZhPath: null, altEnPath: "/en/compare/unhook/" },
  { out: "en/compare/news-feed-eradicator/index.html", pathname: "/en/compare/news-feed-eradicator/", locale: "en-US", priority: "0.8", altZhPath: null, altEnPath: "/en/compare/news-feed-eradicator/" },
  { out: "compare/userscripts/index.html", pathname: "/compare/userscripts/", locale: "zh-CN", priority: "0.8", altZhPath: "/compare/userscripts/", altEnPath: null },

  { out: "docs/index.html", pathname: "/docs/", locale: "zh-CN", priority: "0.8", altZhPath: "/docs/", altEnPath: "/en/docs/" },
  { out: "en/docs/index.html", pathname: "/en/docs/", locale: "en-US", priority: "0.8", altZhPath: "/docs/", altEnPath: "/en/docs/" },
  { out: "changelog/index.html", pathname: "/changelog/", locale: "zh-CN", priority: "0.7", altZhPath: "/changelog/", altEnPath: "/en/changelog/" },
  { out: "en/changelog/index.html", pathname: "/en/changelog/", locale: "en-US", priority: "0.7", altZhPath: "/changelog/", altEnPath: "/en/changelog/" },

  { out: "privacy/index.html", pathname: "/privacy/", locale: "zh-CN", priority: "0.5", altZhPath: "/privacy/", altEnPath: "/en/privacy/" },
  { out: "terms/index.html", pathname: "/terms/", locale: "zh-CN", priority: "0.5", altZhPath: "/terms/", altEnPath: "/en/terms/" },
  { out: "en/privacy/index.html", pathname: "/en/privacy/", locale: "en-US", priority: "0.5", altZhPath: "/privacy/", altEnPath: "/en/privacy/" },
  { out: "en/terms/index.html", pathname: "/en/terms/", locale: "en-US", priority: "0.5", altZhPath: "/terms/", altEnPath: "/en/terms/" },
  { out: "uninstall/index.html", pathname: "/uninstall/", locale: "zh-CN", priority: "0.5", altZhPath: "/uninstall/", altEnPath: "/en/uninstall/", noindex: true },
  { out: "en/uninstall/index.html", pathname: "/en/uninstall/", locale: "en-US", priority: "0.5", altZhPath: "/uninstall/", altEnPath: "/en/uninstall/", noindex: true },
];

const ROUTE_BY_PATH = new Map<string, PrerenderRouteEntry>(
  PRERENDER_ROUTES.map((entry) => [entry.pathname, entry]),
);

export function findRouteEntry(rawPathname: string): PrerenderRouteEntry | undefined {
  const clean = rawPathname.split(/[?#]/, 1)[0]?.replace(/\/+$/, "") ?? "";
  const canonical = clean.length === 0 ? "/" : `${clean.startsWith("/") ? clean : `/${clean}`}/`;
  return ROUTE_BY_PATH.get(canonical);
}
