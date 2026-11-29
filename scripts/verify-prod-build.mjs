import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const PRESET_SITE_HOSTS = [
  "*://*.bilibili.com/*",
  "*://bilibili.com/*",
  "*://*.youtube.com/*",
  "*://youtube.com/*",
  "*://*.zhihu.com/*",
  "*://zhihu.com/*",
  "*://*.x.com/*",
  "*://x.com/*",
  "*://*.twitter.com/*",
  "*://twitter.com/*",
  "*://*.xiaohongshu.com/*",
  "*://xiaohongshu.com/*",
  "*://*.douyin.com/*",
  "*://douyin.com/*",
  "*://*.reddit.com/*",
  "*://reddit.com/*",
  "*://*.instagram.com/*",
  "*://instagram.com/*",
  "*://*.linkedin.com/*",
  "*://linkedin.com/*",
  "*://*.tiktok.com/*",
  "*://tiktok.com/*",
];

const TEXT_EXT = new Set([".js", ".mjs", ".html", ".css", ".svg", ".json", ".txt"]);
const RAW_BOOTSTRAP_CAP = 8192;

function fail(message) {
  throw new Error(message);
}

function readEnv(file) {
  const values = new Map();
  const text = readFileSync(file, "utf8");
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.length === 0 || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 0) fail(`${file} has a line without =`);
    values.set(trimmed.slice(0, eq), trimmed.slice(eq + 1).trim());
  }
  return values;
}

function assertPublicEnv(file) {
  const env = readEnv(file);
  const joined = [...env.entries()].map(([key, value]) => `${key}=${value}`).join("\n");
  if (/SECRET|TOKEN|ACCOUNT_ID|API_KEY/i.test(joined)) {
    fail(`${file} looks like it contains a secret`);
  }
  const mode = env.get("VITE_RELEASE_MODE");
  if (mode !== "public_beta" && mode !== "ga") {
    fail(`${file} must set VITE_RELEASE_MODE to public_beta or ga`);
  }
  const api = env.get("VITE_API_BASE_URL") ?? "";
  const web = env.get("VITE_WEB_BASE_URL") ?? "";
  const install = env.get("VITE_INSTALL_URL") ?? "";
  for (const [name, raw] of [
    ["VITE_API_BASE_URL", api],
    ["VITE_WEB_BASE_URL", web],
    ["VITE_INSTALL_URL", install],
  ]) {
    let parsed;
    try {
      parsed = new URL(raw);
    } catch {
      fail(`${file} ${name} must be a valid https URL`);
    }
    if (parsed.protocol !== "https:" || parsed.hostname.length === 0) {
      fail(`${file} ${name} must be an https origin`);
    }
  }
  if (api.includes("localhost") || web.includes("localhost") || install.includes("127.0.0.1")) {
    fail(`${file} still points at a loopback host`);
  }
  return env;
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) return walk(file);
    return [file];
  });
}

function stripOllamaLocalDefaults(source) {
  return source
    .replaceAll("http://localhost:11434/v1/chat/completions", "")
    .replaceAll("http://127.0.0.1:11434/v1/chat/completions", "")
    .replaceAll("localhost:11434", "");
}

function scanArtifacts(dir) {
  const files = walk(dir).filter((file) => TEXT_EXT.has(path.extname(file)));
  if (files.length === 0) fail(`${dir} has no text artifacts`);
  for (const file of files) {
    const source = readFileSync(file, "utf8");
    const relative = path.relative(root, file);
    const withoutOllamaDefault = stripOllamaLocalDefaults(source);
    if (withoutOllamaDefault.includes("localhost") || withoutOllamaDefault.includes("127.0.0.1")) {
      fail(`${relative} contains a loopback host`);
    }
    if (/\beval\s*\(/.test(source) || /new\s+Function\s*\(/.test(source)) {
      fail(`${relative} contains eval or new Function`);
    }
    const FORBIDDEN_PUBLIC_TOKENS = [
      "github.com/ouyangzhuowu-afk/Exscind",
      "源码公开",
      "public source code",
      "code is public to inspect",
    ];
    const lower = source.toLowerCase();
    for (const token of FORBIDDEN_PUBLIC_TOKENS) {
      if (lower.includes(token.toLowerCase())) {
        fail(`${relative} contains private-repo or false open-source reference: ${token}`);
      }
    }
  }
}

function scanRuleJson() {
  const dir = path.join(root, "packages/rules/sites");
  const files = readdirSync(dir).filter((name) => name.endsWith(".json"));
  if (files.length !== 10) fail(`expected 10 site rule files, found ${files.length}`);
  for (const name of files) {
    const source = readFileSync(path.join(dir, name), "utf8");
    if (/@import/i.test(source) || /url\s*\(/i.test(source)) {
      fail(`packages/rules/sites/${name} contains @import or url()`);
    }
  }
}

function assertManifest() {
  const manifestPath = path.join(root, "apps/extension/dist/manifest.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const hosts = manifest.host_permissions;
  if (!Array.isArray(hosts) || hosts.length !== PRESET_SITE_HOSTS.length) {
    fail(`host_permissions must be the ten-site list, got ${JSON.stringify(hosts)}`);
  }
  for (const host of PRESET_SITE_HOSTS) {
    if (!hosts.includes(host)) fail(`host_permissions missing ${host}`);
  }
  const banned = ["workers.dev", "pages.dev", "<all_urls>", "https://*/*", "http://*/*"];
  for (const host of hosts) {
    for (const token of banned) {
      if (host.includes(token)) fail(`host_permissions contains ${token}`);
    }
  }
  const optional = manifest.optional_host_permissions;
  if (!Array.isArray(optional) || optional.length !== 2 || !optional.includes("http://*/*") || !optional.includes("https://*/*")) {
    fail(`optional_host_permissions must stay http/https wildcards, got ${JSON.stringify(optional)}`);
  }
  const permissions = manifest.permissions;
  if (!Array.isArray(permissions) || permissions.includes("webNavigation")) {
    fail("webNavigation must not be in permissions");
  }
  for (const name of ["storage", "alarms", "scripting", "tabs"]) {
    if (!permissions.includes(name)) fail(`permissions missing ${name}`);
  }
  const scripts = manifest.content_scripts;
  if (!Array.isArray(scripts) || scripts.length !== 1) fail("expected one static content script");
  const script = scripts[0];
  if (script.run_at !== "document_start") fail("static content script must stay document_start");
  if (!Array.isArray(script.js) || script.js.length !== 1 || script.js[0] !== "bootstrap.js") {
    fail("static content script must stay bootstrap.js");
  }
  if (!Array.isArray(script.matches) || script.matches.length !== hosts.length) {
    fail("static content script matches must stay on the six sites");
  }
  for (const host of hosts) {
    if (!script.matches.includes(host)) fail(`content script matches missing ${host}`);
  }
  const text = readFileSync(manifestPath, "utf8");
  if (text.includes("workers.dev") || text.includes("pages.dev") || text.includes("<all_urls>")) {
    fail("manifest.json must not name the API host or <all_urls>");
  }
  return hosts;
}

function assertBootstrap() {
  const file = path.join(root, "apps/extension/dist/bootstrap.js");
  const source = readFileSync(file);
  const bytes = source.length;
  const gzip = gzipSync(source).length;
  if (bytes > RAW_BOOTSTRAP_CAP) {
    fail(`bootstrap.js is ${bytes} bytes; raw cap is ${RAW_BOOTSTRAP_CAP}. Do not rewrite injection to chase a 3KB target.`);
  }
  console.log(`bootstrap.js ${bytes} bytes (${gzip} gzip). Raw cap ${RAW_BOOTSTRAP_CAP}; the older under-3KB line is not the gate.`);
}

function assertBetaLabel(extensionMode, webMode) {
  const extension = walk(path.join(root, "apps/extension/dist"))
    .filter((file) => file.endsWith(".js"))
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");
  const web = walk(path.join(root, "apps/web/dist"))
    .filter((file) => file.endsWith(".js") || file.endsWith(".html"))
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");
  const label = "全部本地能力免费体验";
  if (extensionMode === "public_beta" && !extension.includes(label)) {
    fail("extension bundle is missing the release label");
  }
  if (webMode === "public_beta" && !web.includes(label)) {
    fail("web bundle is missing the release label");
  }
  if (webMode === "ga") {
    const zhIndex = readFileSync(path.join(root, "apps/web/dist/index.html"), "utf8");
    const enIndex = readFileSync(path.join(root, "apps/web/dist/en/index.html"), "utf8");
    if (zhIndex.includes("暂未开启在线支付")) {
      fail("apps/web/dist/index.html still contains public_beta payment banner in ga mode");
    }
    if (!zhIndex.includes("https://chromewebstore.google.com/detail/exscind/jljohpnngjgchmabmaofcconaeppkhno")) {
      fail("apps/web/dist/index.html is missing official Chrome Web Store link");
    }
    if (!enIndex.includes("https://chromewebstore.google.com/detail/exscind/jljohpnngjgchmabmaofcconaeppkhno")) {
      fail("apps/web/dist/en/index.html is missing official Chrome Web Store link");
    }
    if (zhIndex.includes("审核中") || enIndex.includes("review is underway")) {
      fail("apps/web/dist still claims Chrome Web Store is under review");
    }
    if (!zhIndex.includes("https://microsoftedge.microsoft.com/addons")) {
      fail("apps/web/dist/index.html is missing official Microsoft Edge Add-ons link");
    }
    if (/\.zip/i.test(zhIndex) || /\.zip/i.test(enIndex)) {
      fail("apps/web/dist must not contain .zip download references");
    }
    const distDownloads = path.join(root, "apps/web/dist/downloads");
    if (statSync(distDownloads, { throwIfNoEntry: false })?.isDirectory()) {
      const zips = walk(distDownloads).filter((f) => /\.zip$/i.test(f));
      if (zips.length > 0) {
        fail(`apps/web/dist/downloads must not ship .zip packages: ${zips.join(", ")}`);
      }
    }
    if (
      !enIndex.includes("https://www.creem.io/product/prod_2IO0tMkHthCOE9iPzmQl3A") ||
      !enIndex.includes("https://www.creem.io/product/prod_6N77IBHKFySLy1Fm7OqgEQ")
    ) {
      fail("apps/web/dist/en/index.html is missing live Global Creem checkout links");
    }
    if (!zhIndex.includes('data-site="bilibili"')) {
      fail('apps/web/dist/index.html must default sandbox to data-site="bilibili"');
    }
    if (!enIndex.includes('data-site="youtube"') || !enIndex.includes("www.youtube.com")) {
      fail('apps/web/dist/en/index.html must default sandbox to data-site="youtube"');
    }
  }
  if (!web.includes("/privacy")) fail("web bundle does not link the direct privacy path");
  if (!web.includes("/terms")) fail("web bundle does not link the direct terms path");
}

function assertPrivacyFallback() {
  const webDist = path.join(root, "apps/web/dist");
  const indexHtml = readFileSync(path.join(webDist, "index.html"), "utf8");
  if (statSync(path.join(webDist, "404.html"), { throwIfNoEntry: false })) {
    fail("apps/web/dist/404.html disables Cloudflare Pages SPA fallback for /privacy, /terms, and /redeem");
  }

  const expectedRoutes = [
    { rel: "index.html", urlPath: "/", en: false },
    { rel: "en/index.html", urlPath: "/en/", en: true },
    { rel: "en/youtube/index.html", urlPath: "/en/youtube/", en: true },
    { rel: "en/x/index.html", urlPath: "/en/x/", en: true },
    { rel: "en/reddit/index.html", urlPath: "/en/reddit/", en: true },
    { rel: "en/instagram/index.html", urlPath: "/en/instagram/", en: true },
    { rel: "en/linkedin/index.html", urlPath: "/en/linkedin/", en: true },
    { rel: "en/tiktok/index.html", urlPath: "/en/tiktok/", en: true },
    { rel: "bilibili/index.html", urlPath: "/bilibili/", en: false },
    { rel: "zhihu/index.html", urlPath: "/zhihu/", en: false },
    { rel: "xiaohongshu/index.html", urlPath: "/xiaohongshu/", en: false },
    { rel: "douyin/index.html", urlPath: "/douyin/", en: false },
    { rel: "youtube/index.html", urlPath: "/youtube/", en: false },
    { rel: "compare/index.html", urlPath: "/compare/", en: false },
    { rel: "en/compare/index.html", urlPath: "/en/compare/", en: true },
    { rel: "compare/website-blockers/index.html", urlPath: "/compare/website-blockers/", en: false },
    { rel: "en/compare/website-blockers/index.html", urlPath: "/en/compare/website-blockers/", en: true },
    { rel: "en/compare/unhook/index.html", urlPath: "/en/compare/unhook/", en: true },
    { rel: "en/compare/news-feed-eradicator/index.html", urlPath: "/en/compare/news-feed-eradicator/", en: true },
    { rel: "compare/userscripts/index.html", urlPath: "/compare/userscripts/", en: false },
    { rel: "docs/index.html", urlPath: "/docs/", en: false },
    { rel: "en/docs/index.html", urlPath: "/en/docs/", en: true },
    { rel: "changelog/index.html", urlPath: "/changelog/", en: false },
    { rel: "en/changelog/index.html", urlPath: "/en/changelog/", en: true },
    { rel: "privacy/index.html", urlPath: "/privacy/", en: false },
    { rel: "terms/index.html", urlPath: "/terms/", en: false },
    { rel: "en/privacy/index.html", urlPath: "/en/privacy/", en: true },
    { rel: "en/terms/index.html", urlPath: "/en/terms/", en: true },
  ];

  for (const ogFile of ["og-card.png", "og-card-en.png"]) {
    if (!statSync(path.join(webDist, ogFile), { throwIfNoEntry: false })?.isFile()) {
      fail(`missing OG image asset: apps/web/dist/${ogFile}`);
    }
  }

  for (const route of expectedRoutes) {
    const file = path.join(webDist, route.rel);
    if (!statSync(file, { throwIfNoEntry: false })?.isFile()) {
      fail(`missing prerendered page: apps/web/dist/${route.rel}`);
    }
    const html = readFileSync(file, "utf8");
    if (!html.includes('<link rel="canonical"') || !html.includes("application/ld+json")) {
      fail(`apps/web/dist/${route.rel} is missing canonical or JSON-LD`);
    }
    if (!html.includes(`property="og:locale" content="${route.en ? "en_US" : "zh_CN"}"`)) {
      fail(`apps/web/dist/${route.rel} has mismatched og:locale`);
    }
    const expectedOgImg = route.en ? "https://exscind.app/og-card-en.png" : "https://exscind.app/og-card.png";
    if (!html.includes(expectedOgImg)) {
      fail(`apps/web/dist/${route.rel} is missing expected OG image ${expectedOgImg}`);
    }
    if (route.en) {
      const stripped = html.replace(/>中<\/button>/g, ">LANG_ZH</button>");
      if (/[\u4e00-\u9fff]/.test(stripped)) {
        fail(`apps/web/dist/${route.rel} leaked Han characters in English prerender`);
      }
    }
  }

  const sitemapFile = path.join(webDist, "sitemap.xml");
  const robotsFile = path.join(webDist, "robots.txt");
  const llmsFile = path.join(webDist, "llms.txt");
  const llmsFullFile = path.join(webDist, "llms-full.txt");
  const headersFile = path.join(webDist, "_headers");
  for (const [label, f] of [
    ["sitemap.xml", sitemapFile],
    ["robots.txt", robotsFile],
    ["llms.txt", llmsFile],
    ["llms-full.txt", llmsFullFile],
    ["_headers", headersFile],
  ]) {
    if (!statSync(f, { throwIfNoEntry: false })?.isFile()) {
      fail(`missing apps/web/dist/${label}`);
    }
  }
  const headersTxt = readFileSync(headersFile, "utf8");
  for (const token of ["https://exscind.pages.dev/*", "https://www.exscind.app/*", "X-Robots-Tag: noindex"]) {
    if (!headersTxt.includes(token)) {
      fail(`apps/web/dist/_headers missing ${token}`);
    }
  }

  const sitemapXml = readFileSync(sitemapFile, "utf8");
  for (const route of expectedRoutes) {
    if (!sitemapXml.includes(`<loc>https://exscind.app${route.urlPath}</loc>`)) {
      fail(`sitemap.xml missing https://exscind.app${route.urlPath}`);
    }
  }

  const robotsTxt = readFileSync(robotsFile, "utf8");
  for (const token of ["sitemap.xml", "OAI-SearchBot", "PerplexityBot"]) {
    if (!robotsTxt.includes(token)) {
      fail(`robots.txt missing ${token}`);
    }
  }

  const llmsBuf = readFileSync(llmsFile);
  if (llmsBuf.length > 4096) {
    fail(`apps/web/dist/llms.txt exceeds 4096 bytes (${llmsBuf.length} B)`);
  }
  const llmsFull = readFileSync(llmsFullFile, "utf8");
  for (const site of [
    "youtube",
    "x",
    "reddit",
    "instagram",
    "linkedin",
    "tiktok",
    "bilibili",
    "zhihu",
    "xiaohongshu",
    "douyin",
  ]) {
    if (!llmsFull.includes(site)) {
      fail(`apps/web/dist/llms-full.txt missing platform ${site}`);
    }
  }
  if (/\.zip/i.test(llmsFull) || /\.zip/i.test(llmsBuf.toString("utf8"))) {
    fail("GEO llms files must not reference .zip downloads");
  }

  for (const rel of [
    "privacy/index.html",
    "terms/index.html",
    "en/privacy/index.html",
    "en/terms/index.html",
  ]) {
    const html = readFileSync(path.join(webDist, rel), "utf8");
    if (!html.includes("support@exscind.app")) {
      fail(`apps/web/dist/${rel} is missing support@exscind.app in static HTML`);
    }
  }

  const termsZh = readFileSync(path.join(webDist, "terms/index.html"), "utf8");
  const termsEn = readFileSync(path.join(webDist, "en/terms/index.html"), "utf8");
  if (!termsZh.includes("退款")) {
    fail("apps/web/dist/terms/index.html is missing refund policy text");
  }
  if (!/refund/i.test(termsEn)) {
    fail("apps/web/dist/en/terms/index.html is missing refund policy text");
  }

  const entryScripts = new Set();
  for (const match of indexHtml.matchAll(/<(?:script[^>]+src|link[^>]+rel="modulepreload"[^>]+href)="(\/assets\/[^"]+\.js)"/g)) {
    entryScripts.add(match[1]);
  }
  if (entryScripts.size === 0) {
    fail("apps/web/dist/index.html has no module entry scripts");
  }
  let totalRaw = 0;
  let totalGzip = 0;
  for (const assetRel of entryScripts) {
    const buf = readFileSync(path.join(webDist, assetRel.replace(/^\//, "")));
    const gz = gzipSync(buf).length;
    totalRaw += buf.length;
    totalGzip += gz;
    console.log(`web entry ${assetRel}: ${buf.length} B (${gz} B gzip)`);
  }
  const MAX_ENTRY_GZIP = 95 * 1024;
  console.log(`web initial JS total: ${totalRaw} B (${totalGzip} B gzip), cap ${MAX_ENTRY_GZIP} B`);
  if (totalGzip > MAX_ENTRY_GZIP) {
    fail(`web initial JS gzip ${totalGzip} B exceeds ${MAX_ENTRY_GZIP} B budget`);
  }
}

const extensionEnv = assertPublicEnv(path.join(root, "apps/extension/.env.production"));
const webEnv = assertPublicEnv(path.join(root, "apps/web/.env.production"));
if (extensionEnv.get("VITE_API_BASE_URL") !== webEnv.get("VITE_API_BASE_URL")) {
  fail("extension and web VITE_API_BASE_URL differ");
}
if (extensionEnv.get("VITE_WEB_BASE_URL") !== webEnv.get("VITE_WEB_BASE_URL")) {
  fail("extension and web VITE_WEB_BASE_URL differ");
}

for (const dir of ["apps/extension/dist", "apps/web/dist"]) {
  const full = path.join(root, dir);
  if (!statSync(full, { throwIfNoEntry: false })?.isDirectory()) {
    fail(`${dir} is missing. Run pnpm build first.`);
  }
  scanArtifacts(full);
}

scanRuleJson();
const hosts = assertManifest();
assertBootstrap();
assertBetaLabel(extensionEnv.get("VITE_RELEASE_MODE"), webEnv.get("VITE_RELEASE_MODE"));
assertPrivacyFallback();
console.log(`host_permissions ${hosts.join(", ")}`);
console.log("verify-prod-build ok");
