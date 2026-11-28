import { RULE_CATEGORIES } from "@aegis/core";
import { describe, expect, it } from "vitest";
import { handleCommand } from "./commands";
import { createPersisted, normalizeSettings, withLocalCapabilities, type Settings } from "../shared/model";
import {
  readMirror,
  SCENE_CATEGORIES,
  writeMirror,
} from "../shared/mirror";

const NOW = Date.parse("2026-11-25T03:00:00.000Z");

describe("site scene switches", () => {
  it("uses the same scene ids the style sheet gates on", () => {
    expect(SCENE_CATEGORIES).toEqual(RULE_CATEGORIES);
  });

  it("fills every scene for an install that never stored them", () => {
    const state = createPersisted(NOW, "UTC");
    const legacy = { ...state.settings, siteCategories: undefined } as unknown as Settings;
    const next = normalizeSettings(legacy);
    expect(next.enabledSites).toEqual(state.settings.enabledSites);
    expect(next.tonightLock).toBe(state.settings.tonightLock);
    expect(next.byokApiKey).toBe("");
    expect(next.siteCategories.bilibili).toEqual([...RULE_CATEGORIES]);
    expect(next.siteCategories.xiaohongshu).toEqual([...RULE_CATEGORIES]);

    const mirror = readMirror({
      getItem: () =>
        JSON.stringify({
          purificationEnabled: true,
          enabledSites: ["zhihu"],
          pauses: [],
          degradedRoutes: [],
        }),
    });
    expect(mirror.enabledSites).toEqual(["zhihu"]);
    expect(mirror.siteCategories.zhihu).toEqual([...SCENE_CATEGORIES]);
    expect(mirror.siteCategories.youtube).toEqual([...SCENE_CATEGORIES]);
  });

  it("keeps a site that turned scenes off and fills sites the record never mentioned", () => {
    const mirror = readMirror({
      getItem: () =>
        JSON.stringify({
          purificationEnabled: true,
          enabledSites: ["bilibili", "youtube", "zhihu", "x", "xiaohongshu"],
          siteCategories: { youtube: ["search", "nope", "search"] },
          pauses: [],
          degradedRoutes: [],
        }),
    });
    expect(mirror.siteCategories.youtube).toEqual(["search"]);
    expect(mirror.siteCategories.bilibili).toEqual([...SCENE_CATEGORIES]);

    const cleared = readMirror({
      getItem: () =>
        JSON.stringify({
          purificationEnabled: true,
          enabledSites: ["x"],
          siteCategories: { x: [] },
          pauses: [],
          degradedRoutes: [],
        }),
    });
    expect(cleared.enabledSites).toEqual(["x"]);
    expect(cleared.siteCategories.x).toEqual([]);
  });

  it("saves one site's scenes and leaves the schedule, ledger, and other sites", async () => {
    const state = withLocalCapabilities(createPersisted(NOW, "UTC"), undefined, NOW);
    const outcome = await handleCommand(
      state,
      { type: "save-site-categories", site: "bilibili", categories: ["nav", "home", "nav"] },
      { nowMs: NOW, online: true, fetchImpl: fetch },
    );
    expect(outcome.error).toBe("");
    expect(outcome.state.focus).toEqual(state.focus);
    expect(outcome.state.ledger).toEqual(state.ledger);
    expect(outcome.state.settings.enabledSites).toEqual(state.settings.enabledSites);
    expect(outcome.state.settings.siteCategories.bilibili).toEqual(["home", "nav"]);
    expect(outcome.state.settings.siteCategories.youtube).toEqual([...RULE_CATEGORIES]);

    const stored = new Map<string, string>();
    writeMirror(
      {
        setItem: (key, value) => {
          stored.set(key, value);
        },
      },
      {
        purificationEnabled: true,
        enabledSites: outcome.state.settings.enabledSites,
        siteCategories: outcome.state.settings.siteCategories,
        pauses: [],
        degradedRoutes: [],
      },
    );
    const roundTrip = readMirror({ getItem: (key) => stored.get(key) ?? null });
    expect(roundTrip.siteCategories.bilibili).toEqual(["home", "nav"]);

    const rejected = await handleCommand(
      state,
      { type: "save-site-categories", site: "bilibili", categories: "home" as unknown as never },
      { nowMs: NOW, online: true, fetchImpl: fetch },
    );
    expect(rejected.error).toBe("无法保存这个网站的清理设置。");
    expect(rejected.state.settings.siteCategories.bilibili).toEqual([...RULE_CATEGORIES]);
  });

  it("auto-enables newly introduced preset sites once on legacy upgrade and respects later opt-out", () => {
    const state = createPersisted(NOW, "UTC");
    const legacyFiveSite = {
      ...state.settings,
      enabledSites: ["bilibili", "youtube", "zhihu", "x"],
      knownSites: undefined,
    } as unknown as Settings;

    const upgraded = normalizeSettings(legacyFiveSite);
    expect(upgraded.enabledSites).toContain("douyin");
    expect(upgraded.enabledSites).not.toContain("xiaohongshu");
    expect(upgraded.knownSites).toContain("douyin");

    const turnedOffDouyin = {
      ...upgraded,
      enabledSites: upgraded.enabledSites.filter((site) => site !== "douyin"),
    };
    const nextReload = normalizeSettings(turnedOffDouyin);
    expect(nextReload.enabledSites).not.toContain("douyin");

    const sixSiteUpgrade = normalizeSettings({
      ...state.settings,
      enabledSites: ["bilibili", "youtube", "zhihu", "x", "xiaohongshu", "douyin"],
      knownSites: ["bilibili", "youtube", "zhihu", "x", "xiaohongshu", "douyin"],
    });
    expect(sixSiteUpgrade.enabledSites).toEqual([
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
    ]);
    expect(sixSiteUpgrade.knownSites).toHaveLength(10);
  });

  it("enforces Free 2-site and home-only limits after the 7-day trial expires", async () => {
    const base = createPersisted(NOW, "UTC");
    const expired = { ...base, trialEndsAtMs: NOW - 1 };

    const tooManySites = await handleCommand(
      expired,
      { type: "save-sites", sites: ["bilibili", "youtube", "zhihu"] },
      { nowMs: NOW, online: true, fetchImpl: fetch },
    );
    expect(tooManySites.error).toContain("2 个网站");

    const twoSitesOk = await handleCommand(
      expired,
      { type: "save-sites", sites: ["douyin", "xiaohongshu"] },
      { nowMs: NOW, online: true, fetchImpl: fetch },
    );
    expect(twoSitesOk.error).toBe("");
    expect(twoSitesOk.state.settings.enabledSites).toEqual(["douyin", "xiaohongshu"]);

    const deepSceneBlocked = await handleCommand(
      expired,
      { type: "save-site-categories", site: "douyin", categories: ["home", "sidebar"] },
      { nowMs: NOW, online: true, fetchImpl: fetch },
    );
    expect(deepSceneBlocked.error).toContain("Pro");

    const homeOnlyOk = await handleCommand(
      expired,
      { type: "save-site-categories", site: "douyin", categories: ["home"] },
      { nowMs: NOW, online: true, fetchImpl: fetch },
    );
    expect(homeOnlyOk.error).toBe("");
  });
});
