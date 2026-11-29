import { createApp } from "./app";
import { parseEnabledZpayChannels } from "./domain/zpay";
import {
  DEFAULT_API_PUBLIC_BASE_URL,
  DEFAULT_WEB_PUBLIC_BASE_URL,
  DEFAULT_ZPAY_GATEWAY_URL,
  billingEnabledFromEnv,
  creemAllowTestEventsFromEnv,
  creemApiBaseUrlFromEnv,
  creemProductMapFromEnv,
  publicOriginFromEnv,
  type Env,
} from "./env";
import { createCloudflareStorage } from "./storage/cloudflare";

export { createApp } from "./app";
export type { CreateAppOptions } from "./app";
export type { Env } from "./env";
export { createMemoryStorage } from "./storage/memory";

const worker: ExportedHandler<Env> = {
  fetch(request, env) {
    const creemWebhookSecret = env.CREEM_WEBHOOK_SECRET;
    const creemApiKey = env.CREEM_API_KEY;
    const feedbackWebhook = env.FEEDBACK_WEBHOOK_URL;
    const zpayPid = env.ZPAY_PID;
    const zpayKey = env.ZPAY_KEY;
    const zpayCid = env.ZPAY_CID;
    const app = createApp({
      storage: createCloudflareStorage(env),
      environment: env.ENVIRONMENT ?? "development",
      billingEnabled: billingEnabledFromEnv(env.BILLING_ENABLED),
      creemApiBaseUrl: creemApiBaseUrlFromEnv(env.CREEM_API_BASE_URL),
      creemAllowTestEvents: creemAllowTestEventsFromEnv(env.CREEM_ALLOW_TEST_EVENTS),
      creemProducts: creemProductMapFromEnv(env),
      zpayGatewayUrl: publicOriginFromEnv(env.ZPAY_GATEWAY_URL, DEFAULT_ZPAY_GATEWAY_URL),
      zpayChannels: parseEnabledZpayChannels(env.ZPAY_CHANNELS),
      apiPublicBaseUrl: publicOriginFromEnv(env.API_PUBLIC_BASE_URL, DEFAULT_API_PUBLIC_BASE_URL),
      webPublicBaseUrl: publicOriginFromEnv(env.WEB_PUBLIC_BASE_URL, DEFAULT_WEB_PUBLIC_BASE_URL),
      ...(creemWebhookSecret !== undefined && creemWebhookSecret.length > 0
        ? { creemWebhookSecret }
        : {}),
      ...(creemApiKey !== undefined && creemApiKey.length > 0 ? { creemApiKey } : {}),
      ...(feedbackWebhook !== undefined && feedbackWebhook.length > 0
        ? { feedbackWebhookUrl: feedbackWebhook }
        : {}),
      ...(zpayPid !== undefined && zpayPid.length > 0 ? { zpayPid } : {}),
      ...(zpayKey !== undefined && zpayKey.length > 0 ? { zpayKey } : {}),
      ...(zpayCid !== undefined && zpayCid.length > 0 ? { zpayCid } : {}),
    });
    return app.fetch(request);
  },
};

export default worker;
