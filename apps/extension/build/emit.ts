import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ALL_SITES_CSS, SITE_CSS } from "@aegis/rules";
import { PRESET_SITE_HOSTS } from "../src/shared/hosts";
import { bladePng } from "./png";

const here = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(resolve(here, "../package.json"), "utf8")) as { version: string };
const dist = resolve(here, "../dist");
const icons = resolve(dist, "icons");
mkdirSync(icons, { recursive: true });

for (const [site, css] of Object.entries(SITE_CSS)) {
  if (!ALL_SITES_CSS.includes(css.trim())) {
    throw new Error(`SITE_CSS for ${site} is missing from ALL_SITES_CSS`);
  }
}

const HOMEPAGE_RESCUE_CSS = `
/* Exscind homepage header contrast rescue */
html[data-aegis-active="1"][data-aegis-site="bilibili"][data-aegis-cat-home="1"][data-aegis-route="bilibili.home"] .bili-header {
  min-height: 64px !important;
  background: #ffffff !important;
  border-bottom: 1px solid #e6e4dc !important;
}
html[data-aegis-active="1"][data-aegis-site="bilibili"][data-aegis-cat-home="1"][data-aegis-route="bilibili.home"] .bili-header .bili-header__bar {
  position: relative !important;
  background: #ffffff !important;
  color: #18181b !important;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04) !important;
}
html[data-aegis-active="1"][data-aegis-site="bilibili"][data-aegis-cat-home="1"][data-aegis-route="bilibili.home"] .bili-header .bili-header__bar a,
html[data-aegis-active="1"][data-aegis-site="bilibili"][data-aegis-cat-home="1"][data-aegis-route="bilibili.home"] .bili-header .bili-header__bar span,
html[data-aegis-active="1"][data-aegis-site="bilibili"][data-aegis-cat-home="1"][data-aegis-route="bilibili.home"] .bili-header .bili-header__bar svg {
  color: #18181b !important;
  fill: currentColor;
}
`;

writeFileSync(resolve(dist, "purify.css"), `${ALL_SITES_CSS}\n${HOMEPAGE_RESCUE_CSS}`);
writeFileSync(resolve(icons, "blade.svg"), readFileSync(resolve(here, "../icons/blade.svg")));

for (const size of [16, 32, 48, 128]) {
  writeFileSync(resolve(icons, `icon${size}.png`), bladePng(size));
}

const LOCALES_EN = {
  extName: { message: "Exscind Focus: Hide Shorts, X & Reddit Feeds" },
  extShortName: { message: "Exscind Focus" },
  extDescription: {
    message:
      "Hide YouTube Shorts, home feeds & trending on 10 sites while keeping Search. Mindful Focus Lock with 60s + 50-char cooldown.",
  },
};

const LOCALES_ZH = {
  extName: { message: "Exscind Focus 剔刃：B站/YouTube 去推荐与专注锁" },
  extShortName: { message: "Exscind Focus" },
  extDescription: {
    message: "打开B站查资料却连刷两小时？不封死网站，只藏起首页推荐和热榜，保留搜索与收藏。想提前解锁先写50字理由等1分钟。",
  },
};

mkdirSync(resolve(dist, "_locales/en"), { recursive: true });
mkdirSync(resolve(dist, "_locales/zh_CN"), { recursive: true });
writeFileSync(resolve(dist, "_locales/en/messages.json"), `${JSON.stringify(LOCALES_EN, null, 2)}\n`);
writeFileSync(resolve(dist, "_locales/zh_CN/messages.json"), `${JSON.stringify(LOCALES_ZH, null, 2)}\n`);

const hosts = [...PRESET_SITE_HOSTS];

const manifest = {
  manifest_version: 3,
  default_locale: "en",
  name: "__MSG_extName__",
  short_name: "__MSG_extShortName__",
  version: pkg.version,
  description: "__MSG_extDescription__",
  action: {
    default_title: "__MSG_extName__",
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
  permissions: ["storage", "alarms", "scripting", "tabs"],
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
// sit on top of that, so the raw file is larger than 3KB. Stage A keeps the
// existing 8192 raw-byte cap and does not rewrite this injector to shrink it.
if (bootstrapBytes > 8192) {
  throw new Error(`bootstrap.js is ${bootstrapBytes} bytes; keep the document_start bundle under 8KB raw`);
}

const required = ["background.js", "popup.html", "guard.html", "onboarding.html", "options.html", "purify.css", "bootstrap.js", "intent-host.js", "portal.js"];
for (const file of required) {
  statSync(resolve(dist, file));
}

console.log(`exscind dist ready, bootstrap ${bootstrapBytes} bytes (${bootstrapGzip} gzip)`);
