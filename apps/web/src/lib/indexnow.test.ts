import { describe, expect, it } from "vitest";
import { buildIndexNowPayload, extractSitemapUrls } from "../../scripts/ping-indexnow.mjs";

describe("indexnow submission helpers", () => {
  it("extracts unique URLs from sitemap.xml and builds valid IndexNow JSON", () => {
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      "  <url><loc>https://exscind.app/</loc><priority>1.0</priority></url>",
      "  <url><loc>https://exscind.app/en/</loc><priority>1.0</priority></url>",
      "  <url><loc>https://exscind.app/</loc><priority>1.0</priority></url>",
      "</urlset>",
    ].join("\n");

    const urls = extractSitemapUrls(xml);
    expect(urls).toEqual(["https://exscind.app/", "https://exscind.app/en/"]);

    const payload = buildIndexNowPayload(urls);
    expect(payload).toEqual({
      host: "exscind.app",
      key: "exscind-indexnow-9c4e7a2b8f1d4036",
      keyLocation: "https://exscind.app/exscind-indexnow-9c4e7a2b8f1d4036.txt",
      urlList: ["https://exscind.app/", "https://exscind.app/en/"],
    });
  });
});
