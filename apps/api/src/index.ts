import { createApp } from "./app";
import { billingEnabledFromEnv, type Env } from "./env";
import { createCloudflareStorage } from "./storage/cloudflare";

export { createApp } from "./app";
export type { CreateAppOptions } from "./app";
export type { Env } from "./env";
export { createMemoryStorage } from "./storage/memory";

const worker: ExportedHandler<Env> = {
  fetch(request, env) {
    const secret = env.LEMONSQUEEZY_WEBHOOK_SECRET;
    const feedbackWebhook = env.FEEDBACK_WEBHOOK_URL;
    const app = createApp({
      storage: createCloudflareStorage(env),
      billingEnabled: billingEnabledFromEnv(env.BILLING_ENABLED),
      ...(secret !== undefined && secret.length > 0 ? { webhookSecret: secret } : {}),
      ...(feedbackWebhook !== undefined && feedbackWebhook.length > 0
        ? { feedbackWebhookUrl: feedbackWebhook }
        : {}),
    });
    return app.fetch(request);
  },
};

export default worker;
