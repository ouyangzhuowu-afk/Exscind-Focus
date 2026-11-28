import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

function collectTsxFiles(dir: string): string[] {
  const results: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) {
      results.push(...collectTsxFiles(full));
    } else if (name.endsWith(".tsx") && !name.endsWith(".test.tsx")) {
      results.push(full);
    }
  }
  return results;
}

describe("extension CSS class coverage", () => {
  it("defines every static className used in extension pages and ui in extension.css", () => {
    const extRoot = path.resolve(__dirname, "../..");
    const css = readFileSync(path.join(extRoot, "src/ui/extension.css"), "utf8");
    const files = [
      ...collectTsxFiles(path.join(extRoot, "src/pages")),
      ...collectTsxFiles(path.join(extRoot, "src/ui")),
    ];

    const missing: Array<{ file: string; cls: string }> = [];
    const attrPattern = /className\s*=\s*"([^"]+)"/g;

    for (const file of files) {
      const source = readFileSync(file, "utf8");
      for (const match of source.matchAll(attrPattern)) {
        const classes = (match[1] ?? "").trim().split(/\s+/).filter(Boolean);
        for (const cls of classes) {
          const escaped = cls.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          const selectorRegex = new RegExp(`\\.${escaped}(?=[\\s.,:#\\[>~+{\\)]|$)`);
          if (!selectorRegex.test(css)) {
            missing.push({ file: path.relative(extRoot, file), cls });
          }
        }
      }
    }

    expect(missing).toEqual([]);
  });
});
