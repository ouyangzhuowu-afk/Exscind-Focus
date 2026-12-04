import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const PLATFORM_BRANDS = [
  "youtube",
  "twitter",
  "reddit",
  "instagram",
  "linkedin",
  "tiktok",
  "bilibili",
  "zhihu",
  "xiaohongshu",
  "douyin",
] as const;

function countBrandMentions(text: string): number {
  const lower = text.toLowerCase();
  let total = 0;
  for (const brand of PLATFORM_BRANDS) {
    const matches = lower.match(new RegExp(`\\b${brand}\\b`, "g"));
    total += matches ? matches.length : 0;
  }
  return total;
}

describe("Chrome Web Store metadata compliance (Yellow Argon guard)", () => {
  it("prevents comma-chained third-party platform lists or keyword stuffing in store-listing-en.txt", () => {
    const extRoot = path.resolve(__dirname, "../..");
    const listing = readFileSync(path.join(extRoot, "store-listing-en.txt"), "utf8");

    // Must not chain 3+ third-party platform names on the same line (Yellow Argon trigger).
    for (const line of listing.split(/\r?\n/)) {
      const lineBrands = countBrandMentions(line);
      expect(
        lineBrands,
        `Chrome Web Store Yellow Argon violation: do not chain multiple third-party brand names on one line ("${line.trim()}"). Describe functionality naturally instead.`,
      ).toBeLessThanOrEqual(2);
    }

    // Keep overall third-party brand mentions minimal across the entire listing.
    expect(
      countBrandMentions(listing),
      "Chrome Web Store Yellow Argon violation: too many third-party brand names in store-listing-en.txt. Keep descriptions feature-focused and link to exscind.app/en/ for the full site list.",
    ).toBeLessThanOrEqual(3);
  });
});
