import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  publicDir: false,
  build: {
    outDir: "dist",
    emptyOutDir: false,
    sourcemap: false,
    minify: "esbuild",
    rollupOptions: {
      input: { portal: resolve("src/content/portal.ts") },
      output: {
        format: "iife",
        name: "ExscindPortal",
        entryFileNames: "portal.js",
        inlineDynamicImports: true,
      },
    },
  },
});
