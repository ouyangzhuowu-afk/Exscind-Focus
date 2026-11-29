import type { Hono } from "hono";
import type { AppEnv } from "../context";
import { parseCreemCheckoutApiPayload, resolveCreemProduct } from "../domain/creem";
import { DAY_MS } from "../domain/time";
import {
  newCnLicenseKey,
  parseZpayOrderQueryPayload,
  ZPAY_CATALOG,
} from "../domain/zpay";
import { json, LICENSE_JSON_HEADERS, preflight, readJson, rejectPayload } from "../http";
import { creemRedeemSchema, zpayRedeemSchema } from "../schemas";

const redeemHeaders = { ...LICENSE_JSON_HEADERS };

function redeemJson(
  c: Parameters<typeof json>[0],
  body: unknown,
  status: 200 | 400 | 403 | 404 | 409 | 502 | 503,
): Response {
  return json(c, body, status, redeemHeaders);
}

/**
 * Verifies paid ZPAY orders (with active upstream reconciliation) and provides a
 * checkout_id fallback lookup for Creem orders if a webhook arrives slightly later.
 */
export function registerRedeemRoutes(app: Hono<AppEnv>): void {
  app.options("/v1/redeem/zpay", (c) => preflight(c, "POST, OPTIONS", redeemHeaders));
  app.options("/v1/redeem/creem", (c) => preflight(c, "POST, OPTIONS", redeemHeaders));

  app.post("/v1/redeem/zpay", async (c) => {
    const parsed = zpayRedeemSchema.safeParse(await readJson(c));
    if (!parsed.success) return rejectPayload(c, redeemHeaders);

    const orderId = parsed.data.orderId;
    const storage = c.get("storage");
    const order = await storage.getZpayOrder(orderId);
    if (!order) {
      return redeemJson(c, { ok: false, errorCode: "ORDER_NOT_FOUND" }, 404);
    }
    if (order.status === "refunded") {
      return redeemJson(c, { ok: false, errorCode: "LICENSE_REVOKED" }, 403);
    }
    if (order.status === "paid" && order.issuedLicenseKey) {
      const license = await storage.getLicense(order.issuedLicenseKey);
      if ((license?.revokedAtMs ?? null) !== null) {
        return redeemJson(c, { ok: false, errorCode: "LICENSE_REVOKED" }, 403);
      }
      return redeemJson(
        c,
        {
          ok: true,
          licenseKey: order.issuedLicenseKey,
          planCode: order.planCode,
          expiresAtMs: license?.expiresAtMs ?? null,
          region: "cn",
          orderId: order.outTradeNo,
          idempotent: true,
        },
        200,
      );
    }

    const pid = c.get("zpayPid").trim();
    const key = c.get("zpayKey").trim();
    if (pid.length === 0 || key.length === 0) {
      return redeemJson(c, { ok: false, errorCode: "REDEEM_NOT_CONFIGURED" }, 503);
    }

    const zpayFetch = c.get("zpayFetch");
    const gateway = c.get("zpayGatewayUrl");
    let upstreamRes: Response;
    let payload: unknown;
    try {
      const url = `${gateway}/api.php?act=order&pid=${encodeURIComponent(pid)}&key=${encodeURIComponent(key)}&out_trade_no=${encodeURIComponent(order.outTradeNo)}`;
      upstreamRes = await zpayFetch(url, { method: "GET" });
      if (upstreamRes.status >= 500 || upstreamRes.status === 401 || upstreamRes.status === 403) {
        return redeemJson(c, { ok: false, errorCode: "UPSTREAM_UNAVAILABLE" }, 502);
      }
      payload = await upstreamRes.json();
    } catch {
      return redeemJson(c, { ok: false, errorCode: "UPSTREAM_UNAVAILABLE" }, 502);
    }

    const detail = parseZpayOrderQueryPayload(payload);
    if (!detail.found || !detail.paid) {
      return redeemJson(c, { ok: false, errorCode: "ORDER_NOT_PAID" }, 409);
    }
    if (
      (detail.outTradeNo !== null && detail.outTradeNo !== order.outTradeNo) ||
      (detail.pid !== null && detail.pid !== pid) ||
      detail.moneyFen !== order.amountFen
    ) {
      return redeemJson(c, { ok: false, errorCode: "ORDER_MISMATCH" }, 409);
    }

    const nowMs = c.get("now")();
    const spec = ZPAY_CATALOG[order.planCode];
    const expiresAtMs = spec.durationDays === null ? null : nowMs + spec.durationDays * DAY_MS;

    const fulfilled = await storage.fulfillZpayOrder({
      outTradeNo: order.outTradeNo,
      tradeNo: detail.tradeNo,
      licenseKey: newCnLicenseKey(),
      offer: spec.offer,
      expiresAtMs,
      nowMs,
    });
    if (!fulfilled.ok) {
      return redeemJson(
        c,
        { ok: false, errorCode: fulfilled.errorCode },
        fulfilled.errorCode === "LICENSE_REVOKED" ? 403 : 404,
      );
    }

    return redeemJson(
      c,
      {
        ok: true,
        licenseKey: fulfilled.licenseKey,
        planCode: fulfilled.planCode,
        expiresAtMs: fulfilled.expiresAtMs,
        region: "cn",
        orderId: fulfilled.outTradeNo,
        idempotent: fulfilled.idempotent,
      },
      200,
    );
  });

  app.post("/v1/redeem/creem", async (c) => {
    const parsed = creemRedeemSchema.safeParse(await readJson(c));
    if (!parsed.success) return rejectPayload(c, redeemHeaders);

    const checkoutId = parsed.data.checkoutId;
    const storage = c.get("storage");
    const existing = await storage.findCreemOrdersByCheckout(checkoutId);
    if (existing.length > 0) {
      const first = existing[0]!;
      const license = await storage.getLicense(first.licenseKey);
      if (first.status === "revoked" || (license?.revokedAtMs ?? null) !== null) {
        return redeemJson(c, { ok: false, errorCode: "LICENSE_REVOKED" }, 403);
      }
      return redeemJson(
        c,
        {
          ok: true,
          licenseKey: first.licenseKey,
          licenseKeys: existing.map((row) => row.licenseKey),
          planCode: first.planCode,
          expiresAtMs: license?.expiresAtMs ?? null,
          region: "global",
          idempotent: true,
        },
        200,
      );
    }

    const apiKey = c.get("creemApiKey").trim();
    if (apiKey.length === 0) {
      return redeemJson(c, { ok: false, errorCode: "REDEEM_NOT_CONFIGURED" }, 503);
    }

    const creemFetch = c.get("creemFetch");
    const apiBase = c.get("creemApiBaseUrl");
    let upstreamRes: Response;
    let payload: unknown;
    try {
      const url = `${apiBase}/v1/checkouts?checkout_id=${encodeURIComponent(checkoutId)}`;
      upstreamRes = await creemFetch(url, {
        method: "GET",
        headers: { "x-api-key": apiKey },
      });
      if (upstreamRes.status === 404) {
        return redeemJson(c, { ok: false, errorCode: "ORDER_NOT_FOUND" }, 404);
      }
      if (upstreamRes.status >= 500 || upstreamRes.status === 401 || upstreamRes.status === 403) {
        return redeemJson(c, { ok: false, errorCode: "UPSTREAM_UNAVAILABLE" }, 502);
      }
      payload = await upstreamRes.json();
    } catch {
      return redeemJson(c, { ok: false, errorCode: "UPSTREAM_UNAVAILABLE" }, 502);
    }

    const detail = parseCreemCheckoutApiPayload(payload);
    if (!detail) {
      return redeemJson(c, { ok: false, errorCode: "ORDER_NOT_FOUND" }, 404);
    }
    if (detail.refunded) {
      return redeemJson(c, { ok: false, errorCode: "LICENSE_REVOKED" }, 403);
    }
    if (!detail.paid) {
      return redeemJson(c, { ok: false, errorCode: "ORDER_NOT_PAID" }, 409);
    }

    const spec = resolveCreemProduct(detail.productId, c.get("creemProducts"));
    if (!spec || detail.licenseKeys.length === 0) {
      return redeemJson(c, { ok: false, errorCode: "ORDER_MISMATCH" }, 409);
    }

    const nowMs = c.get("now")();
    const expiresAtMs =
      spec.fallbackDurationDays === null
        ? null
        : detail.periodEndMs ?? nowMs + spec.fallbackDurationDays * DAY_MS;

    await storage.upsertCreemCheckout({
      orderId: detail.orderId,
      checkoutId: detail.checkoutId,
      subscriptionId: detail.subscriptionId,
      productId: detail.productId!,
      planCode: spec.planCode,
      offer: spec.offer,
      licenseKeys: detail.licenseKeys,
      expiresAtMs,
      nowMs,
    });

    return redeemJson(
      c,
      {
        ok: true,
        licenseKey: detail.licenseKeys[0],
        licenseKeys: detail.licenseKeys,
        planCode: spec.planCode,
        expiresAtMs,
        region: "global",
        idempotent: false,
      },
      200,
    );
  });
}
