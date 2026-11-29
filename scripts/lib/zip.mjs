import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { deflateRawSync, inflateRawSync } from "node:zlib";

const EXTENSION_PKG_PATH = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../apps/extension/package.json",
);

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let crc = i;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc & 1) !== 0 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
    }
    table[i] = crc >>> 0;
  }
  return table;
})();

const OLLAMA_DEFAULTS = [
  "http://localhost:11434/v1/chat/completions",
  "http://127.0.0.1:11434/v1/chat/completions",
  "localhost:11434",
];

// Deterministic DOS timestamp: 2026-01-01 00:00:00
const FIXED_DOS_TIME = 0;
const FIXED_DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1;
const UTF8_FLAG = 0x0800;

function crc32(buffer) {
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    crc = CRC_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function walkFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walkFiles(full);
    return [full];
  });
}

function shouldSkip(relativePosix) {
  const parts = relativePosix.split("/");
  const base = parts[parts.length - 1] ?? "";
  if (base === ".DS_Store") return true;
  if (base.endsWith(".map")) return true;
  if (parts.some((part) => part.startsWith(".") && part !== "_locales")) return true;
  return false;
}

function stripOllamaLocalDefaults(source) {
  let result = source;
  for (const token of OLLAMA_DEFAULTS) {
    result = result.replaceAll(token, "");
  }
  return result;
}

/**
 * Write a deterministic PKZIP archive with strict POSIX forward-slash paths.
 */
export function writeDeterministicZip(sourceDir, outZipPath) {
  const entries = walkFiles(sourceDir)
    .map((file) => {
      const posixPath = path.relative(sourceDir, file).split(path.sep).join("/");
      return { file, posixPath };
    })
    .filter(({ posixPath }) => !shouldSkip(posixPath))
    .sort((a, b) => (a.posixPath < b.posixPath ? -1 : a.posixPath > b.posixPath ? 1 : 0));

  if (entries.length === 0) {
    throw new Error(`No packable files found in ${sourceDir}`);
  }

  const localChunks = [];
  const centralChunks = [];
  let offset = 0;

  for (const { file, posixPath } of entries) {
    if (posixPath.includes("\\") || posixPath.startsWith("/")) {
      throw new Error(`Invalid zip path: ${posixPath}`);
    }
    const raw = readFileSync(file);
    const deflated = deflateRawSync(raw, { level: 9 });
    const useDeflate = deflated.length < raw.length;
    const method = useDeflate ? 8 : 0;
    const payload = useDeflate ? deflated : raw;
    const crc = crc32(raw);
    const nameBuf = Buffer.from(posixPath, "utf8");

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(UTF8_FLAG, 6);
    local.writeUInt16LE(method, 8);
    local.writeUInt16LE(FIXED_DOS_TIME, 10);
    local.writeUInt16LE(FIXED_DOS_DATE, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(payload.length, 18);
    local.writeUInt32LE(raw.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE((3 << 8) | 20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(UTF8_FLAG, 8);
    central.writeUInt16LE(method, 10);
    central.writeUInt16LE(FIXED_DOS_TIME, 12);
    central.writeUInt16LE(FIXED_DOS_DATE, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(payload.length, 20);
    central.writeUInt32LE(raw.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE((0o100644 << 16) >>> 0, 38);
    central.writeUInt32LE(offset, 42);

    localChunks.push(local, nameBuf, payload);
    centralChunks.push(central, nameBuf);
    offset += local.length + nameBuf.length + payload.length;
  }

  const centralDir = Buffer.concat(centralChunks);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  const archive = Buffer.concat([...localChunks, centralDir, eocd]);
  mkdirSync(path.dirname(outZipPath), { recursive: true });
  rmSync(outZipPath, { force: true });
  writeFileSync(outZipPath, archive);

  return {
    entryCount: entries.length,
    sizeBytes: archive.length,
    sha256: createHash("sha256").update(archive).digest("hex"),
  };
}

/**
 * Parse and extract all entries from a ZIP archive into a Map<posixPath, Buffer>.
 */
export function readZipEntries(zipPath) {
  const buf = readFileSync(zipPath);
  let eocdOffset = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65_557); i -= 1) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) {
    throw new Error(`${zipPath} is not a valid ZIP archive (missing EOCD)`);
  }

  const entryCount = buf.readUInt16LE(eocdOffset + 10);
  let cdOffset = buf.readUInt32LE(eocdOffset + 16);
  const files = new Map();

  for (let i = 0; i < entryCount; i += 1) {
    if (buf.readUInt32LE(cdOffset) !== 0x02014b50) {
      throw new Error(`Corrupt ZIP central directory header at offset ${cdOffset}`);
    }
    const method = buf.readUInt16LE(cdOffset + 10);
    const expectedCrc = buf.readUInt32LE(cdOffset + 16);
    const compSize = buf.readUInt32LE(cdOffset + 20);
    const uncompSize = buf.readUInt32LE(cdOffset + 24);
    const nameLen = buf.readUInt16LE(cdOffset + 28);
    const extraLen = buf.readUInt16LE(cdOffset + 30);
    const commentLen = buf.readUInt16LE(cdOffset + 32);
    const localOffset = buf.readUInt32LE(cdOffset + 42);
    const name = buf.subarray(cdOffset + 46, cdOffset + 46 + nameLen).toString("utf8");

    if (buf.readUInt32LE(localOffset) !== 0x04034b50) {
      throw new Error(`Corrupt local header for ${name}`);
    }
    const localNameLen = buf.readUInt16LE(localOffset + 26);
    const localExtraLen = buf.readUInt16LE(localOffset + 28);
    const dataStart = localOffset + 30 + localNameLen + localExtraLen;
    const compressed = buf.subarray(dataStart, dataStart + compSize);

    let data;
    if (method === 0) {
      data = Buffer.from(compressed);
    } else if (method === 8) {
      data = inflateRawSync(compressed);
    } else {
      throw new Error(`Unsupported ZIP compression method ${method} for ${name}`);
    }

    if (data.length !== uncompSize) {
      throw new Error(`ZIP size mismatch for ${name}: expected ${uncompSize}, got ${data.length}`);
    }
    if (crc32(data) !== expectedCrc) {
      throw new Error(`ZIP CRC mismatch for ${name}`);
    }
    files.set(name, data);
    cdOffset += 46 + nameLen + extraLen + commentLen;
  }

  return {
    files,
    sizeBytes: buf.length,
    sha256: createHash("sha256").update(buf).digest("hex"),
  };
}

function assertPngDimensions(buffer, expectedSize, label) {
  if (buffer.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") {
    throw new Error(`${label} is not a valid PNG`);
  }
  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  if (width !== expectedSize || height !== expectedSize) {
    throw new Error(`${label} dimensions ${width}x${height} do not match expected ${expectedSize}x${expectedSize}`);
  }
}

/**
 * Verify Chrome Web Store / Edge Add-ons MV3 submission compliance inside the ZIP.
 */
export function verifyExtensionZip(
  zipPath,
  { allowPlaceholder = false, locales = ["en", "zh_CN"] } = {},
) {
  const { files, sizeBytes, sha256 } = readZipEntries(zipPath);
  const names = [...files.keys()];
  if (names.length === 0) throw new Error(`${zipPath} is empty`);

  for (const name of names) {
    if (name.includes("\\")) {
      throw new Error(`${zipPath} contains backslash path "${name}" (store upload requires POSIX "/")`);
    }
    if (name.startsWith("/") || name.includes("..")) {
      throw new Error(`${zipPath} contains unsafe path "${name}"`);
    }
    if (name.endsWith(".map") || name.endsWith(".DS_Store")) {
      throw new Error(`${zipPath} contains forbidden artifact "${name}"`);
    }
  }

  const manifestBuf = files.get("manifest.json");
  if (!manifestBuf) throw new Error(`${zipPath} missing root manifest.json`);
  const manifest = JSON.parse(manifestBuf.toString("utf8"));
  if (manifest.manifest_version !== 3) {
    throw new Error(`Expected manifest_version 3, got ${manifest.manifest_version}`);
  }
  if (manifest.default_locale !== "en") {
    throw new Error(`Expected default_locale "en", got ${manifest.default_locale}`);
  }
  const expectedVersion = JSON.parse(readFileSync(EXTENSION_PKG_PATH, "utf8")).version;
  if (manifest.version !== expectedVersion) {
    throw new Error(`Expected version "${expectedVersion}", got ${manifest.version}`);
  }

  if (!locales.includes("zh_CN") && names.some((name) => name.startsWith("_locales/zh_CN/"))) {
    throw new Error(`${zipPath} unexpectedly contains _locales/zh_CN/ in an English-only store build`);
  }

  for (const loc of locales) {
    const msgBuf = files.get(`_locales/${loc}/messages.json`);
    if (!msgBuf) throw new Error(`${zipPath} missing _locales/${loc}/messages.json`);
    const messages = JSON.parse(msgBuf.toString("utf8"));
    const extName = messages.extName?.message ?? "";
    const extDesc = messages.extDescription?.message ?? "";
    if ([...extName].length === 0 || [...extName].length > 45) {
      throw new Error(`_locales/${loc} extName length out of bounds: ${[...extName].length}`);
    }
    if ([...extDesc].length === 0 || [...extDesc].length > 132) {
      throw new Error(`_locales/${loc} extDescription exceeds 132 chars: ${[...extDesc].length}`);
    }
    if (loc === "en" && /[\u4e00-\u9fff]/.test(JSON.stringify(messages))) {
      throw new Error("_locales/en/messages.json contains Chinese characters");
    }
  }

  const requiredFiles = [
    manifest.background?.service_worker,
    manifest.options_page,
    manifest.action?.default_popup,
    "guard.html",
    "onboarding.html",
    "portal.js",
    "intent-host.js",
    ...(manifest.content_scripts ?? []).flatMap((cs) => [...(cs.js ?? []), ...(cs.css ?? [])]),
  ].filter((item) => typeof item === "string" && item.length > 0);

  for (const req of requiredFiles) {
    if (!files.has(req)) {
      throw new Error(`${zipPath} missing referenced file ${req}`);
    }
  }

  for (const [sizeKey, iconPath] of Object.entries(manifest.icons ?? {})) {
    const iconBuf = files.get(iconPath);
    if (!iconBuf) throw new Error(`${zipPath} missing icon ${iconPath}`);
    assertPngDimensions(iconBuf, Number(sizeKey), iconPath);
  }
  for (const [sizeKey, iconPath] of Object.entries(manifest.action?.default_icon ?? {})) {
    const iconBuf = files.get(iconPath);
    if (!iconBuf) throw new Error(`${zipPath} missing action icon ${iconPath}`);
    assertPngDimensions(iconBuf, Number(sizeKey), iconPath);
  }

  for (const [name, data] of files.entries()) {
    if (!name.endsWith(".js")) continue;
    const source = data.toString("utf8");
    if (/\beval\s*\(/.test(source) || /new\s+Function\s*\(/.test(source)) {
      throw new Error(`${zipPath}:${name} contains eval or new Function`);
    }
    const clean = stripOllamaLocalDefaults(source);
    if (clean.includes("localhost") || clean.includes("127.0.0.1")) {
      throw new Error(`${zipPath}:${name} contains loopback host`);
    }
    if (!allowPlaceholder && clean.includes("example.workers.dev")) {
      throw new Error(
        `${zipPath}:${name} still uses placeholder API host example.workers.dev. ` +
          `Rebuild @aegis/extension with production VITE_API_BASE_URL first (or pass --allow-placeholder).`,
      );
    }
  }

  return {
    version: manifest.version,
    entryCount: names.length,
    sizeBytes,
    sha256,
    entries: names,
  };
}
