import { describe, expect, it } from "vitest";
import {
  YOUTUBE_HOME_RULE_ID,
  YOUTUBE_HOME_RULE_V1,
  YOUTUBE_HOME_RULE_V2,
} from "./domain/manifest";
import { CIRCUIT_WINDOW_MS } from "./domain/time";
import {
  dayBucket,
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
    expect(duplicate.body).toEqual({ ok: true, uniqueBuckets: 1, degraded: false });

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
      }));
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
      }));
      expect(response.status).toBe(200);
      expect(response.body?.["uniqueBuckets"]).toBe(index);
      expect(response.body?.["degraded"]).toBe(index === 10);
    }
    const again = await postJson(app, "/v1/feedback/temp-pause", pauseBody({
      dayBucket: dayBucket(11),
    }));
    expect(again.body?.["degraded"]).toBe(true);
    expect(storage.inspect().degraded).toEqual([
      { ruleId: YOUTUBE_HOME_RULE_ID, ruleVersion: YOUTUBE_HOME_RULE_V1 },
    ]);
  });

  it("starts a newer ruleVersion from a clean window", async () => {
    const { app } = harness();
    for (let index = 1; index <= 10; index += 1) {
      await postJson(app, "/v1/feedback/temp-pause", pauseBody({ dayBucket: dayBucket(index) }));
    }
    const next = await postJson(app, "/v1/feedback/temp-pause", pauseBody({
      ruleVersion: YOUTUBE_HOME_RULE_V2,
      dayBucket: dayBucket(1),
    }));
    expect(next.body).toEqual({ ok: true, uniqueBuckets: 1, degraded: false });
  });

  it("ignores day buckets that have aged out of the 24h window", async () => {
    const { app, clock } = harness();
    for (let index = 1; index <= 9; index += 1) {
      await postJson(app, "/v1/feedback/temp-pause", pauseBody({ dayBucket: dayBucket(index) }));
    }
    clock.ms += CIRCUIT_WINDOW_MS + 1;
    for (let index = 1; index <= 9; index += 1) {
      const response = await postJson(app, "/v1/feedback/temp-pause", pauseBody({
        dayBucket: dayBucket(100 + index),
      }));
      expect(response.body?.["degraded"]).toBe(false);
      expect(response.body?.["uniqueBuckets"]).toBe(index);
    }
    const tripped = await postJson(app, "/v1/feedback/temp-pause", pauseBody({
      dayBucket: dayBucket(200),
    }));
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
});
