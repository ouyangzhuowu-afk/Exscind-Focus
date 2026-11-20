import { Hono } from "hono";
import type { AppEnv } from "./context";
import { json } from "./http";
import { registerFeedbackRoutes } from "./routes/feedback";
import { registerLicenseRoutes } from "./routes/license";
import { registerManifestRoutes } from "./routes/manifest";
import { registerWebhookRoutes } from "./routes/webhook";
import type { Storage } from "./storage/types";

export interface CreateAppOptions {
  storage: Storage;
  now?: () => number;
  webhookSecret?: string;
}

export function createApp(options: CreateAppOptions): Hono<AppEnv> {
  const now = options.now ?? (() => Date.now());
  const webhookSecret = options.webhookSecret ?? "";
  const app = new Hono<AppEnv>();
  app.use("*", async (c, next) => {
    c.set("storage", options.storage);
    c.set("now", now);
    c.set("webhookSecret", webhookSecret);
    await next();
  });
  registerManifestRoutes(app);
  registerFeedbackRoutes(app);
  registerLicenseRoutes(app);
  registerWebhookRoutes(app);
  app.notFound((c) => json(c, { ok: false, errorCode: "NOT_FOUND" }, 404));
  return app;
}
