import { describe, expect, it } from "vitest";
import { buildTempPauseFeedback } from "./feedback";
import { dayBucket } from "./hash";

describe("temp pause feedback", () => {
  it("sends nothing unless the box was explicitly checked", () => {
    expect(
      buildTempPauseFeedback({
        optIn: false,
        domain: "www.youtube.com",
        pageType: "youtube.home",
        ruleId: "youtube.home",
        ruleVersion: "1.0.0",
        dayBucket: "0123456789abcdef",
      }),
    ).toBeNull();
  });

  it("sends only the anonymous field set when opted in", async () => {
    const payload = buildTempPauseFeedback({
      optIn: true,
      domain: "www.youtube.com",
      pageType: "youtube.home",
      ruleId: "youtube.home",
      ruleVersion: "1.0.0",
      dayBucket: await dayBucket("salt", "2026-11-20"),
    });
    expect(payload).toEqual({
      domain: "youtube.com",
      pageType: "youtube.home",
      ruleId: "youtube.home",
      ruleVersion: "1.0.0",
      event: "temp_pause",
      dayBucket: payload?.dayBucket,
    });
    expect(payload?.dayBucket).toMatch(/^[0-9a-f]{16}$/);
    expect(payload?.dayBucket).not.toBe(await dayBucket("salt", "2026-11-21"));
    expect(Object.keys(payload ?? {}).sort()).toEqual([
      "dayBucket",
      "domain",
      "event",
      "pageType",
      "ruleId",
      "ruleVersion",
    ]);
  });
});
