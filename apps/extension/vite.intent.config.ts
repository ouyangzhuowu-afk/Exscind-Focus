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
      input: { intentHost: resolve("src/content/intent-host.ts") },
      output: {
        format: "iife",
        name: "ExscindIntentHost",
        entryFileNames: "intent-host.js",
        inlineDynamicImports: true,
      },
    },
  },
});
