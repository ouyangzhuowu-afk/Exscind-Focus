import { copyFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

function privacyFallback(): Plugin {
  return {
    name: "exscind-privacy-fallback",
    apply: "build",
    closeBundle() {
      const dist = resolve("dist");
      mkdirSync(resolve(dist, "privacy"), { recursive: true });
      copyFileSync(resolve(dist, "index.html"), resolve(dist, "privacy", "index.html"));
    },
  };
}

export default defineConfig({
  plugins: [react(), privacyFallback()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
