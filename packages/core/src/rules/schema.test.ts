import { describe, expect, it } from "vitest";
import type { DeclarativeRule } from "../contracts";
import {
  CSS_FORBIDDEN_SNIPPETS,
  UnsafeRuleError,
  compileRulesToCss,
  parseRulesManifest,
} from "./schema";

function rule(overrides: Partial<DeclarativeRule> = {}): DeclarativeRule {
  return {
    id: "feed",
    selector: "ytd-rich-item-renderer",
    routePattern: "^/watch",
    version: "1.0.0",
    status: "active",
    scope: "similar_path",
    category: "home",
    hides: ["related"],
    preserves: ["player"],
    page: "youtube.watch",
    ...overrides,
  };
}

describe("declarative rule schema", () => {
  it("parses a v1 manifest and compiles only active selectors", () => {
    const manifest = parseRulesManifest({
      schemaVersion: 1,
      version: "2026.11.19",
      sites: [
        {
          siteId: "youtube",
          hostPatterns: ["youtube.com"],
          rules: [
            rule(),
            rule({
              id: "retired",
              selector: ".old-feed",
              status: "degraded",
            }),
          ],
        },
      ],
    });
    expect(manifest.schemaVersion).toBe(1);
    expect(manifest.sites[0]?.rules[1]?.page).toBe("youtube.watch");
    expect(compileRulesToCss(manifest.sites[0]?.rules ?? [])).toBe(
      "ytd-rich-item-renderer{display:none!important}",
    );
    expect(
      compileRulesToCss([
        rule({ selector: "div.sidebar > a:not(.keep)" }),
      ]),
    ).toBe("div.sidebar > a:not(.keep){display:none!important}");

    const douyin = parseRulesManifest({
      schemaVersion: 1,
      version: "1.0.0",
      sites: [
        {
          siteId: "douyin",
          hostPatterns: ["douyin.com", "www.douyin.com", "live.douyin.com"],
          rules: [
            rule({
              id: "douyin.home",
              selector: "#slidelist",
              routePattern: "^/$",
              page: "douyin.home",
            }),
          ],
        },
      ],
    });
    expect(douyin.sites[0]?.siteId).toBe("douyin");
    expect(douyin.sites[0]?.rules[0]?.page).toBe("douyin.home");
  });

  it("rejects executable or breakout selectors", () => {
    for (const snippet of CSS_FORBIDDEN_SNIPPETS) {
      expect(() => compileRulesToCss([rule({ selector: `div${snippet}` })])).toThrow(
        UnsafeRuleError,
      );
    }
    expect(() =>
      compileRulesToCss([rule({ selector: "div/*hide*/url /*x*/ (" })]),
    ).toThrow(UnsafeRuleError);
    expect(() => compileRulesToCss([rule({ selector: "a[href^='javascript:alert(1)']" })])).toThrow(
      UnsafeRuleError,
    );
    expect(() => parseRulesManifest({
      schemaVersion: 1,
      version: "1",
      sites: [
        {
          siteId: "x",
          hostPatterns: ["x.com"],
          rules: [rule({ selector: "@import 'https://evil'", routePattern: "^/home" })],
        },
      ],
    })).toThrow();
  });

  it("rejects an unknown schema version and a broken route pattern", () => {
    expect(() =>
      parseRulesManifest({ schemaVersion: 2, version: "1", sites: [] }),
    ).toThrow();
    expect(() =>
      parseRulesManifest({
        schemaVersion: 1,
        version: "1",
        sites: [
          {
            siteId: "bilibili",
            hostPatterns: ["bilibili.com"],
            rules: [rule({ routePattern: "(" })],
          },
        ],
      }),
    ).toThrow();
  });
});
