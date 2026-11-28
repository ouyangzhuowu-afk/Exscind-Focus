import { copyFileSync, cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { verifyExtensionZip, writeDeterministicZip } from "./lib/zip.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "apps/extension/dist");
const releaseDir = path.join(root, "release");
const webDownloads = path.join(root, "apps/web/public/downloads");

const args = new Set(process.argv.slice(2).filter((arg) => arg !== "--"));
const allowPlaceholder = args.has("--allow-placeholder");
const unknown = [...args].filter((arg) => arg !== "--allow-placeholder");
if (unknown.length > 0) {
  console.error(`Unknown flag(s): ${unknown.join(", ")}`);
  console.error("Supported: --allow-placeholder");
  process.exit(1);
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

const manifestPath = path.join(dist, "manifest.json");
if (!statSync(manifestPath, { throwIfNoEntry: false })?.isFile()) {
  fail("Missing apps/extension/dist/manifest.json; run pnpm --filter @aegis/extension build first");
}
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const version = manifest.version;
const WEB_ZIP = `exscind-v${version}.zip`;
const WEB_SHA = `exscind-v${version}.sha256.txt`;
const storeZipName = `exscind-store-v${version}.zip`;
const storeShaName = `exscind-store-v${version}.sha256.txt`;

const bootstrapBytes = statSync(path.join(dist, "bootstrap.js"), { throwIfNoEntry: false })?.size ?? 0;
if (bootstrapBytes === 0 || bootstrapBytes > 8192) {
  fail(`bootstrap.js is ${bootstrapBytes} bytes (must be 1..8192)`);
}

// Reset release/ completely so stale archives or partial unpacked folders cannot accumulate.
rmSync(releaseDir, { recursive: true, force: true });
mkdirSync(releaseDir, { recursive: true });
mkdirSync(webDownloads, { recursive: true });
for (const entry of readdirSync(webDownloads)) {
  if (/^exscind-v.*\.(zip|sha256\.txt)$/.test(entry)) {
    rmSync(path.join(webDownloads, entry), { force: true });
  }
}

const storeZipPath = path.join(releaseDir, storeZipName);
const storeShaPath = path.join(releaseDir, storeShaName);
const unpackedPath = path.join(releaseDir, "exscind-unpacked");

writeDeterministicZip(dist, storeZipPath);

let verified;
try {
  verified = verifyExtensionZip(storeZipPath, { allowPlaceholder });
} catch (error) {
  rmSync(storeZipPath, { force: true });
  fail(error instanceof Error ? error.message : String(error));
}

writeFileSync(storeShaPath, `${verified.sha256}  ${storeZipName}\n`, "utf8");
cpSync(dist, unpackedPath, { recursive: true });
copyFileSync(storeZipPath, path.join(webDownloads, WEB_ZIP));
writeFileSync(path.join(webDownloads, WEB_SHA), `${verified.sha256}  ${WEB_ZIP}\n`, "utf8");

console.log(
  `package-store: wrote release/${storeZipName} (${verified.sizeBytes} bytes, ${verified.entryCount} POSIX entries)`,
);
console.log(`package-store: wrote release/${storeShaName}`);
console.log(`package-store: synced release/exscind-unpacked/`);
console.log(`package-store: synced apps/web/public/downloads/${WEB_ZIP}`);
console.log(`package-store: sha256 ${verified.sha256}`);
