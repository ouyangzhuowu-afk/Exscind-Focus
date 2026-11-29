import type { CopyLocale } from "@aegis/core";

export type SeoPlatformSlug =
  | "youtube"
  | "x"
  | "reddit"
  | "instagram"
  | "linkedin"
  | "tiktok"
  | "bilibili"
  | "zhihu"
  | "xiaohongshu"
  | "douyin";

export type EnSeoPlatform = "youtube" | "x" | "reddit" | "instagram" | "linkedin" | "tiktok";
export type ZhSeoPlatform = "bilibili" | "zhihu" | "xiaohongshu" | "douyin" | "youtube";

export type CompareSlug =
  | "hub"
  | "website-blockers"
  | "unhook"
  | "news-feed-eradicator"
  | "userscripts";

export type DocsKind = "docs" | "changelog";

export type MatchedRoute =
  | { readonly kind: "home"; readonly locale: CopyLocale }
  | { readonly kind: "platform"; readonly locale: CopyLocale; readonly platform: SeoPlatformSlug }
  | { readonly kind: "compare"; readonly locale: CopyLocale; readonly slug: CompareSlug }
  | { readonly kind: "docs"; readonly locale: CopyLocale; readonly docsKind: DocsKind }
  | { readonly kind: "legal"; readonly locale: CopyLocale; readonly legalKind: "privacy" | "terms" }
  | { readonly kind: "uninstall"; readonly locale: CopyLocale };

function normalizeCanonicalPath(rawPath: string): string {
  const withoutQuery = rawPath.split(/[?#]/, 1)[0] ?? "/";
  const trimmed = withoutQuery.replace(/\/+$/, "");
  if (trimmed.length === 0) return "/";
  return `${trimmed.startsWith("/") ? trimmed : `/${trimmed}`}/`;
}

const EN_PLATFORMS = new Set<string>(["youtube", "x", "reddit", "instagram", "linkedin", "tiktok"]);
const ZH_PLATFORMS = new Set<string>(["bilibili", "zhihu", "xiaohongshu", "douyin", "youtube"]);

const COMPARE_MAP: Record<string, { locale: CopyLocale; slug: CompareSlug }> = {
  "/compare/": { locale: "zh-CN", slug: "hub" },
  "/en/compare/": { locale: "en-US", slug: "hub" },
  "/compare/website-blockers/": { locale: "zh-CN", slug: "website-blockers" },
  "/en/compare/website-blockers/": { locale: "en-US", slug: "website-blockers" },
  "/en/compare/unhook/": { locale: "en-US", slug: "unhook" },
  "/en/compare/news-feed-eradicator/": { locale: "en-US", slug: "news-feed-eradicator" },
  "/compare/userscripts/": { locale: "zh-CN", slug: "userscripts" },
};

export function matchRoute(rawPathname: string): MatchedRoute | null {
  const c = normalizeCanonicalPath(rawPathname);
  if (c === "/") return { kind: "home", locale: "zh-CN" };
  if (c === "/en/") return { kind: "home", locale: "en-US" };
  if (c === "/privacy/") return { kind: "legal", locale: "zh-CN", legalKind: "privacy" };
  if (c === "/terms/") return { kind: "legal", locale: "zh-CN", legalKind: "terms" };
  if (c === "/en/privacy/") return { kind: "legal", locale: "en-US", legalKind: "privacy" };
  if (c === "/en/terms/") return { kind: "legal", locale: "en-US", legalKind: "terms" };
  if (c === "/uninstall/") return { kind: "uninstall", locale: "zh-CN" };
  if (c === "/en/uninstall/") return { kind: "uninstall", locale: "en-US" };
  if (c === "/docs/") return { kind: "docs", locale: "zh-CN", docsKind: "docs" };
  if (c === "/en/docs/") return { kind: "docs", locale: "en-US", docsKind: "docs" };
  if (c === "/changelog/") return { kind: "docs", locale: "zh-CN", docsKind: "changelog" };
  if (c === "/en/changelog/") return { kind: "docs", locale: "en-US", docsKind: "changelog" };

  const cmp = COMPARE_MAP[c];
  if (cmp) return { kind: "compare", locale: cmp.locale, slug: cmp.slug };

  if (c.startsWith("/en/")) {
    const slug = c.slice(4, -1);
    if (EN_PLATFORMS.has(slug)) return { kind: "platform", locale: "en-US", platform: slug as EnSeoPlatform };
    return null;
  }

  const zhSlug = c.slice(1, -1);
  if (ZH_PLATFORMS.has(zhSlug)) return { kind: "platform", locale: "zh-CN", platform: zhSlug as ZhSeoPlatform };
  return null;
}

const BILINGUAL_PAIRS: Record<string, [string, string]> = {
  "/": ["/", "/en/"],
  "/en/": ["/", "/en/"],
  "/youtube/": ["/youtube/", "/en/youtube/"],
  "/en/youtube/": ["/youtube/", "/en/youtube/"],
  "/compare/": ["/compare/", "/en/compare/"],
  "/en/compare/": ["/compare/", "/en/compare/"],
  "/compare/website-blockers/": ["/compare/website-blockers/", "/en/compare/website-blockers/"],
  "/en/compare/website-blockers/": ["/compare/website-blockers/", "/en/compare/website-blockers/"],
  "/docs/": ["/docs/", "/en/docs/"],
  "/en/docs/": ["/docs/", "/en/docs/"],
  "/changelog/": ["/changelog/", "/en/changelog/"],
  "/en/changelog/": ["/changelog/", "/en/changelog/"],
  "/privacy/": ["/privacy/", "/en/privacy/"],
  "/en/privacy/": ["/privacy/", "/en/privacy/"],
  "/terms/": ["/terms/", "/en/terms/"],
  "/en/terms/": ["/terms/", "/en/terms/"],
  "/uninstall/": ["/uninstall/", "/en/uninstall/"],
  "/en/uninstall/": ["/uninstall/", "/en/uninstall/"],
};

export function resolveLocaleRoute(currentPathname: string, targetLocale: CopyLocale): string {
  const c = normalizeCanonicalPath(currentPathname);
  if (c === "/redeem/" || c === "/en/redeem/") return currentPathname;
  const pair = BILINGUAL_PAIRS[c];
  if (pair) return targetLocale === "en-US" ? pair[1] : pair[0];
  return targetLocale === "en-US" ? "/en/" : "/";
}
