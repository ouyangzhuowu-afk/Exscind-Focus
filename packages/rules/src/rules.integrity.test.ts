import { readFileSync } from "node:fs";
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
] as const;

const ROUTE_SAMPLES: Record<string, readonly string[]> = {
  "bilibili.home": ["/"],
  "bilibili.video": ["/video/BV1xx411c7mD"],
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
  "xiaohongshu.explore": ["/explore"],
  "xiaohongshu.note": ["/explore/64f0aabbccdd"],
  "xiaohongshu.search": ["/search_result", "/search_result/notes"],
};

describe("bundled declarative rules", () => {
  it("ships schema v1 for the five preset sites", () => {
    expect(BUNDLED_RULES_MANIFEST.schemaVersion).toBe(1);
    expect(BUNDLED_RULES_MANIFEST.version).toBe("1.0.0");
    expect(BUNDLED_RULES_MANIFEST.sites.map((site) => site.siteId)).toEqual([
      ...SITE_FILES,
    ]);
  });

  it("covers every one of the 17 acceptance routes with hides and preserves", () => {
    expect(ACCEPTANCE_ROUTES).toHaveLength(17);
    const pages = new Set(
      BUNDLED_RULES_MANIFEST.sites.flatMap((site) =>
        site.rules.map((rule) => rule.page),
      ),
    );
    expect([...pages].sort()).toEqual([...ACCEPTANCE_ROUTES].sort());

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

  it("scopes the Shorts nav hide to the whole YouTube site and other rules to a route", () => {
    const rules = BUNDLED_RULES_MANIFEST.sites.flatMap((site) => site.rules);
    const nav = rules.find((rule) => rule.id === "youtube.shorts.nav");
    expect(nav?.scope).toBe("site");
    expect(nav?.page).toBe("youtube.shorts");
    for (const rule of rules) {
      if (rule.id === "youtube.shorts.nav") continue;
      expect(rule.scope).toBe("similar_path");
    }
  });
});
