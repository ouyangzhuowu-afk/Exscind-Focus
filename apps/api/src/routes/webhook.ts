import type { Context, Hono } from "hono";
import type { AppEnv } from "../context";
import { parseCreemWebhookEvent, resolveCreemProduct } from "../domain/creem";
import { verifyHmacSha256 } from "../domain/signature";
import { DAY_MS } from "../domain/time";
import {
  newCnLicenseKey,
  parseMoneyFen,
  verifyZpaySign,
  ZPAY_CATALOG,
} from "../domain/zpay";
import { json, rejectPayload } from "../http";

const MAX_WEBHOOK_CHARS = 16_384;

async function readZpayParams(c: Context<AppEnv>): Promise<Record<string, string> | null> {
  const params: Record<string, string> = {};
  for (const [k, v] of new URL(c.req.url).searchParams.entries()) {
    params[k] = v;
  }
  if (c.req.method === "GET") return params;

  const raw = await c.req.text();
  if (raw.length > MAX_WEBHOOK_CHARS) return null;
  const contentType = (c.req.header("content-type") ?? "").toLowerCase();
  if (contentType.includes("application/json")) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return null;
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === "string" || typeof v === "number") params[k] = String(v);
      }
      return params;
    } catch {
      return null;
    }
  }
  const form = new URLSearchParams(raw);
  for (const [k, v] of form.entries()) {
    params[k] = v;
  }
  return params;
}

async function handleZpayWebhook(c: Context<AppEnv>): Promise<Response> {
  const pid = c.get("zpayPid").trim();
  const key = c.get("zpayKey").trim();
  if (pid.length === 0 || key.length === 0) {
    return c.text("fail", 503);
  }

  const params = await readZpayParams(c);
  if (!params) return c.text("fail", 400);

  if (!verifyZpaySign(params, key)) {
    return c.text("fail", 401);
  }
  if (params["pid"] !== undefined && params["pid"].trim() !== pid) {
    return c.text("fail", 401);
  }
  if (params["trade_status"] !== "TRADE_SUCCESS") {
    return c.text("fail", 400);
  }

  const outTradeNo = (params["out_trade_no"] ?? "").trim();
  if (outTradeNo.length === 0) {
    return c.text("fail", 400);
  }

  const storage = c.get("storage");
  const order = await storage.getZpayOrder(outTradeNo);
  if (!order) {
    return c.text("fail", 404);
  }

  const paidFen = parseMoneyFen(params["money"]);
  if (paidFen === null || paidFen !== order.amountFen) {
    return c.text("fail", 409);
  }

  const nowMs = c.get("now")();
  const spec = ZPAY_CATALOG[order.planCode];
  const expiresAtMs = spec.durationDays === null ? null : nowMs + spec.durationDays * DAY_MS;

  const fulfilled = await storage.fulfillZpayOrder({
    outTradeNo: order.outTradeNo,
    tradeNo: (params["trade_no"] ?? "").trim() || null,
    licenseKey: newCnLicenseKey(),
    offer: spec.offer,
    expiresAtMs,
    nowMs,
  });
  if (!fulfilled.ok && fulfilled.errorCode === "ORDER_NOT_FOUND") {
    return c.text("fail", 404);
  }
  return c.text("success", 200);
}

export function registerWebhookRoutes(app: Hono<AppEnv>): void {
  app.get("/v1/webhooks/zpay", handleZpayWebhook);
  app.post("/v1/webhooks/zpay", handleZpayWebhook);

  app.post("/v1/webhooks/creem", async (c) => {
    const secret = c.get("creemWebhookSecret").trim();
    if (secret.length === 0) {
      return json(c, { code: "BILLING_NOT_ACTIVE" }, 503);
    }

    const raw = await c.req.text();
    if (raw.length > MAX_WEBHOOK_CHARS) return rejectPayload(c);

    const signed = await verifyHmacSha256(
      secret,
      raw,
      c.req.header("creem-signature"),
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

    const event = parseCreemWebhookEvent(payload);
    if (!event) return rejectPayload(c);

    if (
      c.get("environment") === "production" &&
      !c.get("creemAllowTestEvents") &&
      event.mode === "test"
    ) {
      return json(c, { ok: false, errorCode: "TEST_EVENT_REJECTED" }, 422);
    }

    const nowMs = c.get("now")();
    const storage = c.get("storage");

    if (event.eventType === "checkout.completed") {
      const spec = resolveCreemProduct(event.productId, c.get("creemProducts"));
      if (!spec) {
        return json(c, { ok: false, errorCode: "UNSUPPORTED_PRODUCT" }, 422);
      }
      if (event.licenseKeys.length === 0) {
        return json(c, { ok: false, errorCode: "MISSING_LICENSE_KEY" }, 422);
      }

      const claimed = await storage.claimCreemWebhookEvent({
        eventId: event.id,
        eventType: event.eventType,
        nowMs,
      });
      if (!claimed) {
        return json(c, { ok: true, handled: event.eventType, idempotent: true }, 200);
      }

      const expiresAtMs =
        spec.fallbackDurationDays === null
          ? null
          : event.periodEndMs ?? nowMs + spec.fallbackDurationDays * DAY_MS;
      const checkoutId = event.checkoutId ?? event.id;
      const orderId = event.orderId ?? checkoutId;

      const { keysSynced } = await storage.upsertCreemCheckout({
        orderId,
        checkoutId,
        subscriptionId: event.subscriptionId,
        productId: event.productId!,
        planCode: spec.planCode,
        offer: spec.offer,
        licenseKeys: event.licenseKeys,
        expiresAtMs,
        nowMs,
      });
      return json(
        c,
        { ok: true, handled: event.eventType, keysSynced, idempotent: false },
        200,
      );
    }

    if (
      event.eventType === "subscription.paid" ||
      event.eventType === "subscription.canceled" ||
      event.eventType === "subscription.expired"
    ) {
      if (!event.subscriptionId) return rejectPayload(c);
      const claimed = await storage.claimCreemWebhookEvent({
        eventId: event.id,
        eventType: event.eventType,
        nowMs,
      });
      if (!claimed) {
        return json(c, { ok: true, handled: event.eventType, idempotent: true }, 200);
      }

      const action =
        event.eventType === "subscription.paid"
          ? "paid"
          : event.eventType === "subscription.canceled"
            ? "canceled"
            : "expired";
      const { updated } = await storage.updateCreemSubscription({
        subscriptionId: event.subscriptionId,
        action,
        expiresAtMs:
          action === "paid"
            ? event.periodEndMs
            : action === "canceled"
              ? event.periodEndMs ?? nowMs
              : nowMs,
        nowMs,
      });
      return json(
        c,
        { ok: true, handled: event.eventType, updated, idempotent: false },
        200,
      );
    }

    if (event.eventType === "refund.created" || event.eventType === "dispute.created") {
      if (!event.orderId && !event.checkoutId && !event.subscriptionId) {
        return rejectPayload(c);
      }
      const claimed = await storage.claimCreemWebhookEvent({
        eventId: event.id,
        eventType: event.eventType,
        nowMs,
      });
      if (!claimed) {
        return json(c, { ok: true, handled: event.eventType, idempotent: true }, 200);
      }
      const { revoked } = await storage.revokeCreemOrder({
        orderId: event.orderId,
        checkoutId: event.checkoutId,
        subscriptionId: event.subscriptionId,
        nowMs,
      });
      return json(
        c,
        { ok: true, handled: event.eventType, revoked, idempotent: false },
        200,
      );
    }

    return json(c, { ok: true, ignored: true }, 200);
  });
}
