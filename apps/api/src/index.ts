import { createApp } from "./app";
import {
  billingEnabledFromEnv,
  creemAllowTestEventsFromEnv,
  creemApiBaseUrlFromEnv,
  creemProductMapFromEnv,
  minAmountYuanFromEnv,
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
    const mianbaoduoKey = env.MIANBAODUO_DEVELOPER_KEY;
    const productMatch = env.MIANBAODUO_PRODUCT_MATCH;
    const app = createApp({
      storage: createCloudflareStorage(env),
      environment: env.ENVIRONMENT ?? "development",
      billingEnabled: billingEnabledFromEnv(env.BILLING_ENABLED),
      creemApiBaseUrl: creemApiBaseUrlFromEnv(env.CREEM_API_BASE_URL),
      creemAllowTestEvents: creemAllowTestEventsFromEnv(env.CREEM_ALLOW_TEST_EVENTS),
      creemProducts: creemProductMapFromEnv(env),
      mianbaoduoMinAmountYuan: minAmountYuanFromEnv(env.MIANBAODUO_MIN_AMOUNT_YUAN),
      ...(creemWebhookSecret !== undefined && creemWebhookSecret.length > 0
        ? { creemWebhookSecret }
        : {}),
      ...(creemApiKey !== undefined && creemApiKey.length > 0 ? { creemApiKey } : {}),
      ...(feedbackWebhook !== undefined && feedbackWebhook.length > 0
        ? { feedbackWebhookUrl: feedbackWebhook }
        : {}),
      ...(mianbaoduoKey !== undefined && mianbaoduoKey.length > 0
        ? { mianbaoduoDeveloperKey: mianbaoduoKey }
        : {}),
      ...(productMatch !== undefined && productMatch.length > 0
        ? { mianbaoduoProductMatch: productMatch }
        : {}),
    });
    return app.fetch(request);
  },
};

export default worker;
