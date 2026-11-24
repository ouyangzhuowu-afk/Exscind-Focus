import type { DeclarativeRule, PageRouteId, RulesManifest, SiteId, SiteRuleSet } from "@aegis/core";

export const YOUTUBE_HOME_RULE_ID = "youtube.home.recommendations";
export const YOUTUBE_HOME_RULE_V1 = "1";
export const YOUTUBE_HOME_RULE_V2 = "2";

function rule(input: {
  id: string;
  version: string;
  page: PageRouteId;
  selector: string;
  routePattern: string;
  hides: readonly string[];
  preserves: readonly string[];
}): DeclarativeRule {
  return {
    id: input.id,
    version: input.version,
    page: input.page,
    selector: input.selector,
    routePattern: input.routePattern,
    status: "active",
    scope: "similar_path",
    hides: input.hides,
    preserves: input.preserves,
  };
}

function site(
  siteId: SiteId,
  hostPatterns: readonly string[],
  rules: readonly DeclarativeRule[],
): SiteRuleSet {
  return { siteId, hostPatterns, rules };
}

/** Shipped declarative seed. KV may replace it; unsafe rules are stripped on read. */
export const seedManifest: RulesManifest = {
  schemaVersion: 1,
  version: "1.0.0",
  sites: [
    site("bilibili", ["bilibili.com", "t.bilibili.com"], [
      rule({
        id: "bilibili.home.feed",
        version: "1",
        page: "bilibili.home",
        selector: '[data-aegis-route="bilibili.home"] .feed-card',
        routePattern: "^/$",
        hides: ["recommend-feed"],
        preserves: ["search"],
      }),
    ]),
    site("youtube", ["youtube.com"], [
      rule({
        id: YOUTUBE_HOME_RULE_ID,
        version: YOUTUBE_HOME_RULE_V1,
        page: "youtube.home",
        selector: '[data-aegis-route="youtube.home"] ytd-rich-grid-renderer',
        routePattern: "^/$",
        hides: ["recommend-grid"],
        preserves: ["search"],
      }),
      rule({
        id: YOUTUBE_HOME_RULE_ID,
        version: YOUTUBE_HOME_RULE_V2,
        page: "youtube.home",
        selector: '[data-aegis-route="youtube.home"] ytd-rich-grid-renderer',
        routePattern: "^/$",
        hides: ["recommend-grid"],
        preserves: ["search"],
      }),
    ]),
    site("zhihu", ["zhihu.com", "zhuanlan.zhihu.com"], [
      rule({
        id: "zhihu.home.feed",
        version: "1",
        page: "zhihu.home",
        selector: '[data-aegis-route="zhihu.home"] .TopstoryItem',
        routePattern: "^/$",
        hides: ["recommend-feed"],
        preserves: ["search"],
      }),
    ]),
    site("x", ["x.com"], [
      rule({
        id: "x.home.for-you",
        version: "1",
        page: "x.home",
        selector: '[data-aegis-route="x.home"] [aria-label="Timeline: Your Home Timeline"]',
        routePattern: "^/home$",
        hides: ["for-you"],
        preserves: ["search"],
      }),
    ]),
    site("xiaohongshu", ["xiaohongshu.com"], [
      rule({
        id: "xiaohongshu.explore.feed",
        version: "1",
        page: "xiaohongshu.explore",
        selector: '[data-aegis-route="xiaohongshu.explore"] .feeds-container',
        routePattern: "^/explore$",
        hides: ["recommend-waterfall"],
        preserves: ["search"],
      }),
    ]),
  ],
};

/** Rule ids present in the current manifest (KV document or {@link seedManifest}). */
export function manifestRuleIds(manifest: RulesManifest): ReadonlySet<string> {
  const ids = new Set<string>();
  for (const entry of manifest.sites) {
    for (const item of entry.rules) ids.add(item.id);
  }
  return ids;
}

export function cloneManifest(manifest: RulesManifest): RulesManifest {
  return {
    schemaVersion: 1,
    version: manifest.version,
    sites: manifest.sites.map((entry) => ({
      siteId: entry.siteId,
      hostPatterns: [...entry.hostPatterns],
      rules: entry.rules.map((item) => ({
        id: item.id,
        selector: item.selector,
        routePattern: item.routePattern,
        version: item.version,
        status: item.status,
        scope: item.scope,
        hides: [...item.hides],
        preserves: [...item.preserves],
        ...(item.page !== undefined ? { page: item.page } : {}),
      })),
    })),
  };
}
