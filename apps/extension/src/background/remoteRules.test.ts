import { describe, expect, it } from "vitest";
import { compileRemoteManifest } from "./remoteRules";

const base = {
  schemaVersion: 1,
  version: "9",
  sites: [
    {
      siteId: "x",
      hostPatterns: ["x.com"],
      rules: [
        {
          id: "x.home",
          selector: ".noise",
          routePattern: "^/home",
          version: "1",
          status: "active",
          scope: "site",
          hides: [".noise"],
          preserves: ["input"],
        },
      ],
    },
  ],
};

describe("remote rule compilation", () => {
  it("emits safe css and skips degraded rules", () => {
    expect(compileRemoteManifest(base)).toContain(".noise{display:none!important}");
    const degraded = structuredClone(base);
    const rule = degraded.sites[0]?.rules[0];
    if (!rule) throw new Error("missing rule");
    rule.status = "degraded";
    expect(compileRemoteManifest(degraded)).toBe("");
  });

  it("rejects unsafe selectors before any css is emitted", () => {
    const unsafe = structuredClone(base);
    const rule = unsafe.sites[0]?.rules[0];
    if (!rule) throw new Error("missing rule");
    rule.selector = "div;@import";
    expect(() => compileRemoteManifest(unsafe)).toThrow(/Unsafe/);
  });
});
