import type { Storage } from "./storage/types";

export type AppEnv = {
  Variables: {
    storage: Storage;
    now: () => number;
    webhookSecret: string;
    feedbackWebhookUrl: string;
    mianbaoduoDeveloperKey: string;
    mianbaoduoMinAmountYuan: number;
    mianbaoduoProductMatch: string;
    mianbaoduoFetch: typeof fetch;
  };
};
