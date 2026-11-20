import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const DIST = path.resolve("apps/extension/dist");
const BOOTSTRAP_BUDGET = 8192;

test.describe("MV3 store compliance", () => {
  test("ships a static Manifest V3 package without remote code or a service-worker interval", () => {
    const manifest = JSON.parse(readFileSync(path.join(DIST, "manifest.json"), "utf8")) as {
      manifest_version: number;
      name: string;
      short_name: string;
      background: { service_worker: string; type: string };
    };
    expect(manifest.manifest_version).toBe(3);
    expect(manifest.name).toBe("Exscind 剔刃");
    expect(manifest.short_name).toBe("Exscind");
    expect(manifest.background).toEqual({ service_worker: "background.js", type: "module" });

    const files = walk(DIST).filter((file) => /\.(js|html|css|json|svg)$/.test(file));
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const source = readFileSync(file, "utf8");
      const relative = path.relative(DIST, file);
      expect(source, relative).not.toMatch(/\beval\s*\(/);
      expect(source, relative).not.toMatch(/new\s+Function\s*\(/);
      expect(source, relative).not.toMatch(/<script[^>]*\ssrc\s*=\s*["']https?:/i);
    }

    const background = readFileSync(path.join(DIST, "background.js"), "utf8");
    expect(background).not.toMatch(/setInterval\s*\(/);
    expect(background).toContain("chrome://extensions");
    expect(background).toContain("edge://extensions");
    expect(background).toContain('getURL("guard.html")');
    expect(background).toContain("?reason=extensions_tamper");

    const bootstrap = statSync(path.join(DIST, "bootstrap.js"));
    expect(bootstrap.size).toBeLessThanOrEqual(BOOTSTRAP_BUDGET);
    expect(bootstrap.size).toBeGreaterThan(0);

    for (const size of [16, 32, 48, 128]) {
      const icon = readFileSync(path.join(DIST, "icons", `icon${size}.png`));
      expect(icon.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    }
    const blade = readFileSync(path.join(DIST, "icons", "blade.svg"), "utf8");
    expect(blade).toContain("<svg");
  });
});

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) return walk(file);
    return [file];
  });
}
