import type { Hono } from "hono";
import type { AppEnv } from "../context";
import { json, readJson, rejectPayload } from "../http";
import { tempPauseSchema } from "../schemas";

/**
 * Anonymous temp-pause counter.
 * `domain` and `pageType` are validated then discarded. Only the rule pair
 * and the 16-hex day bucket are stored.
 */
export function registerFeedbackRoutes(app: Hono<AppEnv>): void {
  app.post("/v1/feedback/temp-pause", async (c) => {
    const payload = await readJson(c);
    const parsed = tempPauseSchema.safeParse(payload);
    if (!parsed.success) return rejectPayload(c);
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
    }, 200);
  });
}
