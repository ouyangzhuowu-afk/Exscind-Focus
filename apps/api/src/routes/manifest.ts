import type { Hono } from "hono";
import type { AppEnv } from "../context";
import { circuitKey, projectManifest } from "../domain/safety";
import { preflight, PUBLIC_JSON_HEADERS } from "../http";

export function registerManifestRoutes(app: Hono<AppEnv>): void {
  app.options("/v1/rules/manifest.json", (c) => preflight(c, "GET, OPTIONS"));
  app.get("/v1/rules/manifest.json", async (c) => {
    const storage = c.get("storage");
    const [manifest, degraded] = await Promise.all([
      storage.getManifest(),
      storage.listDegraded(),
    ]);
    const tripped = new Set(
      degraded.map((row) => circuitKey(row.ruleId, row.ruleVersion)),
    );
    const projected = projectManifest(manifest, tripped);
    return c.json(projected, 200, {
      "cache-control": "public, max-age=60",
      ...PUBLIC_JSON_HEADERS,
    });
  });
}
