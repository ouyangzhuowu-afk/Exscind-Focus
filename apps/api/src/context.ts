import type { CreemProductMap } from "./domain/creem";
import type { Storage } from "./storage/types";

export type AppEnv = {
  Variables: {
    storage: Storage;
    now: () => number;
    environment: string;
    creemWebhookSecret: string;
    creemApiKey: string;
    creemApiBaseUrl: string;
    creemAllowTestEvents: boolean;
    creemProducts: CreemProductMap;
    creemFetch: typeof fetch;
    feedbackWebhookUrl: string;
    mianbaoduoDeveloperKey: string;
    mianbaoduoMinAmountYuan: number;
    mianbaoduoProductMatch: string;
    mianbaoduoFetch: typeof fetch;
  };
};
