import type { Hono } from "hono";
import type { AppEnv } from "../context";
import { json, LICENSE_JSON_HEADERS, preflight, readJson, rejectPayload } from "../http";
import { mianbaoduoRedeemSchema } from "../schemas";

const MIANBAODUO_ORDER_DETAIL_URL = "https://mbd.pub/api/order-detail";
const redeemHeaders = { ...LICENSE_JSON_HEADERS };

function redeemJson(
  c: Parameters<typeof json>[0],
  body: unknown,
  status: 200 | 400 | 404 | 409 | 502 | 503,
): Response {
  return json(c, body, status, redeemHeaders);
}

interface MianbaoduoOrderDetail {
  state: unknown;
  amountYuan: number;
  productName: string;
  urlKey: string;
  refunded: boolean;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function isPaidState(state: unknown): boolean {
  return state === "success" || state === 1 || state === "1";
}

function isRefundedOrder(result: Record<string, unknown>): boolean {
  if (result["refunded"] === true) return true;
  const refundState = result["refund_state"];
  if (typeof refundState === "number" && refundState > 0) return true;
  if (typeof refundState === "string" && refundState.trim().length > 0 && refundState !== "0") {
    return true;
  }
  return false;
}

function parseOrderDetail(payload: unknown): {
  found: boolean;
  detail?: MianbaoduoOrderDetail;
} {
  const root = asRecord(payload);
  if (!root || root["code"] !== 200) return { found: false };
  const result = asRecord(root["result"]);
  if (!result) return { found: false };
  const rawAmount = result["orderamount"] ?? result["amount"] ?? 0;
  const amountYuan = Number(rawAmount);
  const productName = typeof result["product_name"] === "string" ? result["product_name"] : "";
  const urlKey =
    typeof result["urlkey"] === "string"
      ? result["urlkey"]
      : typeof result["product_url_key"] === "string"
        ? result["product_url_key"]
        : "";
  return {
    found: true,
    detail: {
      state: result["state"],
      amountYuan: Number.isFinite(amountYuan) ? amountYuan : 0,
      productName,
      urlKey,
      refunded: isRefundedOrder(result),
    },
  };
}

function matchesProduct(detail: MianbaoduoOrderDetail, match: string): boolean {
  const trimmed = match.trim().toLowerCase();
  if (trimmed.length === 0) return true;
  return (
    detail.urlKey.toLowerCase() === trimmed ||
    detail.productName.toLowerCase().includes(trimmed)
  );
}

/**
 * Verifies a paid Mianbaoduo order via `mbd.pub/api/order-detail` and atomically
 * assigns one unused CN Pro buyout license key in storage.
 */
export function registerRedeemRoutes(app: Hono<AppEnv>): void {
  app.options("/v1/redeem/mianbaoduo", (c) => preflight(c, "POST, OPTIONS", redeemHeaders));

  app.post("/v1/redeem/mianbaoduo", async (c) => {
    const parsed = mianbaoduoRedeemSchema.safeParse(await readJson(c));
    if (!parsed.success) return rejectPayload(c, redeemHeaders);

    const developerKey = c.get("mianbaoduoDeveloperKey").trim();
    if (developerKey.length === 0) {
      return redeemJson(c, { ok: false, errorCode: "REDEEM_NOT_CONFIGURED" }, 503);
    }

    const orderId = parsed.data.orderId;
    const upstreamFetch = c.get("mianbaoduoFetch");
    let upstreamRes: Response;
    let payload: unknown;
    try {
      const url = `${MIANBAODUO_ORDER_DETAIL_URL}?order_id=${encodeURIComponent(orderId)}`;
      upstreamRes = await upstreamFetch(url, {
        method: "GET",
        headers: { "x-token": developerKey },
      });
      if (upstreamRes.status >= 500 || upstreamRes.status === 401 || upstreamRes.status === 403) {
        return redeemJson(c, { ok: false, errorCode: "UPSTREAM_UNAVAILABLE" }, 502);
      }
      payload = await upstreamRes.json();
    } catch {
      return redeemJson(c, { ok: false, errorCode: "UPSTREAM_UNAVAILABLE" }, 502);
    }

    const parsedOrder = parseOrderDetail(payload);
    if (!parsedOrder.found || !parsedOrder.detail) {
      return redeemJson(c, { ok: false, errorCode: "ORDER_NOT_FOUND" }, 404);
    }

    const { detail } = parsedOrder;
    if (detail.refunded || !isPaidState(detail.state)) {
      return redeemJson(c, { ok: false, errorCode: "ORDER_NOT_PAID" }, 409);
    }

    const minAmountYuan = c.get("mianbaoduoMinAmountYuan");
    const productMatch = c.get("mianbaoduoProductMatch");
    if (detail.amountYuan < minAmountYuan || !matchesProduct(detail, productMatch)) {
      return redeemJson(c, { ok: false, errorCode: "ORDER_MISMATCH" }, 409);
    }

    const redeemed = await c.get("storage").redeemMianbaoduoOrder({
      orderId,
      amountFen: Math.round(detail.amountYuan * 100),
      productName: detail.productName,
      nowMs: c.get("now")(),
    });
    if (!redeemed.ok) {
      return redeemJson(c, { ok: false, errorCode: redeemed.errorCode }, 503);
    }

    return redeemJson(
      c,
      {
        ok: true,
        licenseKey: redeemed.licenseKey,
        region: "cn",
        idempotent: redeemed.idempotent,
      },
      200,
    );
  });
}
