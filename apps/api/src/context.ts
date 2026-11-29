import type { CreemProductMap } from "./domain/creem";
import type { ZpayChannel } from "./domain/zpay";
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
    zpayPid: string;
    zpayKey: string;
    zpayGatewayUrl: string;
    zpayCid: string;
    zpayChannels: readonly ZpayChannel[];
    zpayFetch: typeof fetch;
    apiPublicBaseUrl: string;
    webPublicBaseUrl: string;
  };
};
