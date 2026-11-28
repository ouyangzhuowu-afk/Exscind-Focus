import { copyFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

function routeFallbacks(): Plugin {
  return {
    name: "exscind-route-fallbacks",
    apply: "build",
    closeBundle() {
      const dist = resolve("dist");
      for (const route of ["privacy", "terms", "redeem"]) {
        mkdirSync(resolve(dist, route), { recursive: true });
        copyFileSync(resolve(dist, "index.html"), resolve(dist, route, "index.html"));
        copyFileSync(resolve(dist, "index.html"), resolve(dist, `${route}.html`));
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), routeFallbacks()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
