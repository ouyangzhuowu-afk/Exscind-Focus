import { describe, expect, it } from "vitest";
import { createApp } from "./app";
import { MemoryStorage } from "./storage/memory";
import { KEYS, T0, postJson, seedCatalog, send } from "./test/harness";

const ORDER_A = "3faa1cfd5a364d29a5d2aec8606a2fxa";
const ORDER_B = "9bcc1cfd5a364d29a5d2aec8606a2fxb";

function redeemHarness(options?: {
  billingEnabled?: boolean;
  developerKey?: string;
  minAmountYuan?: number;
  productMatch?: string;
  mianbaoduoFetch?: typeof fetch;
}) {
  const storage = new MemoryStorage();
  const app = createApp({
    storage,
    now: () => T0,
    billingEnabled: options?.billingEnabled ?? true,
    mianbaoduoDeveloperKey: options?.developerKey ?? "dev-key-123",
    ...(options?.minAmountYuan !== undefined
      ? { mianbaoduoMinAmountYuan: options.minAmountYuan }
      : {}),
    ...(options?.productMatch !== undefined
      ? { mianbaoduoProductMatch: options.productMatch }
      : {}),
    ...(options?.mianbaoduoFetch !== undefined
      ? { mianbaoduoFetch: options.mianbaoduoFetch }
      : {}),
  });
  return { storage, app };
}

function mockOrderFetch(responseBody: unknown, status = 200): typeof fetch {
  return async () =>
    new Response(JSON.stringify(responseBody), {
      status,
      headers: { "content-type": "application/json" },
    });
}

describe("Mianbaoduo automatic order redemption", () => {
  it("closes /v1/redeem/* with 503 BILLING_NOT_ACTIVE when billing is disabled", async () => {
    const { app } = redeemHarness({ billingEnabled: false });
    const preflight = await app.request("/v1/redeem/mianbaoduo", { method: "OPTIONS" });
    expect(preflight.status).toBe(204);
    expect(preflight.headers.get("access-control-allow-origin")).toBe("*");

    const res = await postJson(app, "/v1/redeem/mianbaoduo", { orderId: ORDER_A });
    expect(res.status).toBe(503);
    expect(res.body).toEqual({ code: "BILLING_NOT_ACTIVE" });
    expect(res.header("access-control-allow-origin")).toBe("*");
  });

  it("rejects malformed orderId payloads and missing developer key", async () => {
    const { app } = redeemHarness({ developerKey: "" });
    const bad = await postJson(app, "/v1/redeem/mianbaoduo", { orderId: "short" });
    expect(bad.status).toBe(400);
    expect(bad.body).toEqual({ ok: false, errorCode: "PAYLOAD_REJECTED" });

    const missingKey = await postJson(app, "/v1/redeem/mianbaoduo", { orderId: ORDER_A });
    expect(missingKey.status).toBe(503);
    expect(missingKey.body).toEqual({ ok: false, errorCode: "REDEEM_NOT_CONFIGURED" });
  });

  it("maps upstream failures, missing orders, unpaid/refunded orders, and mismatches", async () => {
    const down = redeemHarness({
      mianbaoduoFetch: async () => {
        throw new Error("network down");
      },
    });
    expect((await postJson(down.app, "/v1/redeem/mianbaoduo", { orderId: ORDER_A })).status).toBe(
      502,
    );

    const notFound = redeemHarness({
      mianbaoduoFetch: mockOrderFetch({ code: 400, result: {}, error_info: "无此订单" }, 400),
    });
    const nfRes = await postJson(notFound.app, "/v1/redeem/mianbaoduo", { orderId: ORDER_A });
    expect(nfRes.status).toBe(404);
    expect(nfRes.body).toEqual({ ok: false, errorCode: "ORDER_NOT_FOUND" });

    const unpaid = redeemHarness({
      mianbaoduoFetch: mockOrderFetch({
        code: 200,
        result: { state: "pending", orderamount: 99, product_name: "Exscind Pro" },
      }),
    });
    expect((await postJson(unpaid.app, "/v1/redeem/mianbaoduo", { orderId: ORDER_A })).body).toEqual({
      ok: false,
      errorCode: "ORDER_NOT_PAID",
    });

    const refunded = redeemHarness({
      mianbaoduoFetch: mockOrderFetch({
        code: 200,
        result: { state: "success", refunded: true, orderamount: 99, product_name: "Exscind Pro" },
      }),
    });
    expect(
      (await postJson(refunded.app, "/v1/redeem/mianbaoduo", { orderId: ORDER_A })).body,
    ).toEqual({
      ok: false,
      errorCode: "ORDER_NOT_PAID",
    });

    const lowAmount = redeemHarness({
      minAmountYuan: 99,
      mianbaoduoFetch: mockOrderFetch({
        code: 200,
        result: { state: "success", orderamount: 9.9, product_name: "Exscind Pro" },
      }),
    });
    const lowRes = await postJson(lowAmount.app, "/v1/redeem/mianbaoduo", { orderId: ORDER_A });
    expect(lowRes.status).toBe(409);
    expect(lowRes.body).toEqual({ ok: false, errorCode: "ORDER_MISMATCH" });

    const wrongProduct = redeemHarness({
      minAmountYuan: 99,
      productMatch: "Exscind",
      mianbaoduoFetch: mockOrderFetch({
        code: 200,
        result: { state: "success", orderamount: 99, product_name: "Other Tool", urlkey: "other" },
      }),
    });
    expect(
      (await postJson(wrongProduct.app, "/v1/redeem/mianbaoduo", { orderId: ORDER_A })).status,
    ).toBe(409);
  });

  it("assigns distinct CN Pro keys per paid order, stays idempotent, and handles stock exhaustion", async () => {
    const { app, storage } = redeemHarness({
      minAmountYuan: 99,
      productMatch: "Exscind",
      mianbaoduoFetch: async (url) => {
        const orderId = new URL(String(url)).searchParams.get("order_id");
        expect(orderId).toBeTruthy();
        return new Response(
          JSON.stringify({
            code: 200,
            result: {
              state: "success",
              orderamount: 99,
              product_name: "Exscind 剔刃 Pro 早鸟买断",
            },
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        );
      },
    });
    await seedCatalog(storage);

    const first = await postJson(app, "/v1/redeem/mianbaoduo", { orderId: ORDER_A });
    expect(first.status).toBe(200);
    expect(first.body).toEqual({
      ok: true,
      licenseKey: KEYS.cnEarly,
      region: "cn",
      idempotent: false,
    });

    const repeat = await postJson(app, "/v1/redeem/mianbaoduo", { orderId: ORDER_A });
    expect(repeat.status).toBe(200);
    expect(repeat.body).toEqual({
      ok: true,
      licenseKey: KEYS.cnEarly,
      region: "cn",
      idempotent: true,
    });

    const second = await postJson(app, "/v1/redeem/mianbaoduo", { orderId: ORDER_B });
    expect(second.status).toBe(200);
    expect(second.body).toEqual({
      ok: true,
      licenseKey: KEYS.cnPro,
      region: "cn",
      idempotent: false,
    });

    const third = await postJson(app, "/v1/redeem/mianbaoduo", {
      orderId: "7caa1cfd5a364d29a5d2aec8606a2fxc",
    });
    expect(third.status).toBe(200);
    expect(third.body).toEqual({
      ok: true,
      licenseKey: KEYS.cnIdle,
      region: "cn",
      idempotent: false,
    });

    const fourth = await postJson(app, "/v1/redeem/mianbaoduo", {
      orderId: "8daa1cfd5a364d29a5d2aec8606a2fxd",
    });
    expect(fourth.status).toBe(503);
    expect(fourth.body).toEqual({ ok: false, errorCode: "OUT_OF_STOCK" });

    const preflight = await send(app, "/v1/redeem/mianbaoduo", { method: "OPTIONS" });
    expect(preflight.status).toBe(204);
  });
});
