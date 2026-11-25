/**
 * Pack the public-beta extension zip for Cloudflare Pages / GitHub Releases.
 *
 * Usage:
 *   pnpm pack:beta
 *   pnpm pack:beta -- --allow-placeholder          # local rehearsal only
 *   pnpm pack:beta -- --allow-placeholder --copy-web
 *
 * Env (optional overrides; otherwise apps/extension/.env.production):
 *   VITE_API_BASE_URL, VITE_WEB_BASE_URL, VITE_INSTALL_URL, VITE_RELEASE_MODE
 */

import { createHash } from "node:crypto";
import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BETA_NAME = "exscind-v1.1.0-beta";
const ZIP_NAME = `${BETA_NAME}.zip`;
const SHA_NAME = `${BETA_NAME}.sha256.txt`;
const DIST = path.join(root, "apps/extension/dist");
const RELEASE_DIR = path.join(root, "release");
const WEB_DOWNLOADS = path.join(root, "apps/web/public/downloads");
const EXTENSION_ENV = path.join(root, "apps/extension/.env.production");

const args = new Set(process.argv.slice(2).filter((arg) => arg !== "--"));
const allowPlaceholder = args.has("--allow-placeholder");
const copyWeb = args.has("--copy-web");
const unknown = [...args].filter(
  (arg) => arg !== "--allow-placeholder" && arg !== "--copy-web",
);
if (unknown.length > 0) {
  console.error(`Unknown flag(s): ${unknown.join(", ")}`);
  console.error("Supported: --allow-placeholder, --copy-web");
  process.exit(1);
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

function readEnvFile(file) {
  const values = new Map();
  const text = readFileSync(file, "utf8");
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.length === 0 || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 0) continue;
    values.set(trimmed.slice(0, eq), trimmed.slice(eq + 1).trim());
  }
  return values;
}

function effectiveEnv() {
  const fileEnv = readEnvFile(EXTENSION_ENV);
  const keys = [
    "VITE_RELEASE_MODE",
    "VITE_API_BASE_URL",
    "VITE_WEB_BASE_URL",
    "VITE_INSTALL_URL",
  ];
  const out = {};
  for (const key of keys) {
    const fromProcess = process.env[key]?.trim();
    out[key] = fromProcess && fromProcess.length > 0 ? fromProcess : (fileEnv.get(key) ?? "");
  }
  return out;
}

function assertPackagingEnv(env) {
  const api = env.VITE_API_BASE_URL;
  if (api.length === 0) fail("VITE_API_BASE_URL is required");
  const blocked = ["example.workers.dev", "localhost", "127.0.0.1"];
  const hit = blocked.find((token) => api.includes(token));
  if (hit && !allowPlaceholder) {
    fail(
      `VITE_API_BASE_URL still points at a placeholder (${hit}). ` +
        `Set a real workers.dev origin, or pass --allow-placeholder for local rehearsal only.`,
    );
  }
  if (env.VITE_RELEASE_MODE !== "public_beta") {
    fail(`VITE_RELEASE_MODE must be public_beta, got ${env.VITE_RELEASE_MODE || "(empty)"}`);
  }
}

function run(command, commandArgs, options = {}) {
  const result = spawnSync(command, commandArgs, {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env, ...options.env },
    shell: false,
  });
  if (result.status !== 0) {
    fail(`${command} ${commandArgs.join(" ")} failed with status ${result.status ?? "null"}`);
  }
}

function walkFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walkFiles(full);
    return [full];
  });
}

function shouldSkip(relative) {
  const base = path.basename(relative);
  if (base === ".DS_Store") return true;
  if (base.endsWith(".map")) return true;
  if (base.startsWith(".")) return true;
  return false;
}

/**
 * Write a store-only zip (no compression) with entries rooted at the archive
 * root — no outer folder, no nested dist/. Uses the system `zip` CLI.
 */
function writeZipWithCli(sourceDir, zipPath) {
  const files = walkFiles(sourceDir)
    .map((file) => path.relative(sourceDir, file))
    .filter((relative) => !shouldSkip(relative))
    .sort();
  if (files.length === 0) fail(`${sourceDir} has no packable files`);
  if (!files.includes("manifest.json")) {
    fail("apps/extension/dist/manifest.json is missing; run the extension build first");
  }

  rmSync(zipPath, { force: true });
  // -X strip extra attrs; -q quiet; paths are relative so zip root == dist root
  const result = spawnSync("zip", ["-X", "-q", zipPath, ...files], {
    cwd: sourceDir,
    stdio: "inherit",
  });
  if (result.status !== 0) {
    fail(`zip failed with status ${result.status ?? "null"} (is the zip CLI installed?)`);
  }
}

function sha256File(file) {
  const hash = createHash("sha256");
  hash.update(readFileSync(file));
  return hash.digest("hex");
}

const env = effectiveEnv();
assertPackagingEnv(env);

console.log(`pack-beta: API ${env.VITE_API_BASE_URL}${allowPlaceholder ? " (placeholder allowed)" : ""}`);

const buildEnv = {
  VITE_RELEASE_MODE: env.VITE_RELEASE_MODE,
  VITE_API_BASE_URL: env.VITE_API_BASE_URL,
  VITE_WEB_BASE_URL: env.VITE_WEB_BASE_URL,
  VITE_INSTALL_URL: env.VITE_INSTALL_URL,
};

run("pnpm", ["--filter", "@aegis/extension", "build"], { env: buildEnv });
run("pnpm", ["--filter", "@aegis/web", "build"], { env: buildEnv });
run("node", ["scripts/verify-prod-build.mjs"]);

if (!statSync(DIST, { throwIfNoEntry: false })?.isDirectory()) {
  fail("apps/extension/dist is missing after build");
}

mkdirSync(RELEASE_DIR, { recursive: true });
const zipPath = path.join(RELEASE_DIR, ZIP_NAME);
const shaPath = path.join(RELEASE_DIR, SHA_NAME);

writeZipWithCli(DIST, zipPath);
const digest = sha256File(zipPath);
writeFileSync(shaPath, `${digest}  ${ZIP_NAME}\n`, "utf8");

if (copyWeb) {
  mkdirSync(WEB_DOWNLOADS, { recursive: true });
  copyFileSync(zipPath, path.join(WEB_DOWNLOADS, ZIP_NAME));
  copyFileSync(shaPath, path.join(WEB_DOWNLOADS, SHA_NAME));
  console.log(`pack-beta: copied zip + sha256 to apps/web/public/downloads/`);
}

console.log(`pack-beta: wrote ${path.relative(root, zipPath)}`);
console.log(`pack-beta: wrote ${path.relative(root, shaPath)}`);
console.log(`pack-beta: sha256 ${digest}`);
console.log("pack-beta ok");
