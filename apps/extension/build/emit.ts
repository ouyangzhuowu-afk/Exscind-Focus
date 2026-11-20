import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ALL_SITES_CSS, SITE_CSS } from "@aegis/rules";
import { bladePng } from "./png";

const here = dirname(fileURLToPath(import.meta.url));
const dist = resolve(here, "../dist");
const icons = resolve(dist, "icons");
mkdirSync(icons, { recursive: true });

for (const [site, css] of Object.entries(SITE_CSS)) {
  if (!ALL_SITES_CSS.includes(css.trim())) {
    throw new Error(`SITE_CSS for ${site} is missing from ALL_SITES_CSS`);
  }
}

writeFileSync(resolve(dist, "purify.css"), ALL_SITES_CSS);
writeFileSync(resolve(icons, "blade.svg"), readFileSync(resolve(here, "../icons/blade.svg")));

for (const size of [16, 32, 48, 128]) {
  writeFileSync(resolve(icons, `icon${size}.png`), bladePng(size));
}

const hosts = [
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
];

const manifest = {
  manifest_version: 3,
  name: "Exscind 剔刃",
  short_name: "Exscind",
  version: "1.0.0",
  description: "外科手术式剔除算法噪声，保留搜索与订阅。本地优先，首帧零闪烁。",
  action: {
    default_title: "Exscind 剔刃",
    default_popup: "popup.html",
    default_icon: {
      "16": "icons/icon16.png",
      "32": "icons/icon32.png",
    },
  },
  background: {
    service_worker: "background.js",
    type: "module",
  },
  options_page: "options.html",
  permissions: ["storage", "alarms", "scripting", "tabs", "webNavigation"],
  host_permissions: hosts,
  optional_host_permissions: ["http://*/*", "https://*/*"],
  incognito: "spanning",
  icons: {
    "16": "icons/icon16.png",
    "32": "icons/icon32.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png",
  },
  content_scripts: [
    {
      matches: hosts,
      js: ["bootstrap.js"],
      css: ["purify.css"],
      run_at: "document_start",
      all_frames: false,
    },
  ],
};

writeFileSync(resolve(dist, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);

const bootstrapPath = resolve(dist, "bootstrap.js");
const bootstrapBytes = statSync(bootstrapPath).size;
const bootstrapGzip = gzipSync(readFileSync(bootstrapPath)).length;
// classifyUrl alone minifies to ~3069 bytes. History hooks plus the shadow banner
// sit on top of that, so the raw file is larger than 3KB. Guard against pulling
// the full static CSS back into the content script.
if (bootstrapBytes > 8192) {
  throw new Error(`bootstrap.js is ${bootstrapBytes} bytes; keep the document_start bundle under 8KB`);
}

const required = ["background.js", "popup.html", "guard.html", "onboarding.html", "options.html", "purify.css", "bootstrap.js"];
for (const file of required) {
  statSync(resolve(dist, file));
}

console.log(`exscind dist ready, bootstrap ${bootstrapBytes} bytes (${bootstrapGzip} gzip)`);
