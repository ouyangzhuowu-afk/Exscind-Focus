import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";

function slimRules(): Plugin {
  const root = resolve("..", "..");
  const sites = [
    ["bilibili", "packages/rules/sites/bilibili.json"],
    ["youtube", "packages/rules/sites/youtube.json"],
    ["zhihu", "packages/rules/sites/zhihu.json"],
    ["x", "packages/rules/sites/x.json"],
    ["xiaohongshu", "packages/rules/sites/xiaohongshu.json"],
    ["douyin", "packages/rules/sites/douyin.json"],
    ["reddit", "packages/rules/sites/reddit.json"],
    ["instagram", "packages/rules/sites/instagram.json"],
    ["linkedin", "packages/rules/sites/linkedin.json"],
    ["tiktok", "packages/rules/sites/tiktok.json"],
  ] as const;
    const manifest = {
    sites: sites.map(([siteId, file]) => {
      const json = JSON.parse(readFileSync(resolve(root, file), "utf8")) as { hostPatterns: string[] };
      // Subdomains already match the parent suffix, so the document_start bundle keeps one pattern per site family.
      const hostPatterns = json.hostPatterns.filter(
        (pattern, _, all) =>
          !all.some((other) => other !== pattern && (pattern === other || pattern.endsWith(`.${other}`))),
      );
      return { siteId, hostPatterns };
    }),
  };
  const code = `export const BUNDLED_RULES_MANIFEST = ${JSON.stringify(manifest)};\n`;
  const classifier = resolve(root, "packages/rules/src/routeClassifier.ts");
  return {
    name: "slim-rules-for-bootstrap",
    enforce: "pre",
    resolveId(id) {
      if (id === "@aegis/rules") return "\0aegis-rules-classify";
      return null;
    },
    load(id) {
      if (id !== "\0aegis-rules-classify") return null;
      return `export { classifyUrl, pagePath } from ${JSON.stringify(classifier)};`;
    },
    transform(_source, id) {
      const normalized = id.replace(/\\/g, "/");
      if (!normalized.endsWith("/packages/rules/src/loadRules.ts")) return null;
      return { code, map: null };
    },
  };
}

export default defineConfig({
  publicDir: false,
  plugins: [slimRules()],
  build: {
    target: "es2022",
    outDir: "dist",
    emptyOutDir: false,
    sourcemap: false,
    minify: "esbuild",
    rollupOptions: {
      input: { bootstrap: resolve("src/content/bootstrap.ts") },
      output: {
        format: "iife",
        name: "ExscindBootstrap",
        entryFileNames: "bootstrap.js",
        inlineDynamicImports: true,
      },
    },
  },
});
