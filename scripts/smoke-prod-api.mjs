/**
 * Live check for a deployed public-beta API.
 * Usage: API_BASE_URL=https://aegis-api.<subdomain>.workers.dev node scripts/smoke-prod-api.mjs
 * Does not deploy, and does not send a real license secret.
 */

const ACCEPTANCE_ROUTES = [
  "bilibili.home",
  "bilibili.video",
  "bilibili.dynamic",
  "bilibili.search",
  "youtube.home",
  "youtube.watch",
  "youtube.shorts",
  "youtube.search",
  "zhihu.home",
  "zhihu.question",
  "zhihu.search",
  "x.home",
  "x.status",
  "x.explore",
  "xiaohongshu.explore",
  "xiaohongshu.note",
  "xiaohongshu.search",
  "douyin.home",
  "douyin.video",
  "douyin.search",
];

const base = process.env.API_BASE_URL?.trim().replace(/\/$/, "") ?? "";
if (base.length === 0) {
  console.error("API_BASE_URL is required");
  process.exit(1);
}
if (!base.startsWith("https://") && !base.startsWith("http://")) {
  console.error("API_BASE_URL must be an http(s) origin");
  process.exit(1);
}

const timeout = AbortSignal.timeout(20_000);

function fail(message) {
  console.error(message);
  process.exit(1);
}

function assertCors(response, label) {
  if (response.headers.get("access-control-allow-origin") !== "*") {
    fail(`${label} missing Access-Control-Allow-Origin: *`);
  }
  if (response.headers.get("x-content-type-options") !== "nosniff") {
    fail(`${label} missing X-Content-Type-Options: nosniff`);
  }
  if (response.headers.get("referrer-policy") !== "no-referrer") {
    fail(`${label} missing Referrer-Policy: no-referrer`);
  }
}

const manifest = await fetch(`${base}/v1/rules/manifest.json`, { signal: timeout });
if (manifest.status !== 200) fail(`manifest status ${manifest.status}`);
const manifestType = manifest.headers.get("content-type") ?? "";
if (!manifestType.includes("application/json")) fail(`manifest content-type ${manifestType}`);
assertCors(manifest, "manifest");
const manifestBody = await manifest.json();
if (manifestBody?.schemaVersion !== 1) {
  fail(`manifest schemaVersion ${JSON.stringify(manifestBody?.schemaVersion)}`);
}
if (!Array.isArray(manifestBody?.sites) || manifestBody.sites.length !== 10) {
  fail(`manifest must list 10 sites, got ${manifestBody?.sites?.length ?? "missing"}`);
}
const pages = new Set();
for (const site of manifestBody.sites) {
  if (!Array.isArray(site?.rules)) fail(`manifest site ${site?.siteId} has no rules`);
  for (const rule of site.rules) {
    if (typeof rule?.page === "string" && rule.page.length > 0) pages.add(rule.page);
    else if (typeof rule?.id === "string" && rule.id.length > 0) pages.add(rule.id);
  }
}
for (const route of ACCEPTANCE_ROUTES) {
  if (!pages.has(route)) fail(`manifest missing acceptance route ${route}`);
}
if (pages.size < 20) {
  fail(`manifest must cover 20 acceptance routes, got ${pages.size}`);
}

const extra = await fetch(`${base}/v1/feedback/temp-pause`, {
  method: "POST",
  signal: timeout,
  headers: { "content-type": "application/json" },
  body: JSON.stringify({
    domain: "www.youtube.com",
    pageType: "youtube.home",
    ruleId: "youtube.home",
    ruleVersion: "1.0.0",
    event: "temp_pause",
    dayBucket: "0123456789abcdef",
    note: "not-allowed",
  }),
});
if (extra.status !== 400) fail(`temp-pause extra field status ${extra.status}`);
assertCors(extra, "temp-pause extra");
const extraText = await extra.text();
if (extraText.includes("not-allowed")) fail("temp-pause echoed the extra field");

const fakeRule = await fetch(`${base}/v1/feedback/temp-pause`, {
  method: "POST",
  signal: timeout,
  headers: { "content-type": "application/json" },
  body: JSON.stringify({
    domain: "www.youtube.com",
    pageType: "youtube.home",
    ruleId: "fake.invalid.rule",
    ruleVersion: "1.0.0",
    event: "temp_pause",
    dayBucket: "0123456789abcdef",
  }),
});
if (fakeRule.status !== 400) fail(`temp-pause fake ruleId status ${fakeRule.status}`);
assertCors(fakeRule, "temp-pause fake ruleId");
const fakeBody = await fakeRule.json();
if (fakeBody?.ok !== false || fakeBody?.errorCode !== "INVALID_PAYLOAD") {
  fail(`temp-pause fake ruleId body ${JSON.stringify(fakeBody)}`);
}

const activate = await fetch(`${base}/v1/license/activate`, {
  method: "POST",
  signal: timeout,
  headers: { "content-type": "application/json" },
  body: JSON.stringify({
    licenseKey: "AEGIS-SMOKE-0001",
    anonymousDeviceHash: "a".repeat(64),
    region: "global",
  }),
});
if (activate.status !== 503) fail(`activate status ${activate.status}`);
assertCors(activate, "activate");
const activateBody = await activate.json();
if (activateBody?.code !== "BILLING_NOT_ACTIVE") {
  fail(`activate body ${JSON.stringify(activateBody)}`);
}

const preflight = await fetch(`${base}/v1/license/activate`, {
  method: "OPTIONS",
  signal: timeout,
});
if (preflight.status !== 204 && preflight.status !== 503) {
  fail(`license OPTIONS status ${preflight.status}`);
}
assertCors(preflight, "license OPTIONS");

console.log("smoke-prod-api ok");
