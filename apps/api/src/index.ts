import { createApp } from "./app";
import { billingEnabledFromEnv, minAmountYuanFromEnv, type Env } from "./env";
import { createCloudflareStorage } from "./storage/cloudflare";

export { createApp } from "./app";
export type { CreateAppOptions } from "./app";
export type { Env } from "./env";
export { createMemoryStorage } from "./storage/memory";

const worker: ExportedHandler<Env> = {
  fetch(request, env) {
    const secret = env.LEMONSQUEEZY_WEBHOOK_SECRET;
    const feedbackWebhook = env.FEEDBACK_WEBHOOK_URL;
    const mianbaoduoKey = env.MIANBAODUO_DEVELOPER_KEY;
    const productMatch = env.MIANBAODUO_PRODUCT_MATCH;
    const app = createApp({
      storage: createCloudflareStorage(env),
      billingEnabled: billingEnabledFromEnv(env.BILLING_ENABLED),
      mianbaoduoMinAmountYuan: minAmountYuanFromEnv(env.MIANBAODUO_MIN_AMOUNT_YUAN),
      ...(secret !== undefined && secret.length > 0 ? { webhookSecret: secret } : {}),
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
