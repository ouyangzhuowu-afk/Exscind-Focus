import { BUNDLED_RULES_MANIFEST } from "@aegis/rules";
import { describe, expect, it } from "vitest";
import { paintRemote, planRemoteUpdate } from "./index";
import { PRESET_SITE_HOSTS } from "../shared/hosts";
import { createPersisted, mirrorFromState } from "../shared/model";

const NOW = Date.parse("2026-11-25T03:00:00.000Z");

describe("remote css injection", () => {
  it("queries only the six sites and removes the previous sheet before inserting", async () => {
    const queries: string[][] = [];
    const order: string[] = [];
    await paintRemote(
      async (queryInfo) => {
        queries.push(queryInfo.url);
        return [{ id: 4 }, { id: undefined }, { id: 9 }];
      },
      {
        removeCSS: async (details) => {
          order.push(`remove:${details.target.tabId}`);
        },
        insertCSS: async (details) => {
          order.push(`insert:${details.target.tabId}`);
        },
      },
      "previous",
      "next",
    );
    expect(queries).toEqual([[...PRESET_SITE_HOSTS]]);
    expect(PRESET_SITE_HOSTS).not.toContain("http://*/*");
    expect(PRESET_SITE_HOSTS).not.toContain("https://*/*");
    expect(order.indexOf("remove:4")).toBeLessThan(order.indexOf("insert:4"));
    expect(order.indexOf("remove:9")).toBeLessThan(order.indexOf("insert:9"));
    expect(order).toHaveLength(4);
  });

  it("does not inject the bundled sheet, and clears a route when a newer manifest restores it", () => {
    const state = createPersisted(NOW, "UTC");
    const held = planRemoteUpdate(
      { ...state, remoteCss: "old", remoteVersion: "8", degradedRoutes: [] },
      { css: "remote", version: "9", degradedRoutes: ["x.home"] },
    );
    expect(held.paint).toEqual({ prevCss: "old", nextCss: "remote" });
    expect(held.state.degradedRoutes).toEqual(["x.home"]);
    expect(mirrorFromState(held.state, NOW).degradedRoutes).toEqual(["x.home"]);

    const restored = planRemoteUpdate(held.state, {
      css: "remote-restored",
      version: "10",
      degradedRoutes: [],
    });
    expect(restored.paint).toEqual({ prevCss: "remote", nextCss: "remote-restored" });
    expect(restored.state.degradedRoutes).toEqual([]);

    const bundled = planRemoteUpdate(state, {
      css: "bundled-copy",
      version: BUNDLED_RULES_MANIFEST.version,
      degradedRoutes: ["youtube.shorts"],
    });
    expect(bundled.paint).toBeNull();
    expect(bundled.state.remoteVersion).toBe(BUNDLED_RULES_MANIFEST.version);
    expect(bundled.state.degradedRoutes).toEqual(["youtube.shorts"]);
  });

  it("skips a repaint when the same remote sheet is already applied", () => {
    const state = {
      ...createPersisted(NOW, "UTC"),
      remoteCss: "remote",
      remoteVersion: "9",
      degradedRoutes: ["x.home" as const],
    };
    const planned = planRemoteUpdate(state, {
      css: "remote",
      version: "9",
      degradedRoutes: [],
    });
    expect(planned.paint).toBeNull();
    expect(planned.state.degradedRoutes).toEqual([]);
    expect(mirrorFromState(planned.state, NOW).degradedRoutes).toEqual([]);
  });
});
