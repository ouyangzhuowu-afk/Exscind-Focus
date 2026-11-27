import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "apps/extension/dist");
const releaseDir = path.join(root, "release");
const webDownloads = path.join(root, "apps/web/public/downloads");

const STORE_ZIP = "exscind-store-v1.4.0.zip";
const STORE_LEGACY_ZIP = "exscind-store-v1.0.0.zip";
const WEB_ZIP = "exscind-v1.0.0-beta.zip";
const WEB_SHA = "exscind-v1.0.0-beta.sha256.txt";

function fail(message) {
  console.error(message);
  process.exit(1);
}

for (const req of [
  "manifest.json",
  "_locales/en/messages.json",
  "_locales/zh_CN/messages.json",
  "bootstrap.js",
  "purify.css",
  "background.js",
  "portal.js",
  "icons/icon16.png",
  "icons/icon32.png",
  "icons/icon48.png",
  "icons/icon128.png",
]) {
  const full = path.join(dist, req);
  if (!statSync(full, { throwIfNoEntry: false })?.isFile()) {
    fail(`Missing required extension artifact: apps/extension/dist/${req}`);
  }
}

const bootstrapBytes = statSync(path.join(dist, "bootstrap.js")).size;
if (bootstrapBytes > 8192) {
  fail(`bootstrap.js is ${bootstrapBytes} bytes (> 8192 cap)`);
}

mkdirSync(releaseDir, { recursive: true });
mkdirSync(webDownloads, { recursive: true });

const storeZipPath = path.join(releaseDir, STORE_ZIP);
rmSync(storeZipPath, { force: true });

if (process.platform === "win32") {
  const escapedDist = dist.replace(/'/g, "''");
  const escapedOut = storeZipPath.replace(/'/g, "''");
  const ps = `Compress-Archive -Path '${escapedDist}\\*' -DestinationPath '${escapedOut}' -Force`;
  const res = spawnSync("powershell", ["-NoProfile", "-Command", ps], {
    cwd: root,
    stdio: "inherit",
  });
  if (res.status !== 0) {
    fail(`PowerShell Compress-Archive failed with status ${res.status ?? "null"}`);
  }
} else {
  const res = spawnSync("zip", ["-r", "-X", "-q", storeZipPath, "."], {
    cwd: dist,
    stdio: "inherit",
  });
  if (res.status !== 0) {
    fail(`zip failed with status ${res.status ?? "null"}`);
  }
}

const digest = createHash("sha256").update(readFileSync(storeZipPath)).digest("hex");
copyFileSync(storeZipPath, path.join(releaseDir, STORE_LEGACY_ZIP));
copyFileSync(storeZipPath, path.join(webDownloads, WEB_ZIP));
writeFileSync(path.join(webDownloads, WEB_SHA), `${digest}  ${WEB_ZIP}\n`, "utf8");

console.log(`package-store: wrote release/${STORE_ZIP} (${statSync(storeZipPath).size} bytes)`);
console.log(`package-store: synced release/${STORE_LEGACY_ZIP}`);
console.log(`package-store: synced apps/web/public/downloads/${WEB_ZIP}`);
console.log(`package-store: sha256 ${digest}`);
