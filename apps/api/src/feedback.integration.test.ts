import { describe, expect, it, vi } from "vitest";
import { createApp } from "./app";
import {
  YOUTUBE_HOME_RULE_ID,
  YOUTUBE_HOME_RULE_V1,
  YOUTUBE_HOME_RULE_V2,
} from "./domain/manifest";
import { CIRCUIT_WINDOW_MS, FEEDBACK_BURST_WINDOW_MS } from "./domain/time";
import { feedbackIpHash, feedbackVoteHash } from "./routes/feedback";
import { MemoryStorage } from "./storage/memory";
import {
  T0,
  dayBucket,
  feedbackIp,
  harness,
  pauseBody,
  postJson,
} from "./test/harness";

describe("POST /v1/feedback/temp-pause", () => {
  it("accepts the allowlisted payload and counts a bucket once", async () => {
    const { app, storage, clock } = harness();
    const bucket = dayBucket(10);
    const first = await postJson(app, "/v1/feedback/temp-pause", pauseBody({ dayBucket: bucket }));
    expect(first.status).toBe(200);
    expect(first.body).toEqual({ ok: true, uniqueBuckets: 1, degraded: false });
    expect(first.text).not.toContain("youtube.com");

    const duplicate = await postJson(app, "/v1/feedback/temp-pause", pauseBody({
      dayBucket: bucket.toUpperCase(),
    }));
    expect(duplicate.status).toBe(429);
    expect(duplicate.body).toEqual({ ok: false, errorCode: "RATE_LIMITED" });
    expect(duplicate.header("access-control-allow-origin")).toBe("*");
    expect(duplicate.header("x-content-type-options")).toBe("nosniff");
    expect(duplicate.header("referrer-policy")).toBe("no-referrer");
    expect(duplicate.header("cache-control")).toBe("no-store");

    const pauses = await storage.listPauseRecords();
    expect(pauses).toEqual([
      {
        ruleId: YOUTUBE_HOME_RULE_ID,
        ruleVersion: YOUTUBE_HOME_RULE_V1,
        dayBucket: bucket,
        recordedAtMs: clock.ms,
      },
    ]);
    expect(JSON.stringify(storage.inspect())).not.toContain("youtube.com");
    expect(JSON.stringify(storage.inspect())).not.toContain("pageType");
  });

  it("does not trip at 9 unique buckets", async () => {
    const { app } = harness();
    for (let index = 1; index <= 9; index += 1) {
      const response = await postJson(app, "/v1/feedback/temp-pause", pauseBody({
        dayBucket: dayBucket(index),
      }), feedbackIp(index));
      expect(response.status).toBe(200);
      expect(response.body?.["degraded"]).toBe(false);
      expect(response.body?.["uniqueBuckets"]).toBe(index);
    }
  });

  it("trips the 24h circuit breaker on the 10th unique day bucket", async () => {
    const { app, storage } = harness();
    for (let index = 1; index <= 10; index += 1) {
      const response = await postJson(app, "/v1/feedback/temp-pause", pauseBody({
        dayBucket: dayBucket(index),
      }), feedbackIp(index));
      expect(response.status).toBe(200);
      expect(response.body?.["uniqueBuckets"]).toBe(index);
      expect(response.body?.["degraded"]).toBe(index === 10);
    }
    const again = await postJson(app, "/v1/feedback/temp-pause", pauseBody({
      dayBucket: dayBucket(11),
    }), feedbackIp(11));
    expect(again.body?.["degraded"]).toBe(true);
    expect(storage.inspect().degraded).toEqual([
      { ruleId: YOUTUBE_HOME_RULE_ID, ruleVersion: YOUTUBE_HOME_RULE_V1 },
    ]);
  });

  it("starts a newer ruleVersion from a clean window", async () => {
    const { app } = harness();
    for (let index = 1; index <= 10; index += 1) {
      await postJson(app, "/v1/feedback/temp-pause", pauseBody({ dayBucket: dayBucket(index) }), feedbackIp(index));
    }
    const next = await postJson(app, "/v1/feedback/temp-pause", pauseBody({
      ruleVersion: YOUTUBE_HOME_RULE_V2,
      dayBucket: dayBucket(1),
    }), feedbackIp(99));
    expect(next.body).toEqual({ ok: true, uniqueBuckets: 1, degraded: false });
  });

  it("ignores day buckets that have aged out of the 24h window", async () => {
    const { app, clock } = harness();
    for (let index = 1; index <= 9; index += 1) {
      await postJson(app, "/v1/feedback/temp-pause", pauseBody({ dayBucket: dayBucket(index) }), feedbackIp(index));
    }
    clock.ms += CIRCUIT_WINDOW_MS + 1;
    for (let index = 1; index <= 9; index += 1) {
      const response = await postJson(app, "/v1/feedback/temp-pause", pauseBody({
        dayBucket: dayBucket(100 + index),
      }), feedbackIp(index));
      expect(response.body?.["degraded"]).toBe(false);
      expect(response.body?.["uniqueBuckets"]).toBe(index);
    }
    const tripped = await postJson(app, "/v1/feedback/temp-pause", pauseBody({
      dayBucket: dayBucket(200),
    }), feedbackIp(10));
    expect(tripped.body).toEqual({ ok: true, uniqueBuckets: 10, degraded: true });
  });

  it.each([
    ["url", "https://secret.example/watch?v=private"],
    ["html", "<html>secret.example secret body</html>"],
    ["dom", "<div id='secret.example'>"],
    ["userId", "user-secret.example"],
    ["fingerprint", "fp-secret.example"],
    ["title", "secret.example page title"],
    ["cookie", "session=secret.example"],
  ])("rejects unexpected field %s without echoing it", async (field, value) => {
    const { app, storage } = harness();
    const response = await postJson(app, "/v1/feedback/temp-pause", pauseBody({ [field]: value }));
    expect(response.status).toBe(400);
    expect(response.body).toEqual({ ok: false, errorCode: "PAYLOAD_REJECTED" });
    expect(response.text).not.toContain("secret.example");
    expect(response.text).not.toContain(String(value));
    expect(storage.inspect().pauses).toEqual([]);
  });

  it("rejects a full URL, path, or query stuffed into domain", async () => {
    const { app } = harness();
    for (const domain of [
      "https://www.youtube.com/watch?v=abc",
      "www.youtube.com/watch",
      "www.youtube.com?q=1",
      "user@youtube.com",
    ]) {
      const response = await postJson(app, "/v1/feedback/temp-pause", pauseBody({ domain }));
      expect(response.status).toBe(400);
      expect(response.text).not.toContain("watch");
      expect(response.text).not.toContain("user@");
    }
  });

  it("rejects a bad day bucket, the wrong event, and a non-object body", async () => {
    const { app } = harness();
    const badBucket = await postJson(app, "/v1/feedback/temp-pause", pauseBody({
      dayBucket: "not-a-bucket",
    }));
    expect(badBucket.status).toBe(400);
    const badEvent = await postJson(app, "/v1/feedback/temp-pause", pauseBody({
      event: "page_view",
    }));
    expect(badEvent.status).toBe(400);
    const arrayBody = await postJson(app, "/v1/feedback/temp-pause", [pauseBody()]);
    expect(arrayBody.status).toBe(400);
    expect(arrayBody.text).not.toContain("youtube.com");
  });

  it("rejects a rule id outside the current manifest and does not store a vote", async () => {
    const { app, storage } = harness();
    const unknown = await postJson(app, "/v1/feedback/temp-pause", pauseBody({
      ruleId: "not.a.real.rule",
    }), feedbackIp(1));
    expect(unknown.status).toBe(400);
    expect(unknown.body).toEqual({ ok: false, errorCode: "INVALID_PAYLOAD" });
    expect(unknown.header("access-control-allow-origin")).toBe("*");
    expect(storage.inspect().pauses).toEqual([]);
    expect(storage.inspect().feedbackVoteCount).toBe(0);

    await storage.putManifest({
      schemaVersion: 1,
      version: "9.9.9",
      sites: [{
        siteId: "youtube",
        hostPatterns: ["youtube.com"],
        rules: [{
          id: "youtube.custom.rule",
          version: "3",
          page: "youtube.home",
          selector: '[data-aegis-route="youtube.home"] ytd-rich-grid-renderer',
          routePattern: "^/$",
          status: "active",
          scope: "similar_path",
          category: "home",
          hides: ["recommend-grid"],
          preserves: ["search"],
        }],
      }],
    });
    const stale = await postJson(app, "/v1/feedback/temp-pause", pauseBody(), feedbackIp(1));
    expect(stale.status).toBe(400);
    expect(stale.body).toEqual({ ok: false, errorCode: "INVALID_PAYLOAD" });
    expect(storage.inspect().pauses).toEqual([]);

    const accepted = await postJson(app, "/v1/feedback/temp-pause", pauseBody({
      ruleId: "youtube.custom.rule",
      ruleVersion: "3",
    }), feedbackIp(1));
    expect(accepted.status).toBe(200);
    expect(storage.inspect().pauses.map((row) => row.ruleId)).toEqual(["youtube.custom.rule"]);
  });

  it("stores only the daily vote hash and lets one IP cast a single bucket", async () => {
    const storage = new RecordingStorage();
    const clock = { ms: T0 };
    const app = createApp({ storage, now: () => clock.ms, billingEnabled: true });
    const clientIp = "203.0.113.50";
    const first = await postJson(app, "/v1/feedback/temp-pause", pauseBody(), {
      "cf-connecting-ip": clientIp,
    });
    expect(first.status).toBe(200);
    const dailySalt = "2026-11-19";
    expect(storage.voterHash).toBe(await sha256Hex(
      dailySalt + clientIp + YOUTUBE_HOME_RULE_ID + YOUTUBE_HOME_RULE_V1,
    ));
    expect(storage.voterHash).toBe(await feedbackVoteHash({
      dailySalt,
      clientIp,
      ruleId: YOUTUBE_HOME_RULE_ID,
      ruleVersion: YOUTUBE_HOME_RULE_V1,
    }));
    expect(storage.ipHash).toBe(await feedbackIpHash(dailySalt, clientIp));
    expect(JSON.stringify(storage.inspect())).not.toContain(clientIp);

    for (let index = 2; index <= 10; index += 1) {
      clock.ms += FEEDBACK_BURST_WINDOW_MS;
      const response = await postJson(app, "/v1/feedback/temp-pause", pauseBody({
        dayBucket: dayBucket(index),
      }), { "cf-connecting-ip": clientIp });
      expect(response.status).toBe(429);
      expect(response.body).toEqual({ ok: false, errorCode: "RATE_LIMITED" });
    }
    expect(storage.inspect().pauses).toHaveLength(1);
    expect(storage.inspect().degraded).toEqual([]);
    expect(storage.inspect().feedbackVoteCount).toBe(1);
    expect(JSON.stringify(storage.inspect())).not.toContain(clientIp);
  });

  it("rate limits a second rule from the same IP inside the short window", async () => {
    const { app, storage, clock } = harness();
    const ip = feedbackIp(7);
    const first = await postJson(app, "/v1/feedback/temp-pause", pauseBody(), ip);
    expect(first.status).toBe(200);
    const blocked = await postJson(app, "/v1/feedback/temp-pause", pauseBody({
      ruleId: "bilibili.home",
      ruleVersion: "1.0.0",
      dayBucket: dayBucket(2),
    }), ip);
    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({ ok: false, errorCode: "RATE_LIMITED" });
    expect(storage.inspect().pauses.map((row) => row.ruleId)).toEqual([YOUTUBE_HOME_RULE_ID]);

    clock.ms += FEEDBACK_BURST_WINDOW_MS;
    const later = await postJson(app, "/v1/feedback/temp-pause", pauseBody({
      ruleId: "bilibili.home",
      ruleVersion: "1.0.0",
      dayBucket: dayBucket(2),
    }), ip);
    expect(later.status).toBe(200);
    expect(later.body).toEqual({ ok: true, uniqueBuckets: 1, degraded: false });
    expect(storage.inspect().feedbackVoteCount).toBe(2);
  });

  it("accepts extension pause ruleId/ruleVersion against the empty-KV seed", async () => {
    const { app, storage } = harness();
    const extensionShaped = [
      { ruleId: "x.home", ruleVersion: "1.0.0" },
      { ruleId: "youtube.home", ruleVersion: "1.0.0" },
      { ruleId: "bilibili.home", ruleVersion: "1.0.0" },
      { ruleId: "zhihu.home", ruleVersion: "1.0.0" },
      { ruleId: "xiaohongshu.explore", ruleVersion: "1.0.0" },
      { ruleId: "douyin.home", ruleVersion: "1.0.0" },
    ] as const;
    for (const [index, pair] of extensionShaped.entries()) {
      const response = await postJson(app, "/v1/feedback/temp-pause", pauseBody({
        ...pair,
        dayBucket: dayBucket(index + 1),
      }), feedbackIp(index + 1));
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ ok: true, uniqueBuckets: 1, degraded: false });
    }
    expect(storage.inspect().pauses.map((row) => row.ruleId)).toEqual(
      extensionShaped.map((pair) => pair.ruleId),
    );

    const sectionRoutes = [
      "bilibili.section",
      "youtube.section",
      "zhihu.section",
      "x.section",
      "x.explore",
      "xiaohongshu.section",
      "douyin.section",
    ] as const;
    for (const [index, ruleId] of sectionRoutes.entries()) {
      const response = await postJson(app, "/v1/feedback/temp-pause", pauseBody({
        ruleId,
        ruleVersion: "1.0.0",
        dayBucket: dayBucket(index + 20),
      }), feedbackIp(index + 20));
      expect(response.status, ruleId).toBe(200);
      expect(response.body).toEqual({ ok: true, uniqueBuckets: 1, degraded: false });
    }
    expect(storage.inspect().pauses.map((row) => row.ruleId)).toEqual([
      ...extensionShaped.map((pair) => pair.ruleId),
      ...sectionRoutes,
    ]);

    const legacyFormalId = await postJson(app, "/v1/feedback/temp-pause", pauseBody({
      ruleId: "x.home.for-you",
      ruleVersion: "1",
      dayBucket: dayBucket(99),
    }), feedbackIp(99));
    expect(legacyFormalId.status).toBe(400);
    expect(legacyFormalId.body).toEqual({ ok: false, errorCode: "INVALID_PAYLOAD" });
  });

  it("records structured user feedback reports, enforces strict payload & 5/hr rate limit, and dispatches optional webhook", async () => {
    const fetchSpy = vi.fn(async () => new Response("ok", { status: 200 }));
    vi.stubGlobal("fetch", fetchSpy);
    const storage = new MemoryStorage();
    let nowMs = T0;
    const app = createApp({
      storage,
      now: () => nowMs,
      feedbackWebhookUrl: "https://open.feishu.cn/open-apis/bot/v2/hook/test",
    });

    const bad = await postJson(app, "/v1/feedback/report", {
      kind: "leak",
      site: "douyin",
      route: "douyin.home",
      message: "抖音推荐还在",
      extensionVersion: "1.4.0",
      clientSurface: "extension",
      extraCookie: "forbidden",
    }, feedbackIp(1));
    expect(bad.status).toBe(400);
    expect(bad.header("access-control-allow-origin")).toBe("*");

    const tooShort = await postJson(app, "/v1/feedback/report", {
      kind: "ux_suggestion",
      site: "other",
      route: "web.guide",
      message: "a",
      extensionVersion: "1.4.0",
      clientSurface: "web",
    }, feedbackIp(1));
    expect(tooShort.status).toBe(400);

    for (let i = 0; i < 5; i += 1) {
      const ok = await postJson(app, "/v1/feedback/report", {
        kind: "leak",
        site: "douyin",
        route: "douyin.home",
        message: `测试反馈条目 ${i + 1}`,
        extensionVersion: "1.4.0",
        clientSurface: "extension",
      }, feedbackIp(2));
      expect(ok.status).toBe(200);
      expect(ok.body?.["ok"]).toBe(true);
      expect(String(ok.body?.["id"])).toMatch(/^fb_[0-9a-f]{16}$/);
    }
    expect(storage.inspect().feedbackReports).toHaveLength(5);
    expect(fetchSpy).toHaveBeenCalledTimes(5);

    const limited = await postJson(app, "/v1/feedback/report", {
      kind: "leak",
      site: "douyin",
      route: "douyin.home",
      message: "第六条应该限流",
      extensionVersion: "1.4.0",
      clientSurface: "extension",
    }, feedbackIp(2));
    expect(limited.status).toBe(429);
    expect(limited.body).toEqual({ ok: false, errorCode: "RATE_LIMITED" });

    nowMs += 3_600_001;
    const recovered = await postJson(app, "/v1/feedback/report", {
      kind: "false_positive",
      site: "zhihu",
      route: "zhihu.question",
      message: "窗口过期后恢复提交",
      extensionVersion: "1.4.0",
      clientSurface: "extension",
    }, feedbackIp(2));
    expect(recovered.status).toBe(200);

    const redditReport = await postJson(app, "/v1/feedback/report", {
      kind: "leak",
      site: "reddit",
      route: "reddit.home",
      message: "Reddit popular post still visible",
      extensionVersion: "1.7.0",
      clientSurface: "extension",
    }, feedbackIp(3));
    expect(redditReport.status).toBe(200);
    expect(redditReport.body?.["ok"]).toBe(true);

    const uninstallReport = await postJson(app, "/v1/feedback/report", {
      kind: "uninstall",
      site: "youtube",
      route: "uninstall.not_clean",
      message: "Feeds weren't fully hidden",
      extensionVersion: "1.8.4",
      clientSurface: "web",
    }, feedbackIp(4));
    expect(uninstallReport.status).toBe(200);
    expect(uninstallReport.body?.["ok"]).toBe(true);
    expect(String(uninstallReport.body?.["id"])).toMatch(/^fb_[0-9a-f]{16}$/);
    vi.unstubAllGlobals();
  });
});

class RecordingStorage extends MemoryStorage {
  voterHash: string | null = null;
  ipHash: string | null = null;

  override async recordTempPause(
    input: Parameters<MemoryStorage["recordTempPause"]>[0],
  ): ReturnType<MemoryStorage["recordTempPause"]> {
    this.voterHash = input.voterHash;
    this.ipHash = input.ipHash;
    return super.recordTempPause(input);
  }
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  let hex = "";
  for (const byte of new Uint8Array(digest)) {
    hex += byte.toString(16).padStart(2, "0");
  }
  return hex;
}
