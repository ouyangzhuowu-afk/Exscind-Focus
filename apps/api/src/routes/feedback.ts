import type { Hono } from "hono";
import type { AppEnv } from "../context";
import { json, preflight, PUBLIC_JSON_HEADERS, readJson, rejectPayload } from "../http";
import { tempPauseSchema } from "../schemas";

const FEEDBACK_HEADERS = {
  "cache-control": "no-store",
  ...PUBLIC_JSON_HEADERS,
};

/**
 * Anonymous temp-pause counter.
 * `domain` and `pageType` are validated then discarded. Only the rule pair
 * and the 16-hex day bucket are stored.
 */
export function registerFeedbackRoutes(app: Hono<AppEnv>): void {
  app.options("/v1/feedback/temp-pause", (c) => preflight(c, "POST, OPTIONS"));
  app.post("/v1/feedback/temp-pause", async (c) => {
    const payload = await readJson(c);
    const parsed = tempPauseSchema.safeParse(payload);
    if (!parsed.success) return rejectPayload(c, FEEDBACK_HEADERS);
    const result = await c.get("storage").recordTempPause({
      ruleId: parsed.data.ruleId,
      ruleVersion: parsed.data.ruleVersion,
      dayBucket: parsed.data.dayBucket.toLowerCase(),
      nowMs: c.get("now")(),
    });
    return json(c, {
      ok: true,
      uniqueBuckets: result.uniqueCount,
      degraded: result.degraded,
    }, 200, FEEDBACK_HEADERS);
  });
}
