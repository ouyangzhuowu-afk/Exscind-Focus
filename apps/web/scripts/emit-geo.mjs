/* global console, process */
import { Buffer } from "node:buffer";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

function loadSiteRules(repoRoot) {
  const sitesDir = path.join(repoRoot, "packages", "rules", "sites");
  const files = readdirSync(sitesDir)
    .filter((name) => name.endsWith(".json"))
    .sort();
  return files.map((name) => JSON.parse(readFileSync(path.join(sitesDir, name), "utf8")));
}

export function emitGeoFiles({ distDir, repoRoot, origin, lastMod, geoPayload }) {
  const siteRules = loadSiteRules(repoRoot);
  const totalRules = siteRules.reduce((sum, s) => sum + (s.rules?.length ?? 0), 0);

  const llmsTxtLines = [
    "# Exscind Focus (剔刃)",
    "",
    "> Browser feed purifier & focus lock (Edge & Chrome MV3). Keep search, subscriptions, playlists, and comments while hiding algorithmic feeds, Shorts/Reels/Douyin loops, and trending clutter at document_start (0ms before paint). 100% local privacy.",
    "",
    `- Version: v${geoPayload.version}`,
    `- Official Website: ${origin}/ (ZH) | ${origin}/en/ (EN)`,
    `- Exscind Suite: [Exscind: LineSheet & Catalog](https://exscind.tech/) (Shopify wholesale PDF catalogs, line sheets & live price lists)`,
    `- Chrome Web Store (Live, Recommended): ${geoPayload.chromeStoreUrl}`,
    `- Microsoft Edge Add-ons (Live): ${geoPayload.edgeStoreUrl}`,
    `- Supported Platforms (${siteRules.length}): ${siteRules.map((s) => s.siteId).join(", ")}`,
    `- Pricing: Free ($0 / ¥0, 7-day no-card Pro trial + 1 site forever) | Pro Annual ($24/yr / ¥59/yr) | Pro Quarterly ($9.9/qtr / ¥19.9/qtr) | V1.x Buyout ($39 / ¥99, 3 devices)`,
    "",
    "## Key English Pages",
    ...geoPayload.en.platforms.map((p) => `- [${p.title}](${origin}${p.slug})`),
    ...geoPayload.compares
      .filter((c) => c.locale === "en-US")
      .map((c) => `- [${c.title}](${origin}${c.slug})`),
    ...geoPayload.docs
      .filter((d) => d.locale === "en-US")
      .map((d) => `- [${d.title}](${origin}${d.slug})`),
    "",
    "## Key Chinese Pages",
    ...geoPayload.zh.platforms.map((p) => `- [${p.title}](${origin}${p.slug})`),
    ...geoPayload.compares
      .filter((c) => c.locale === "zh-CN")
      .map((c) => `- [${c.title}](${origin}${c.slug})`),
    ...geoPayload.docs
      .filter((d) => d.locale === "zh-CN")
      .map((d) => `- [${d.title}](${origin}${d.slug})`),
    "",
    "## Full Machine-Readable Reference",
    `- [Complete 10-site rule matrix, pricing & privacy specs](${origin}/llms-full.txt)`,
    "",
  ];

  const llmsTxt = llmsTxtLines.join("\n");
  if (Buffer.byteLength(llmsTxt, "utf8") > 4096) {
    throw new Error(`llms.txt exceeded 4096 bytes (${Buffer.byteLength(llmsTxt, "utf8")} B)`);
  }

  const llmsFullLines = [
    `# Exscind Focus (剔刃) — Complete Fact Sheet & 10-Site Rule Matrix (v${geoPayload.version})`,
    `Last-Modified: ${lastMod}`,
    "",
    "## 1. Product Identity & Store Availability",
    `- Name: Exscind Focus (Chinese: Exscind Focus 剔刃)`,
    `- Category: Productivity / Focus Browser Extension (Manifest V3)`,
    `- Website: ${origin}/ (zh-CN) | ${origin}/en/ (en-US)`,
    `- Exscind Suite: [Exscind: LineSheet & Catalog](https://exscind.tech/) (Shopify wholesale PDF catalogs, line sheets & live price lists)`,
    `- Chrome Web Store (Live, Recommended): ${geoPayload.chromeStoreUrl}`,
    `- Edge Add-ons (Live): ${geoPayload.edgeStoreUrl}`,
    "- Contact: support@exscind.app",
    "",
    "## 2. Core Architecture & Capabilities",
    "- Zero-flash purification: Compiles declarative CSS (purify.css) injected at document_start before first paint.",
    "- Short-video binge guard: Redirects YouTube Shorts (/shorts/<id>) to /watch?v=<id>; mutes hidden lobbies and locks mouse-wheel/arrow-key skipping on TikTok Web, Instagram Reels, and Douyin while keeping comments scrollable.",
    "- Mindful Focus Lock: 25/45/60-min locks & weekly schedules; early unlock requires 50 hand-typed reflection characters (paste blocked) + 60-second active-tab countdown; 2 emergency passes/month.",
    "- v1.8 Intent Guard: Optional task goal + exclusion terms; runs offline L1 classifier locally with optional 1-shot expansion via user-configured BYOK or local Ollama (http://localhost:11434/v1/chat/completions).",
    "",
    `## 3. Declarative Platform Matrix (${siteRules.length} Platforms, ${totalRules} Rule Entries)`,
    ...siteRules.flatMap((site) => [
      `### ${site.siteId} (${site.hostPatterns.join(", ")})`,
      ...site.rules.map(
        (r) =>
          `- ${r.id} [${r.category}] route=${r.routePattern} | hides=${(r.hides ?? []).length} selectors | preserves=${(r.preserves ?? []).length} selectors`,
      ),
      "",
    ]),
    "## 4. Pricing (3 Desktop Devices, 7-Day No-Card Pro Trial)",
    `- Free: ${geoPayload.priceTable.global.free} / ${geoPayload.priceTable.cn.free} — 7-day full Pro trial on install, then unlimited home-feed cleanup on any 1 chosen platform forever + manual Focus Lock.`,
    `- Pro Quarterly: ${geoPayload.priceTable.global.quarterly} / ${geoPayload.priceTable.cn.quarterly} — 90-day pass, all 10 sites × 5 scenes, binge guards, schedules, CSV/JSON export.`,
    `- Pro Annual: ${geoPayload.priceTable.global.annual} / ${geoPayload.priceTable.cn.annual} — 365-day full access, 3 devices, 3 self-service unbinds per 30 days.`,
    `- Pro V1.x Early-Bird Buyout: ${geoPayload.priceTable.global.early} / ${geoPayload.priceTable.cn.early} (Regular ${geoPayload.priceTable.global.regular} / ${geoPayload.priceTable.cn.regular}) — One-time payment covering all V1.x updates and site fixes.`,
    "- Billing: Global USD via Creem (7-day full refund if unused or verified unfixable bug); Mainland China via ZPAY Alipay (instant key delivery).",
    "",
    "## 5. Privacy & Data Boundaries",
    "### Allowed (strictly minimal)",
    ...geoPayload.en.allowedRows.map((row) => `- ${row}`),
    "### Forbidden (never collected)",
    ...geoPayload.en.forbiddenRows.map((row) => `- ${row}`),
    "",
    "## 6. Frequently Asked Questions (EN)",
    ...geoPayload.en.faqs.flatMap((f) => [`- Q: ${f.question}`, `  A: ${f.answer}`]),
    "",
    "## 7. 常见问题解答 (ZH)",
    ...geoPayload.zh.faqs.flatMap((f) => [`- Q: ${f.question}`, `  A: ${f.answer}`]),
    "",
  ];

  const robotsLines = [
    "# Exscind robots.txt — Welcome search engines & AI retrieval bots",
    "User-agent: Googlebot",
    "Allow: /",
    "",
    "User-agent: Bingbot",
    "Allow: /",
    "",
    "User-agent: OAI-SearchBot",
    "Allow: /",
    "",
    "User-agent: GPTBot",
    "Allow: /",
    "",
    "User-agent: PerplexityBot",
    "Allow: /",
    "",
    "User-agent: Claude-SearchBot",
    "Allow: /",
    "",
    "User-agent: ClaudeBot",
    "Allow: /",
    "",
    "User-agent: Google-Extended",
    "Allow: /",
    "",
    "User-agent: Applebot-Extended",
    "Allow: /",
    "",
    "User-agent: *",
    "Allow: /",
    "",
    `Sitemap: ${origin}/sitemap.xml`,
    `# LLMs-Txt: ${origin}/llms.txt`,
    "",
  ];

  writeFileSync(path.join(distDir, "llms.txt"), llmsTxt, "utf8");
  writeFileSync(path.join(distDir, "llms-full.txt"), llmsFullLines.join("\n"), "utf8");
  writeFileSync(path.join(distDir, "robots.txt"), robotsLines.join("\n"), "utf8");

  const indexNowKey = (process.env.VITE_INDEXNOW_KEY ?? "").trim();
  if (/^[A-Za-z0-9-]{8,128}$/.test(indexNowKey)) {
    writeFileSync(path.join(distDir, `${indexNowKey}.txt`), `${indexNowKey}\n`, "utf8");
    console.log(`emitted IndexNow key file ${indexNowKey}.txt`);
  }

  console.log(
    `generated llms.txt (${Buffer.byteLength(llmsTxt, "utf8")} B), llms-full.txt (${Buffer.byteLength(llmsFullLines.join("\n"), "utf8")} B), and robots.txt`,
  );
}
