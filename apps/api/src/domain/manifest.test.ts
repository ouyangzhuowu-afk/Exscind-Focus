import { BUNDLED_RULES_MANIFEST } from "@aegis/rules";
import { describe, expect, it } from "vitest";
import {
  YOUTUBE_HOME_RULE_ID,
  YOUTUBE_HOME_RULE_V1,
  manifestRuleIds,
  seedManifest,
} from "./manifest";

describe("empty-KV seedManifest", () => {
  it("matches the bundled rule ids and versions the extension pauses with", () => {
    expect(seedManifest.version).toBe(BUNDLED_RULES_MANIFEST.version);
    expect(seedManifest.version).toBe(YOUTUBE_HOME_RULE_V1);

    const seedIds = [...manifestRuleIds(seedManifest)].sort();
    const bundledIds = [...manifestRuleIds(BUNDLED_RULES_MANIFEST)].sort();
    expect(seedIds).toEqual(bundledIds);
    expect(seedIds).toContain(YOUTUBE_HOME_RULE_ID);
    expect(seedIds).toContain("x.home");

    for (const site of seedManifest.sites) {
      for (const rule of site.rules) {
        expect(rule.version).toBe(YOUTUBE_HOME_RULE_V1);
      }
    }

    const pauseRoutes = [
      "x.home",
      "youtube.home",
      "bilibili.home",
      "zhihu.home",
      "xiaohongshu.explore",
      "bilibili.section",
      "youtube.section",
      "zhihu.section",
      "x.section",
      "x.explore",
      "xiaohongshu.section",
      "douyin.home",
      "douyin.video",
      "douyin.search",
      "douyin.section",
      "reddit.home",
      "reddit.section",
      "instagram.home",
      "instagram.section",
      "linkedin.home",
      "linkedin.section",
      "tiktok.home",
      "tiktok.section",
    ];
    for (const route of pauseRoutes) {
      expect(seedIds).toContain(route);
    }
  });

  it("rejects the pre-alignment formal ids that used to 400 extension pauses", () => {
    const ids = manifestRuleIds(seedManifest);
    expect(ids.has("x.home.for-you")).toBe(false);
    expect(ids.has("youtube.home.recommendations")).toBe(false);
    expect(ids.has("bilibili.home.feed")).toBe(false);
    expect(ids.has("x.home")).toBe(true);
    expect(ids.has("youtube.home")).toBe(true);
  });
});
