import { describe, expect, it } from "vitest";
import { containsExecutable } from "./domain/safety";
import {
  YOUTUBE_HOME_RULE_ID,
  YOUTUBE_HOME_RULE_V1,
  YOUTUBE_HOME_RULE_V2,
  seedManifest,
} from "./domain/manifest";
import { CIRCUIT_WINDOW_MS } from "./domain/time";
import type { DeclarativeRule, RulesManifest } from "@aegis/core";
import {
  dayBucket,
  feedbackIp,
  harness,
  pauseBody,
  postJson,
  send,
} from "./test/harness";

function asManifest(value: Record<string, unknown> | null): RulesManifest {
  if (!value) throw new Error("missing manifest");
  return value as unknown as RulesManifest;
}

function rulesNamed(manifest: RulesManifest, id: string): DeclarativeRule[] {
  const found: DeclarativeRule[] = [];
  for (const site of manifest.sites) {
    for (const rule of site.rules) {
      if (rule.id === id) found.push(rule);
    }
  }
  return found;
}

describe("GET /v1/rules/manifest.json", () => {
  it("returns a declarative JSON manifest and never executable script", async () => {
    const { app } = harness();
    const response = await send(app, "/v1/rules/manifest.json");
    expect(response.status).toBe(200);
    expect(response.contentType).toContain("application/json");
    expect(response.body?.["schemaVersion"]).toBe(1);
    expect(response.body?.["version"]).toBe(seedManifest.version);
    const manifest = asManifest(response.body);
    expect(manifest.sites.map((site) => site.siteId)).toEqual([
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
    expect(response.text).not.toContain("<script");
    expect(response.text).not.toContain("javascript:");
    expect(containsExecutable(response.text)).toBe(false);
    for (const site of manifest.sites) {
      for (const rule of site.rules) {
        expect(rule.status).toBe("active");
        expect(containsExecutable(rule.selector)).toBe(false);
      }
    }
  });

  it("marks a tripped rule version degraded and leaves the next version active", async () => {
    const { app, storage, clock } = harness();
    await storage.putManifest({
      schemaVersion: 1,
      version: "9.9.9",
      sites: [{
        siteId: "youtube",
        hostPatterns: ["youtube.com"],
        rules: [
          {
            id: YOUTUBE_HOME_RULE_ID,
            version: YOUTUBE_HOME_RULE_V1,
            page: "youtube.home",
            selector: '[data-aegis-route="youtube.home"] ytd-rich-grid-renderer',
            routePattern: "^/$",
            status: "active",
            scope: "similar_path",
            category: "home",
            hides: ["recommend-grid"],
            preserves: ["search"],
          },
          {
            id: YOUTUBE_HOME_RULE_ID,
            version: YOUTUBE_HOME_RULE_V2,
            page: "youtube.home",
            selector: '[data-aegis-route="youtube.home"] ytd-rich-grid-renderer',
            routePattern: "^/$",
            status: "active",
            scope: "similar_path",
            category: "home",
            hides: ["recommend-grid"],
            preserves: ["search"],
          },
        ],
      }],
    });
    for (let index = 1; index <= 10; index += 1) {
      const accepted = await postJson(app, "/v1/feedback/temp-pause", pauseBody({
        dayBucket: dayBucket(index),
      }), feedbackIp(index));
      expect(accepted.status).toBe(200);
    }
    const response = await send(app, "/v1/rules/manifest.json");
    const manifest = asManifest(response.body);
    const versions = rulesNamed(manifest, YOUTUBE_HOME_RULE_ID);
    expect(versions.map((rule) => [rule.version, rule.status])).toEqual([
      [YOUTUBE_HOME_RULE_V1, "degraded"],
      [YOUTUBE_HOME_RULE_V2, "active"],
    ]);

    clock.ms += CIRCUIT_WINDOW_MS * 2;
    const later = asManifest((await send(app, "/v1/rules/manifest.json")).body);
    expect(rulesNamed(later, YOUTUBE_HOME_RULE_ID).map((rule) => rule.status)).toEqual([
      "degraded",
      "active",
    ]);
  });

  it("projects empty-KV seed fuse onto the route page the extension reads", async () => {
    const { app } = harness();
    for (let index = 1; index <= 10; index += 1) {
      const accepted = await postJson(app, "/v1/feedback/temp-pause", pauseBody({
        ruleId: "x.home",
        ruleVersion: "1.0.0",
        dayBucket: dayBucket(index),
      }), feedbackIp(index));
      expect(accepted.status).toBe(200);
      expect(accepted.body?.["degraded"]).toBe(index === 10);
    }
    const manifest = asManifest((await send(app, "/v1/rules/manifest.json")).body);
    const xHome = rulesNamed(manifest, "x.home");
    expect(xHome).toHaveLength(1);
    expect(xHome[0]?.status).toBe("degraded");
    expect(xHome[0]?.page).toBe("x.home");
    expect(xHome[0]?.version).toBe("1.0.0");
  });

  it("drops rules that carry executable CSS or markup", async () => {
    const { app, storage } = harness();
    await storage.putManifest({
      schemaVersion: 1,
      version: "1.0.0",
      sites: [
        {
          siteId: "youtube",
          hostPatterns: ["youtube.com"],
          rules: [
            {
              id: "youtube.evil",
              version: "1",
              page: "youtube.home",
              selector: "body { background: url(javascript:alert(1)) }",
              routePattern: "^/$",
              status: "active",
              scope: "similar_path",
              category: "home",
              hides: ["<script>alert(1)</script>"],
              preserves: ["search"],
            },
            {
              id: "youtube.home.safe",
              version: "1",
              page: "youtube.home",
              selector: '[data-aegis-route="youtube.home"] ytd-rich-grid-renderer',
              routePattern: "^/$",
              status: "active",
              scope: "similar_path",
              category: "home",
              hides: ["recommend-grid"],
              preserves: ["search"],
            },
          ],
        },
      ],
    });
    const response = await send(app, "/v1/rules/manifest.json");
    expect(response.status).toBe(200);
    expect(response.text).not.toContain("javascript:");
    expect(response.text).not.toContain("<script");
    expect(response.text).not.toContain("url(");
    const manifest = asManifest(response.body);
    expect(manifest.sites[0]?.rules.map((rule) => rule.id)).toEqual(["youtube.home.safe"]);
  });
});
