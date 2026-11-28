import { readFileSync } from "node:fs";
import { RULE_CATEGORIES, type SiteId } from "@aegis/core";
import { describe, expect, it } from "vitest";
import { ACCEPTANCE_ROUTES, BUNDLED_RULES_MANIFEST } from "./index";
import { packagePath } from "./packagePath";
import { assertSafeRoutePattern } from "./selectorSafety";

const SITE_FILES = [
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
] as const;

const ROUTE_SAMPLES: Record<string, readonly string[]> = {
  "bilibili.home": ["/"],
  "bilibili.video": ["/video/BV1xx411c7mD", "/video/BV1xx411c7mD/p2", "/list/ml123"],
  "bilibili.dynamic": ["/", "/opus"],
  "bilibili.search": ["/search", "/search/all"],
  "youtube.home": ["/"],
  "youtube.watch": ["/watch"],
  "youtube.shorts": ["/shorts/dQw4w9WgXcQ"],
  "youtube.shorts.nav": ["/", "/watch", "/results", "/shorts/dQw4w9WgXcQ"],
  "youtube.search": ["/results"],
  "zhihu.home": ["/", "/hot", "/hot/daily"],
  "zhihu.question": ["/question/19550225", "/question/19550225/answer/9", "/p/12345"],
  "zhihu.search": ["/search"],
  "x.home": ["/home", "/home/following"],
  "x.status": ["/alice/status/20", "/alice/status/20/photo/1"],
  "x.explore": ["/explore", "/explore/tabs/trending", "/search", "/search/top"],
  "xiaohongshu.explore": ["/", "/explore"],
  "xiaohongshu.note": ["/explore/64f0aabbccdd"],
  "xiaohongshu.search": ["/search_result", "/search_result/notes"],
  "bilibili.section": ["/popular", "/v/tech", "/bangumi", "/123"],
  "bilibili.site.search": ["/", "/video/BV1"],
  "bilibili.site.nav": ["/", "/popular"],
  "youtube.section": ["/shorts", "/feed/explore", "/feed/subscriptions", "/gaming", "/channel/UCxxxx", "/playlist"],
  "youtube.site": ["/", "/watch"],
  "zhihu.section": ["/explore", "/topic/1", "/follow", "/people/me", "/question/waiting"],
  "zhihu.site.nav": ["/", "/follow"],
  "zhihu.site.sidebar": ["/", "/question/1"],
  "zhihu.site.search": ["/", "/search"],
  "x.section": ["/alice", "/i/bookmarks", "/notifications", "/settings"],
  "x.site.sidebar": ["/", "/home", "/alice"],
  "x.site.nav": ["/", "/explore"],
  "x.site.search": ["/", "/home"],
  "xiaohongshu.section": [
    "/discovery/foo",
    "/board/1",
    "/user/profile/abc",
    "/notification",
    "/red_video",
    "/livelist",
  ],
  "xiaohongshu.site.nav": ["/", "/explore"],
  "xiaohongshu.site.search": ["/", "/explore/64f0aabbccdd"],
  "douyin.home": ["/", "/jingxuan", "/recommend", "/discover", "/hot", "/ai", "/playlet", "/series", "/minigame"],
  "douyin.video": ["/video/7300001", "/note/7300002"],
  "douyin.search": ["/search/aegis"],
  "douyin.section": ["/channel/300201", "/vs", "/follow", "/friend", "/user/abc", "/", "/123456"],
  "douyin.site.nav": ["/", "/video/7300001"],
  "douyin.site.search": ["/", "/search/aegis"],
  "reddit.home": ["/", "/r/popular", "/r/all"],
  "reddit.post": ["/r/rust/comments/abc123/async_runtime/", "/comments/abc123"],
  "reddit.search": ["/search", "/search/?q=focus"],
  "reddit.section": ["/r/rust", "/user/alice"],
  "reddit.site.nav": ["/", "/r/rust"],
  "reddit.site.sidebar": ["/", "/r/rust"],
  "instagram.home": ["/"],
  "instagram.reels": ["/reels", "/reels/xyz", "/reel/abc"],
  "instagram.explore": ["/explore", "/explore/tags/focus"],
  "instagram.section": ["/direct/inbox", "/alice"],
  "instagram.site.nav": ["/", "/direct/inbox"],
  "instagram.site.sidebar": ["/", "/alice"],
  "instagram.site.search": ["/", "/explore"],
  "linkedin.home": ["/", "/feed"],
  "linkedin.jobs": ["/jobs", "/jobs/view/123"],
  "linkedin.search": ["/search", "/search/results/all"],
  "linkedin.section": ["/feed/update/urn:li:activity:123", "/in/alice", "/messaging"],
  "linkedin.site.nav": ["/", "/jobs"],
  "linkedin.site.sidebar": ["/", "/in/alice"],
  "tiktok.home": ["/", "/foryou", "/explore", "/live"],
  "tiktok.video": ["/@alice/video/7300001", "/@alice/photo/7300002"],
  "tiktok.search": ["/search", "/search/video"],
  "tiktok.section": ["/following", "/friends", "/@alice/live", "/@alice", "/tiktokstudio"],
  "tiktok.site.nav": ["/", "/@alice/video/7300001"],
  "tiktok.site.search": ["/", "/search"],
};

const REQUIRED_SELECTORS: Record<SiteId, readonly string[]> = {
  bilibili: [
    ".feed2",
    ".bili-feed4",
    ".floor-single-card",
    ".channel-layout",
    ".popular-video-container",
    ".rank-list",
    ".header-channel",
    ".trending",
    ".recommend-list-v1",
    ".next-play",
    ".bpx-player-ending-related",
    ".ad-report",
    ".video-card-ad-small",
  ],
  youtube: [
    "ytd-rich-grid-renderer",
    "ytd-reel-shelf-renderer",
    "ytm-shorts-lockup-view-model",
    "ytd-merch-shelf-renderer",
    "ytd-companion-slot-renderer",
    "#related",
    ".ytp-ce-element",
    "ytd-guide-section-renderer",
    "ytd-browse[page-subtype='subscriptions']",
    "ytd-browse[page-subtype='history']",
  ],
  zhihu: [
    ".Topstory-recommend",
    ".Topstory-hot",
    ".ExploreHomePage-contentSection",
    ".ExploreSpecialCard",
    ".ExploreRoundtableCard",
    ".GlobalSideBar",
    ".Pc-card",
    ".Pc-word",
    ".Question-sideColumn",
    ".Modal-wrapper:has(.signFlowModal)",
    ".Topstory-follow",
  ],
  x: [
    "[data-testid='sidebarColumn']",
    "[data-testid='AppTabBar_Explore_Link']",
    "a[href='/i/grok']",
    "a[href='/i/premium_sign_up']",
    "[data-testid='placementTracking']",
    "[data-testid='SearchBox_Search_Input']",
  ],
  xiaohongshu: [
    "#exploreFeeds",
    ".feeds-container",
    ".feeds-page .channel-scroll-container",
    ".side-bar .channel-list",
    ".search-dropdown",
    ".hot-list",
    ".trending-wrapper",
    ".note-scroller .related-note",
    ".bottom-channel",
    ".side-nav",
    ".user-page",
    "#redFeeds",
    ".xhs-live-list-container",
  ],
  douyin: [
    "#slidelist",
    "[data-e2e='feed-active-video']",
    "[data-e2e='related-video-list']",
    "[data-e2e='video-switch-next-area']",
    "[data-e2e='live-switch-next']",
    "input[data-e2e='searchbar-input']",
  ],
  reddit: [
    "shreddit-feed",
    "pdp-right-rail",
    "reddit-search-large",
    "shreddit-ad-post",
    "left-nav-communities-controller",
  ],
  instagram: [
    "main[role='main'] section article",
    "section[aria-label='Reels']",
    "nav a[href='/explore/']",
    "nav a[href='/reels/']",
    "input[aria-label='Search input']",
  ],
  linkedin: [
    "main.scaffold-layout__main div.feed-shared-update-v2",
    "section[aria-label='LinkedIn News']",
    "a.premium-upsell-link",
    "input.search-global-typeahead__input",
  ],
  tiktok: [
    "div[data-e2e='recommend-list-item-container']",
    "div[data-e2e='recommend-video-list']",
    "a[data-e2e='nav-foryou']",
    "input[data-e2e='search-user-input']",
  ],
};

describe("bundled declarative rules", () => {
  it("ships schema v1 for the ten preset sites", () => {
    expect(BUNDLED_RULES_MANIFEST.schemaVersion).toBe(1);
    expect(BUNDLED_RULES_MANIFEST.version).toBe("1.0.0");
    expect(BUNDLED_RULES_MANIFEST.sites.map((site) => site.siteId)).toEqual([
      ...SITE_FILES,
    ]);
  });

  it("covers every one of the 32 acceptance routes with hides and preserves", () => {
    expect(ACCEPTANCE_ROUTES).toHaveLength(32);
    const pages = new Set(
      BUNDLED_RULES_MANIFEST.sites.flatMap((site) =>
        site.rules.map((rule) => rule.page),
      ),
    );
    for (const route of ACCEPTANCE_ROUTES) {
      expect(pages.has(route), route).toBe(true);
    }
    for (const siteId of SITE_FILES) {
      expect(pages.has(`${siteId}.section`), siteId).toBe(true);
    }

    for (const route of ACCEPTANCE_ROUTES) {
      const rules = BUNDLED_RULES_MANIFEST.sites
        .flatMap((site) => site.rules)
        .filter((rule) => rule.page === route);
      expect(rules.length, route).toBeGreaterThan(0);
      for (const rule of rules) {
        expect(rule.hides.length, rule.id).toBeGreaterThan(0);
        expect(rule.preserves.length, rule.id).toBeGreaterThan(0);
        expect(rule.version).toBe("1.0.0");
        expect(rule.status).toBe("active");
        expect(rule.id.length).toBeGreaterThan(0);
      }
    }
  });

  it("keeps route patterns, selectors, and raw JSON free of executable CSS", () => {
    const banned = /@import|url\s*\(|javascript:|<script|expression\s*\(/i;
    for (const site of SITE_FILES) {
      const raw = readFileSync(packagePath(`sites/${site}.json`), "utf8");
      expect(raw).not.toMatch(banned);
      const parsed: unknown = JSON.parse(raw);
      expect(parsed).toMatchObject({ siteId: site });
    }

    for (const site of BUNDLED_RULES_MANIFEST.sites) {
      expect(site.hostPatterns.length).toBeGreaterThan(0);
      for (const rule of site.rules) {
        expect(rule.selector).toBe(rule.hides.join(", "));
        expect(rule.selector.trim().length).toBeGreaterThan(0);
        for (const selector of [...rule.hides, ...rule.preserves]) {
          expect(selector.trim()).toBe(selector);
          expect(selector).not.toMatch(banned);
          expect(selector.length).toBeGreaterThan(0);
        }
        const pattern = assertSafeRoutePattern(rule.routePattern);
        const samples = ROUTE_SAMPLES[rule.id];
        expect(samples, rule.id).toBeDefined();
        for (const sample of samples ?? []) {
          expect(pattern.test(sample), `${rule.id} ${sample}`).toBe(true);
        }
      }
    }
  });

  it("gives every site a whole-site chassis, a section rule, and all five categories", () => {
    const rules = BUNDLED_RULES_MANIFEST.sites.flatMap((site) => site.rules);
    const nav = rules.find((rule) => rule.id === "youtube.shorts.nav");
    expect(nav?.scope).toBe("site");
    expect(nav?.category).toBe("nav");
    expect(nav?.page).toBe("youtube.shorts");

    for (const site of BUNDLED_RULES_MANIFEST.sites) {
      expect(site.rules.some((rule) => rule.scope === "site"), site.siteId).toBe(true);
      expect(
        site.rules.some((rule) => rule.page === `${site.siteId}.section` && rule.category === "section"),
        site.siteId,
      ).toBe(true);
      const categories = new Set(site.rules.map((rule) => rule.category));
      expect([...categories].sort(), site.siteId).toEqual([...RULE_CATEGORIES].sort());
    }
  });

  it("keeps the calibrated DOM selectors from the open-source rule sets", () => {
    for (const site of SITE_FILES) {
      const raw = readFileSync(packagePath(`sites/${site}.json`), "utf8");
      for (const selector of REQUIRED_SELECTORS[site]) {
        expect(raw, `${site} ${selector}`).toContain(selector);
      }
    }
  });
});
