import type { Hono } from "hono";
import type { AppEnv } from "../context";
import { utcDate } from "../domain/time";
import {
  newZpayOutTradeNo,
  signZpayParams,
  ZPAY_CATALOG,
  ZPAY_ORDER_TTL_MS,
} from "../domain/zpay";
import { json, LICENSE_JSON_HEADERS, preflight, readJson, rejectPayload } from "../http";
import { zpayCheckoutSchema } from "../schemas";
import { feedbackIpHash } from "./feedback";

const checkoutHeaders = { ...LICENSE_JSON_HEADERS };

function checkoutJson(
  c: Parameters<typeof json>[0],
  body: unknown,
  status: 200 | 400 | 422 | 429 | 503,
): Response {
  return json(c, body, status, checkoutHeaders);
}

/** Creates signed ZPAY checkout form parameters for CN purchases. */
export function registerCheckoutRoutes(app: Hono<AppEnv>): void {
  app.options("/v1/checkout/zpay", (c) => preflight(c, "POST, OPTIONS", checkoutHeaders));

  app.post("/v1/checkout/zpay", async (c) => {
    const parsed = zpayCheckoutSchema.safeParse(await readJson(c));
    if (!parsed.success) return rejectPayload(c, checkoutHeaders);

    const pid = c.get("zpayPid").trim();
    const key = c.get("zpayKey").trim();
    if (pid.length === 0 || key.length === 0) {
      return checkoutJson(c, { ok: false, errorCode: "CHECKOUT_NOT_CONFIGURED" }, 503);
    }

    const { planCode, channel } = parsed.data;
    if (!c.get("zpayChannels").includes(channel)) {
      return checkoutJson(c, { ok: false, errorCode: "CHANNEL_UNAVAILABLE" }, 422);
    }

    const nowMs = c.get("now")();
    const clientIp = c.req.header("cf-connecting-ip") ?? "";
    const ipHash = await feedbackIpHash(utcDate(nowMs), clientIp);
    const spec = ZPAY_CATALOG[planCode];
    const outTradeNo = newZpayOutTradeNo(nowMs);
    const expiresAtMs = nowMs + ZPAY_ORDER_TTL_MS;

    const created = await c.get("storage").createZpayOrder({
      outTradeNo,
      channel,
      planCode,
      amountFen: spec.amountFen,
      money: spec.money,
      productName: spec.productName,
      ipHash,
      nowMs,
      expiresAtMs,
    });
    if (!created.ok) {
      return checkoutJson(c, { ok: false, errorCode: "RATE_LIMITED" }, 429);
    }

    const fields: Record<string, string> = {
      pid,
      type: channel,
      out_trade_no: outTradeNo,
      notify_url: `${c.get("apiPublicBaseUrl")}/v1/webhooks/zpay`,
      return_url: `${c.get("webPublicBaseUrl")}/redeem`,
      name: spec.productName,
      money: spec.money,
      param: planCode,
      sign_type: "MD5",
    };
    const cid = c.get("zpayCid").trim();
    if (cid.length > 0) {
      fields["cid"] = cid;
    }
    fields["sign"] = signZpayParams(fields, key);

    return checkoutJson(
      c,
      {
        ok: true,
        orderId: outTradeNo,
        planCode,
        channel,
        amountFen: spec.amountFen,
        money: spec.money,
        expiresAtMs,
        submitForm: {
          action: `${c.get("zpayGatewayUrl")}/submit.php`,
          method: "POST",
          fields,
        },
      },
      200,
    );
  });
}
