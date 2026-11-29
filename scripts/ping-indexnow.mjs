/* global console, fetch, process */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sitemapPath = path.join(root, "apps", "web", "dist", "sitemap.xml");
const host = "exscind.app";
const dryRun = process.argv.includes("--dry-run");

const xml = readFileSync(sitemapPath, "utf8");
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

if (urlList.length === 0) {
  throw new Error("No URLs found in apps/web/dist/sitemap.xml");
}

const key = (process.env.INDEXNOW_KEY ?? process.env.VITE_INDEXNOW_KEY ?? "").trim();

const payload = {
  host,
  key: key || "<INDEXNOW_KEY>",
  keyLocation: `https://${host}/${key || "<INDEXNOW_KEY>"}.txt`,
  urlList,
};

if (dryRun) {
  console.log(`[dry-run] IndexNow payload ready (${urlList.length} URLs):`);
  console.log(JSON.stringify(payload, null, 2));
  process.exit(0);
}

if (!/^[A-Za-z0-9-]{8,128}$/.test(key)) {
  throw new Error("INDEXNOW_KEY (8..128 alphanumeric/hyphen chars) is required unless --dry-run is set.");
}

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify(payload),
});

if (!res.ok) {
  const body = await res.text().catch(() => "");
  throw new Error(`IndexNow submission failed (${res.status}): ${body}`);
}

console.log(`Submitted ${urlList.length} URLs to IndexNow (${res.status}).`);
