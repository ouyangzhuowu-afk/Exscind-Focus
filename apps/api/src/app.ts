import { Hono } from "hono";
import type { AppEnv } from "./context";
import { DEFAULT_MIANBAODUO_MIN_AMOUNT_YUAN } from "./env";
import { json, LICENSE_JSON_HEADERS } from "./http";
import { registerFeedbackRoutes } from "./routes/feedback";
import { registerLicenseRoutes } from "./routes/license";
import { registerManifestRoutes } from "./routes/manifest";
import { registerRedeemRoutes } from "./routes/redeem";
import { registerWebhookRoutes } from "./routes/webhook";
import type { Storage } from "./storage/types";

export interface CreateAppOptions {
  storage: Storage;
  now?: () => number;
  webhookSecret?: string;
  feedbackWebhookUrl?: string;
  mianbaoduoDeveloperKey?: string;
  mianbaoduoMinAmountYuan?: number;
  mianbaoduoProductMatch?: string;
  mianbaoduoFetch?: typeof fetch;
  /** Omitted or false closes license, redeem, and webhook routes. Tests pass true. */
  billingEnabled?: boolean;
}

function billingDormant(pathname: string): boolean {
  return (
    pathname.startsWith("/v1/license/") ||
    pathname.startsWith("/v1/redeem/") ||
    pathname.startsWith("/v1/webhooks/")
  );
}

export function createApp(options: CreateAppOptions): Hono<AppEnv> {
  const now = options.now ?? (() => Date.now());
  const webhookSecret = options.webhookSecret ?? "";
  const feedbackWebhookUrl = options.feedbackWebhookUrl ?? "";
  const mianbaoduoDeveloperKey = options.mianbaoduoDeveloperKey ?? "";
  const mianbaoduoMinAmountYuan =
    options.mianbaoduoMinAmountYuan ?? DEFAULT_MIANBAODUO_MIN_AMOUNT_YUAN;
  const mianbaoduoProductMatch = options.mianbaoduoProductMatch ?? "";
  const mianbaoduoFetch = options.mianbaoduoFetch ?? ((...args: Parameters<typeof fetch>) => fetch(...args));
  const billingEnabled = options.billingEnabled === true;
  const app = new Hono<AppEnv>();
  app.use("*", async (c, next) => {
    c.set("storage", options.storage);
    c.set("now", now);
    c.set("webhookSecret", webhookSecret);
    c.set("feedbackWebhookUrl", feedbackWebhookUrl);
    c.set("mianbaoduoDeveloperKey", mianbaoduoDeveloperKey);
    c.set("mianbaoduoMinAmountYuan", mianbaoduoMinAmountYuan);
    c.set("mianbaoduoProductMatch", mianbaoduoProductMatch);
    c.set("mianbaoduoFetch", mianbaoduoFetch);
    const pathname = new URL(c.req.url).pathname;
    if (!billingEnabled && billingDormant(pathname)) {
      if (
        c.req.method === "OPTIONS" &&
        (pathname.startsWith("/v1/license/") || pathname.startsWith("/v1/redeem/"))
      ) {
        await next();
        return;
      }
      if (pathname.startsWith("/v1/license/") || pathname.startsWith("/v1/redeem/")) {
        return c.json({ code: "BILLING_NOT_ACTIVE" }, 503, { ...LICENSE_JSON_HEADERS });
      }
      return c.json({ code: "BILLING_NOT_ACTIVE" }, 503);
    }
    await next();
  });
  registerManifestRoutes(app);
  registerFeedbackRoutes(app);
  registerLicenseRoutes(app);
  registerRedeemRoutes(app);
  registerWebhookRoutes(app);
  app.notFound((c) => json(c, { ok: false, errorCode: "NOT_FOUND" }, 404));
  return app;
}
