import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import type { RulesManifest } from "@aegis/core";
import { describe, expect, it } from "vitest";
import { generateAllSitesCss, generateSiteCss } from "./generateCss";
import { ALL_SITES_CSS, BUNDLED_RULES_MANIFEST, SITE_CSS, presetSiteOrder } from "./index";
import { packagePath } from "./packagePath";

/** Git autocrlf checks text out as CRLF on Windows. Generated CSS is LF. */
function readCommitted(relative: string): string {
  return readFileSync(packagePath(relative), "utf8").replace(/\r\n/g, "\n");
}

describe("generateCss", () => {
  it("gates every hide on data-aegis-active and the site", () => {
    for (const siteId of presetSiteOrder) {
      const css = SITE_CSS[siteId];
      const blocks = css
        .split("\n")
        .filter((line) => line.startsWith("html["));
      expect(blocks.length).toBeGreaterThan(0);
      for (const block of blocks) {
        expect(block.startsWith('html[data-aegis-active="1"]')).toBe(true);
        expect(block).toContain(`[data-aegis-site="${siteId}"]`);
        expect(block).not.toMatch(/@import|url\s*\(|javascript:/i);
      }
    }
  });

  it("adds the route attribute except for the site-wide Shorts nav hide", () => {
    const youtube = SITE_CSS.youtube;
    expect(youtube).toContain(
      'html[data-aegis-active="1"][data-aegis-site="youtube"][data-aegis-cat-nav="1"][data-aegis-route="youtube.shorts"] ytd-shorts #navigation-button-down',
    );
    expect(youtube).toContain(
      'html[data-aegis-active="1"][data-aegis-site="youtube"][data-aegis-cat-nav="1"] ytd-guide-entry-renderer a[href=\'/shorts\']',
    );
    const navLine = youtube
      .split("\n")
      .find((line) => line.includes("a[href='/shorts']"));
    expect(navLine).toBeDefined();
    expect(navLine).not.toContain("data-aegis-route");

    for (const site of BUNDLED_RULES_MANIFEST.sites) {
      for (const rule of site.rules) {
        const css = SITE_CSS[site.siteId];
        expect(css, rule.id).toContain(`[data-aegis-cat-${rule.category}="1"]`);
        if (rule.scope === "site") continue;
        expect(css, rule.id).toContain(`[data-aegis-route="${rule.page}"]`);
      }
    }
  });

  it("fades search placeholders instead of removing the input", () => {
    expect(SITE_CSS.bilibili).toContain(".nav-search-input::placeholder");
    expect(SITE_CSS.bilibili).toContain("opacity: 0 !important;");
    expect(SITE_CSS.zhihu).toContain(".SearchBar-input::placeholder");
    expect(SITE_CSS.xiaohongshu).toContain("input.search-input::placeholder");
    expect(SITE_CSS.douyin).toContain("input[data-e2e='searchbar-input']::placeholder");
    expect(SITE_CSS.instagram).toContain("input[aria-label='Search input']::placeholder");
    expect(SITE_CSS.tiktok).toContain("input[data-e2e='search-user-input']::placeholder");
    for (const siteId of presetSiteOrder) {
      expect(SITE_CSS[siteId]).not.toMatch(/@import|url\s*\(/i);
    }
  });

  it("refreshes committed stylesheets when UPDATE_AEGIS_CSS=1", () => {
    if (process.env.UPDATE_AEGIS_CSS !== "1") {
      expect(process.env.UPDATE_AEGIS_CSS).toBeUndefined();
      return;
    }
    const cssDir = packagePath("css");
    mkdirSync(cssDir, { recursive: true });
    for (const siteId of presetSiteOrder) {
      writeFileSync(packagePath(`css/${siteId}.css`), SITE_CSS[siteId]);
    }
    writeFileSync(packagePath("css/all-sites.css"), ALL_SITES_CSS);
  });

  it("matches the committed static stylesheets", () => {
    for (const siteId of presetSiteOrder) {
      const file = readCommitted(`css/${siteId}.css`);
      expect(file).toBe(generateSiteCss(BUNDLED_RULES_MANIFEST, siteId));
      expect(file).toBe(SITE_CSS[siteId]);
    }
    const all = readCommitted("css/all-sites.css");
    expect(all).toBe(ALL_SITES_CSS);
    expect(all).toBe(generateAllSitesCss(BUNDLED_RULES_MANIFEST));
    for (const siteId of presetSiteOrder) {
      expect(all).toContain(`declarative rules for ${siteId}`);
    }
  });

  it("omits degraded rules and rejects an unsafe selector", () => {
    const manifest: RulesManifest = {
      schemaVersion: 1,
      version: "9.9.9",
      sites: [
        {
          siteId: "x",
          hostPatterns: ["x.com"],
          rules: [
            {
              id: "x.home",
              selector: ".for-you",
              routePattern: "^/home$",
              version: "9.9.9",
              status: "degraded",
              scope: "similar_path",
              category: "home",
              hides: [".for-you"],
              preserves: [".search"],
              page: "x.home",
            },
          ],
        },
      ],
    };
    const css = generateSiteCss(manifest, "x");
    expect(css).not.toContain(".for-you");
    expect(css).toContain("9.9.9");

    expect(() =>
      generateSiteCss(
        {
          ...manifest,
          sites: [
            {
              siteId: "x",
              hostPatterns: ["x.com"],
              rules: [
                {
                  id: "x.home",
                  selector: "div{color:red}",
                  routePattern: "^/home$",
                  version: "1.0.0",
                  status: "active",
                  scope: "similar_path",
                  category: "home",
                  hides: ["div{color:red}"],
                  preserves: [".search"],
                  page: "x.home",
                },
              ],
            },
          ],
        },
        "x",
      ),
    ).toThrow(/Unsafe selector/);
  });
});
