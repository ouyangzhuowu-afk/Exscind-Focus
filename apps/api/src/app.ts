import { Hono } from "hono";
import type { AppEnv } from "./context";
import type { CreemProductMap } from "./domain/creem";
import { parseEnabledZpayChannels, type ZpayChannel } from "./domain/zpay";
import {
  DEFAULT_API_PUBLIC_BASE_URL,
  DEFAULT_CREEM_API_BASE_URL,
  DEFAULT_WEB_PUBLIC_BASE_URL,
  DEFAULT_ZPAY_GATEWAY_URL,
} from "./env";
import { json, LICENSE_JSON_HEADERS } from "./http";
import { registerCheckoutRoutes } from "./routes/checkout";
import { registerFeedbackRoutes } from "./routes/feedback";
import { registerLicenseRoutes } from "./routes/license";
import { registerManifestRoutes } from "./routes/manifest";
import { registerRedeemRoutes } from "./routes/redeem";
import { registerWebhookRoutes } from "./routes/webhook";
import type { Storage } from "./storage/types";

export interface CreateAppOptions {
  storage: Storage;
  now?: () => number;
  environment?: string;
  creemWebhookSecret?: string;
  creemApiKey?: string;
  creemApiBaseUrl?: string;
  creemAllowTestEvents?: boolean;
  creemProducts?: CreemProductMap;
  creemFetch?: typeof fetch;
  feedbackWebhookUrl?: string;
  zpayPid?: string;
  zpayKey?: string;
  zpayGatewayUrl?: string;
  zpayCid?: string;
  zpayChannels?: readonly ZpayChannel[];
  zpayFetch?: typeof fetch;
  apiPublicBaseUrl?: string;
  webPublicBaseUrl?: string;
  /** Omitted or false closes checkout, license, redeem, and webhook routes. Tests pass true. */
  billingEnabled?: boolean;
}

function billingDormant(pathname: string): boolean {
  return (
    pathname.startsWith("/v1/checkout/") ||
    pathname.startsWith("/v1/license/") ||
    pathname.startsWith("/v1/redeem/") ||
    pathname.startsWith("/v1/webhooks/")
  );
}

export function createApp(options: CreateAppOptions): Hono<AppEnv> {
  const now = options.now ?? (() => Date.now());
  const environment = options.environment ?? "development";
  const creemWebhookSecret = options.creemWebhookSecret ?? "";
  const creemApiKey = options.creemApiKey ?? "";
  const creemApiBaseUrl = (options.creemApiBaseUrl ?? DEFAULT_CREEM_API_BASE_URL).replace(/\/+$/, "");
  const creemAllowTestEvents = options.creemAllowTestEvents === true;
  const creemProducts = options.creemProducts ?? {};
  const creemFetch = options.creemFetch ?? ((...args: Parameters<typeof fetch>) => fetch(...args));
  const feedbackWebhookUrl = options.feedbackWebhookUrl ?? "";
  const zpayPid = (options.zpayPid ?? "").trim();
  const zpayKey = (options.zpayKey ?? "").trim();
  const zpayGatewayUrl = (options.zpayGatewayUrl ?? DEFAULT_ZPAY_GATEWAY_URL).replace(/\/+$/, "");
  const zpayCid = (options.zpayCid ?? "").trim();
  const zpayChannels = options.zpayChannels ?? parseEnabledZpayChannels(undefined);
  const zpayFetch = options.zpayFetch ?? ((...args: Parameters<typeof fetch>) => fetch(...args));
  const apiPublicBaseUrl = (options.apiPublicBaseUrl ?? DEFAULT_API_PUBLIC_BASE_URL).replace(/\/+$/, "");
  const webPublicBaseUrl = (options.webPublicBaseUrl ?? DEFAULT_WEB_PUBLIC_BASE_URL).replace(/\/+$/, "");
  const billingEnabled = options.billingEnabled === true;
  const app = new Hono<AppEnv>();
  app.use("*", async (c, next) => {
    c.set("storage", options.storage);
    c.set("now", now);
    c.set("environment", environment);
    c.set("creemWebhookSecret", creemWebhookSecret);
    c.set("creemApiKey", creemApiKey);
    c.set("creemApiBaseUrl", creemApiBaseUrl);
    c.set("creemAllowTestEvents", creemAllowTestEvents);
    c.set("creemProducts", creemProducts);
    c.set("creemFetch", creemFetch);
    c.set("feedbackWebhookUrl", feedbackWebhookUrl);
    c.set("zpayPid", zpayPid);
    c.set("zpayKey", zpayKey);
    c.set("zpayGatewayUrl", zpayGatewayUrl);
    c.set("zpayCid", zpayCid);
    c.set("zpayChannels", zpayChannels);
    c.set("zpayFetch", zpayFetch);
    c.set("apiPublicBaseUrl", apiPublicBaseUrl);
    c.set("webPublicBaseUrl", webPublicBaseUrl);
    const pathname = new URL(c.req.url).pathname;
    if (!billingEnabled && billingDormant(pathname)) {
      if (
        c.req.method === "OPTIONS" &&
        (pathname.startsWith("/v1/checkout/") ||
          pathname.startsWith("/v1/license/") ||
          pathname.startsWith("/v1/redeem/"))
      ) {
        await next();
        return;
      }
      if (
        pathname.startsWith("/v1/checkout/") ||
        pathname.startsWith("/v1/license/") ||
        pathname.startsWith("/v1/redeem/")
      ) {
        return c.json({ code: "BILLING_NOT_ACTIVE" }, 503, { ...LICENSE_JSON_HEADERS });
      }
      return c.json({ code: "BILLING_NOT_ACTIVE" }, 503);
    }
    await next();
  });
  registerManifestRoutes(app);
  registerFeedbackRoutes(app);
  registerCheckoutRoutes(app);
  registerLicenseRoutes(app);
  registerRedeemRoutes(app);
  registerWebhookRoutes(app);
  app.notFound((c) => json(c, { ok: false, errorCode: "NOT_FOUND" }, 404));
  return app;
}
