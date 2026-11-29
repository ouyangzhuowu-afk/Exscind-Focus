export const DEFAULT_ORIGIN: string;
export const DEFAULT_INDEXNOW_KEY: string;
export const DEFAULT_INDEXNOW_ENDPOINT: string;

export interface IndexNowPayload {
  host: string;
  key: string;
  keyLocation: string;
  urlList: string[];
}

export function extractSitemapUrls(sitemapXml: string): string[];

export function buildIndexNowPayload(
  urls: readonly string[],
  options?: {
    origin?: string;
    key?: string;
  },
): IndexNowPayload;
