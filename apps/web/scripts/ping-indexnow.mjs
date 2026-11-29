/* global URL, console, process */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const DEFAULT_ORIGIN = "https://exscind.app";
export const DEFAULT_INDEXNOW_KEY = "exscind-indexnow-9c4e7a2b8f1d4036";
export const DEFAULT_INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";

export function extractSitemapUrls(sitemapXml) {
  const urls = new Set();
  const matches = String(sitemapXml).matchAll(/<loc>\s*([^<\s][^<]*?)\s*<\/loc>/gi);
  for (const match of matches) {
    const url = match[1]?.trim();
    if (url) urls.add(url);
  }
  return [...urls];
}

export function buildIndexNowPayload(
  urls,
  {
    origin = DEFAULT_ORIGIN,
    key = DEFAULT_INDEXNOW_KEY,
  } = {},
) {
  const parsed = new URL(origin);
  const cleanKey = key.trim();
  if (!cleanKey) {
    throw new Error("IndexNow key must not be empty");
  }
  return {
    host: parsed.host,
    key: cleanKey,
    keyLocation: `${parsed.origin}/${cleanKey}.txt`,
    urlList: [...urls],
  };
}

export async function submitIndexNow({
  sitemapPath,
  origin = DEFAULT_ORIGIN,
  key = process.env.INDEXNOW_KEY || DEFAULT_INDEXNOW_KEY,
  endpoint = process.env.INDEXNOW_ENDPOINT || DEFAULT_INDEXNOW_ENDPOINT,
  dryRun = false,
  fetchImpl = globalThis.fetch,
}) {
  const xml = readFileSync(sitemapPath, "utf8");
  const urls = extractSitemapUrls(xml);
  if (urls.length === 0) {
    throw new Error(`No <loc> URLs found in ${sitemapPath}`);
  }
  const payload = buildIndexNowPayload(urls, { origin, key });
  if (dryRun) {
    return { status: 0, ok: true, dryRun: true, submittedCount: urls.length, payload };
  }
  const response = await fetchImpl(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });
  const body = await response.text().catch(() => "");
  if (!response.ok) {
    throw new Error(`IndexNow failed (${response.status}): ${body || response.statusText}`);
  }
  return { status: response.status, ok: true, dryRun: false, submittedCount: urls.length, body, payload };
}

const isMain = process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const sitemapPath = path.join(webRoot, "dist", "sitemap.xml");
  const dryRun = process.argv.includes("--dry-run");
  const result = await submitIndexNow({ sitemapPath, dryRun });
  if (dryRun) {
    console.log(`IndexNow dry-run: ${result.submittedCount} URLs ready for ${result.payload.host}`);
  } else {
    console.log(`IndexNow submitted ${result.submittedCount} URLs (HTTP ${result.status})`);
  }
}
