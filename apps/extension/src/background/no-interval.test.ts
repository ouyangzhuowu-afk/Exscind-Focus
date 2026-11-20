import { readdirSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = resolve(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return path.endsWith(".ts") ? [path] : [];
  });
}

describe("service worker timers", () => {
  it("does not schedule work with a repeating timer", () => {
    const root = resolve(process.cwd(), "src/background");
    const sources = files(root).map((path) => readFileSync(path, "utf8")).join("\n");
    expect(sources).not.toMatch(/setInterval\s*\(/);
    expect(sources).toContain("chrome.alarms");
  });
});
