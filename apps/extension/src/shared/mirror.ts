import type { CopyLocale, PageRouteId, SiteId } from "@aegis/core";

/** Scene ids. Order is the on-disk order and must match `@aegis/core` `RULE_CATEGORIES`. */
export const SCENE_CATEGORIES = ["home", "section", "sidebar", "search", "nav"] as const;

export type SceneCategory = (typeof SCENE_CATEGORIES)[number];

export interface SyncMirror {
  purificationEnabled: boolean;
  enabledSites: SiteId[];
  /** Enabled scenes per site. Missing data means every scene is on. */
  siteCategories: Record<SiteId, readonly SceneCategory[]>;
  pauses: readonly { host: string; path: string; untilMs: number }[];
  /** Routes whose remote manifest status is `degraded`. Static CSS stops while listed. */
  degradedRoutes: readonly PageRouteId[];
  /** Resolved UI locale mirrored to content scripts via DOM attribute. */
  locale?: CopyLocale | undefined;
  /** Guarded negative/exclusion terms for active search-card filtering. */
  intentExcludes?: readonly string[] | undefined;
}

export const MIRROR_STORAGE_KEY = "aegis.mirror";

export const ALL_SITES: readonly SiteId[] = [
  "bilibili",
  "youtube",
  "zhihu",
  "x",
  "xiaohongshu",
  "douyin",
  "reddit",
  "instagram",
  "linkedin",
  "tiktok",
];

/** Keep known scenes, drop anything else. A non-array means every scene stays on. */
export function categoriesFrom(value: unknown): readonly SceneCategory[] {
  if (!Array.isArray(value)) return SCENE_CATEGORIES;
  return SCENE_CATEGORIES.filter((category) => value.includes(category));
}

/** Fill any site the stored record does not mention. An empty list stays empty. */
export function normalizeSiteCategories(value: unknown): Record<SiteId, readonly SceneCategory[]> {
  const source =
    value !== null && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const siteCategories = {} as Record<SiteId, readonly SceneCategory[]>;
  for (const site of ALL_SITES) siteCategories[site] = categoriesFrom(source[site]);
  return siteCategories;
}

export function defaultMirror(): SyncMirror {
  return {
    purificationEnabled: true,
    enabledSites: [...ALL_SITES],
    siteCategories: normalizeSiteCategories(undefined),
    pauses: [],
    degradedRoutes: [],
  };
}

export function readMirror(storage: Pick<Storage, "getItem">): SyncMirror {
  const fallback = defaultMirror();
  try {
    const parsed = JSON.parse(storage.getItem(MIRROR_STORAGE_KEY) ?? "") as SyncMirror;
    if (!parsed || !Array.isArray(parsed.enabledSites)) return fallback;
    return {
      purificationEnabled: parsed.purificationEnabled !== false,
      enabledSites: parsed.enabledSites,
      siteCategories: normalizeSiteCategories(parsed.siteCategories),
      pauses: Array.isArray(parsed.pauses) ? parsed.pauses : [],
      degradedRoutes: Array.isArray(parsed.degradedRoutes) ? parsed.degradedRoutes : [],
      locale: parsed.locale === "zh-CN" || parsed.locale === "en-US" ? parsed.locale : undefined,
      intentExcludes: Array.isArray(parsed.intentExcludes)
        ? parsed.intentExcludes.filter((t): t is string => typeof t === "string" && t.length > 0).slice(0, 24)
        : undefined,
    };
  } catch {
    return fallback;
  }
}

export function writeMirror(storage: Pick<Storage, "setItem">, mirror: SyncMirror): void {
  storage.setItem(MIRROR_STORAGE_KEY, JSON.stringify(mirror));
}
