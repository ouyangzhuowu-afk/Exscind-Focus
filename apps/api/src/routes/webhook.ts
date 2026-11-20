import type { Hono } from "hono";
import type { AppEnv } from "../context";
import { isProPlusDiscountEligible } from "../domain/pricing";
import { verifyHmacSha256 } from "../domain/signature";
import type { GlobalUpgradeErrorCode } from "../domain/upgrade";
import { json, rejectPayload } from "../http";
import { isGlobalUpgradeOrder, lemonOrderSchema } from "../schemas";

const MAX_WEBHOOK_CHARS = 16_384;

function globalStatus(code: GlobalUpgradeErrorCode): 404 | 409 {
  switch (code) {
    case "INVALID_LICENSE":
      return 404;
    case "LICENSE_NOT_PRO":
    case "REGION_MISMATCH":
    case "LICENSE_NOT_ACTIVATED":
      return 409;
    default: {
      const exhaustive: never = code;
      return exhaustive;
    }
  }
}

export function registerWebhookRoutes(app: Hono<AppEnv>): void {
  app.post("/v1/webhooks/lemonsqueezy", async (c) => {
    const raw = await c.req.text();
    if (raw.length > MAX_WEBHOOK_CHARS) return rejectPayload(c);
    const signed = await verifyHmacSha256(
      c.get("webhookSecret"),
      raw,
      c.req.header("X-Signature"),
    );
    if (!signed) {
      return json(c, { ok: false, errorCode: "INVALID_SIGNATURE" }, 401);
    }

    let payload: unknown;
    try {
      payload = JSON.parse(raw);
    } catch {
      return rejectPayload(c);
    }
    const parsed = lemonOrderSchema.safeParse(payload);
    if (!parsed.success || !isGlobalUpgradeOrder(parsed.data)) {
      return json(c, { ok: false, errorCode: "UNSUPPORTED_ORDER" }, 422);
    }

    const result = await c.get("storage").upgradeGlobalLicense(
      parsed.data.meta.custom_data.license_key,
    );
    if (!result.ok) {
      return json(c, { ok: false, errorCode: result.errorCode }, globalStatus(result.errorCode));
    }
    return json(c, {
      ok: true,
      tier: result.tier,
      region: "global",
      proPlusDiscountEligible: isProPlusDiscountEligible(result.tier),
      idempotent: result.idempotent,
    }, 200);
  });
}
