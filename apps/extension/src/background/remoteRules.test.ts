import { describe, expect, it } from "vitest";
import { compileRemoteManifest, fetchRemoteRules } from "./remoteRules";
import { RULES_URL } from "../shared/endpoints";

const home = {
  id: "x.home",
  selector: ".noise",
  routePattern: "^/home",
  version: "1",
  status: "active",
  scope: "similar_path",
  category: "home",
  hides: [".noise"],
  preserves: ["input"],
  page: "x.home",
};

const base = {
  schemaVersion: 1,
  version: "9",
  sites: [
    {
      siteId: "x",
      hostPatterns: ["x.com"],
      rules: [home],
    },
  ],
};

describe("remote rule compilation", () => {
  it("emits route-gated css and leaves active routes out of the breaker", () => {
    const compiled = compileRemoteManifest(base);
    expect(compiled.version).toBe("9");
    expect(compiled.css).toContain(
      'html[data-aegis-active="1"][data-aegis-site="x"][data-aegis-cat-home="1"][data-aegis-route="x.home"] .noise',
    );
    expect(compiled.css).not.toContain(".noise{display:none!important}");
    expect(compiled.degradedRoutes).toEqual([]);
  });

  it("drops degraded selectors and records that route for the static sheet", () => {
    const degraded = structuredClone(base);
    const rule = degraded.sites[0]?.rules[0];
    if (!rule) throw new Error("missing rule");
    rule.status = "degraded";
    const explore = structuredClone(home);
    explore.id = "x.explore";
    explore.page = "x.explore";
    explore.selector = ".trends";
    explore.hides = [".trends"];
    explore.routePattern = "^/explore";
    explore.status = "degraded";
    degraded.sites[0]?.rules.push(explore);
    const compiled = compileRemoteManifest(degraded);
    expect(compiled.css).not.toContain(".noise");
    expect(compiled.css).not.toContain(".trends");
    expect(compiled.degradedRoutes).toEqual(["x.home", "x.explore"]);
  });

  it("records a degraded section route and keeps its selectors out of the sheet", () => {
    const section = {
      ...home,
      id: "bilibili.section",
      page: "bilibili.section",
      category: "section",
      selector: ".popular-video-container",
      hides: [".popular-video-container"],
      routePattern: "^/popular",
      status: "degraded" as const,
    };
    const compiled = compileRemoteManifest({
      schemaVersion: 1,
      version: "9",
      sites: [
        {
          siteId: "bilibili",
          hostPatterns: ["bilibili.com"],
          rules: [section],
        },
      ],
    });
    expect(compiled.css).not.toContain(".popular-video-container");
    expect(compiled.degradedRoutes).toEqual(["bilibili.section"]);
  });

  it("rejects unsafe selectors before any css is emitted", () => {
    const unsafe = structuredClone(base);
    const rule = unsafe.sites[0]?.rules[0];
    if (!rule) throw new Error("missing rule");
    rule.selector = "div;@import";
    rule.hides = ["div;@import"];
    expect(() => compileRemoteManifest(unsafe)).toThrow(/Unsafe/);
  });

  it("returns the pack from a manifest response and nothing when the request fails", async () => {
    const ok = await fetchRemoteRules(async (input) => {
      expect(String(input)).toBe(RULES_URL);
      return new Response(JSON.stringify(base), { status: 200 });
    });
    expect(ok?.degradedRoutes).toEqual([]);
    expect(ok?.css).toContain("[data-aegis-route=\"x.home\"]");

    const failed = await fetchRemoteRules(async () => new Response("no", { status: 503 }));
    expect(failed).toBeNull();
    const thrown = await fetchRemoteRules(async () => {
      throw new Error("offline");
    });
    expect(thrown).toBeNull();

    const hung = await fetchRemoteRules(
      (_input, init) =>
        new Promise((_resolve, reject) => {
          const signal = init?.signal;
          if (!signal) {
            reject(new Error("missing signal"));
            return;
          }
          signal.addEventListener("abort", () => {
            reject(new DOMException("The operation was aborted", "AbortError"));
          });
        }),
      20,
    );
    expect(hung).toBeNull();
  });

  it("aborts and returns null when the remote manifest fetch times out", async () => {
    const timedOut = await fetchRemoteRules(
      (_input, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
        }),
      20,
    );
    expect(timedOut).toBeNull();
  });
});
