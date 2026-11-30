import type { Hono } from "hono";
import type { AppEnv } from "../context";
import { manifestRuleIds } from "../domain/manifest";
import { utcDate } from "../domain/time";
import { json, preflight, PUBLIC_JSON_HEADERS, readJson, rejectPayload } from "../http";
import { tempPauseSchema, userFeedbackSchema } from "../schemas";

const FEEDBACK_HEADERS = {
  "cache-control": "no-store",
  ...PUBLIC_JSON_HEADERS,
};

/**
 * Anonymous temp-pause counter.
 * `domain` and `pageType` are validated then discarded. Only the rule pair
 * and the 16-hex day bucket are stored. The client IP is hashed with the
 * UTC day salt and never written.
 */
export function registerFeedbackRoutes(app: Hono<AppEnv>): void {
  app.options("/v1/feedback/temp-pause", (c) => preflight(c, "POST, OPTIONS"));
  app.post("/v1/feedback/temp-pause", async (c) => {
    const payload = await readJson(c);
    const parsed = tempPauseSchema.safeParse(payload);
    if (!parsed.success) return rejectPayload(c, FEEDBACK_HEADERS);
    const storage = c.get("storage");
    const manifest = await storage.getManifest();
    if (!manifestRuleIds(manifest).has(parsed.data.ruleId)) {
      return json(c, { ok: false, errorCode: "INVALID_PAYLOAD" }, 400, FEEDBACK_HEADERS);
    }
    const nowMs = c.get("now")();
    const dailySalt = utcDate(nowMs);
    const clientIp = c.req.header("cf-connecting-ip") ?? "";
    const voterHash = await feedbackVoteHash({
      dailySalt,
      clientIp,
      ruleId: parsed.data.ruleId,
      ruleVersion: parsed.data.ruleVersion,
    });
    const ipHash = await feedbackIpHash(dailySalt, clientIp);
    const result = await storage.recordTempPause({
      ruleId: parsed.data.ruleId,
      ruleVersion: parsed.data.ruleVersion,
      dayBucket: parsed.data.dayBucket.toLowerCase(),
      nowMs,
      voterHash,
      ipHash,
    });
    if (!result.ok) {
      return json(c, { ok: false, errorCode: result.errorCode }, 429, FEEDBACK_HEADERS);
    }
    return json(c, {
      ok: true,
      uniqueBuckets: result.uniqueCount,
      degraded: result.degraded,
    }, 200, FEEDBACK_HEADERS);
  });

  app.options("/v1/feedback/report", (c) => preflight(c, "POST, OPTIONS"));
  app.post("/v1/feedback/report", async (c) => {
    const payload = await readJson(c);
    const parsed = userFeedbackSchema.safeParse(payload);
    if (!parsed.success) return rejectPayload(c, FEEDBACK_HEADERS);
    const storage = c.get("storage");
    const nowMs = c.get("now")();
    const dailySalt = utcDate(nowMs);
    const clientIp = c.req.header("cf-connecting-ip") ?? "";
    const ipHash = await feedbackIpHash(dailySalt, clientIp);
    const result = await storage.recordUserFeedback({
      kind: parsed.data.kind,
      site: parsed.data.site,
      route: parsed.data.route,
      message: parsed.data.message,
      extensionVersion: parsed.data.extensionVersion,
      clientSurface: parsed.data.clientSurface,
      ipHash,
      nowMs,
    });
    if (!result.ok) {
      return json(c, { ok: false, errorCode: result.errorCode }, 429, FEEDBACK_HEADERS);
    }
    const webhookUrl = c.get("feedbackWebhookUrl");
    if (webhookUrl.startsWith("https://")) {
      void fetch(webhookUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          msg_type: "text",
          content: {
            text: `[Exscind Focus ${parsed.data.kind}] (${parsed.data.site}/${parsed.data.route} · v${parsed.data.extensionVersion} · ${parsed.data.clientSurface})\n${parsed.data.message}\n# ${result.id}`,
          },
          report: { id: result.id, ...parsed.data },
        }),
      }).catch(() => undefined);
    }
    return json(c, { ok: true, id: result.id }, 200, FEEDBACK_HEADERS);
  });
}

/** SHA-256(dailySalt + clientIp + ruleId + ruleVersion), hex encoded. */
export async function feedbackVoteHash(input: {
  dailySalt: string;
  clientIp: string;
  ruleId: string;
  ruleVersion: string;
}): Promise<string> {
  return sha256Hex(input.dailySalt + input.clientIp + input.ruleId + input.ruleVersion);
}

/** SHA-256(dailySalt + clientIp), hex encoded. Used only as a short-window key. */
export async function feedbackIpHash(dailySalt: string, clientIp: string): Promise<string> {
  return sha256Hex(dailySalt + clientIp);
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  let hex = "";
  for (const byte of new Uint8Array(digest)) {
    hex += byte.toString(16).padStart(2, "0");
  }
  return hex;
}
