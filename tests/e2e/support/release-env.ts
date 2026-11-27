import { readFileSync } from "node:fs";
import path from "node:path";

export function productionViteValue(file: string, name: string): string {
  const text = readFileSync(path.resolve(file), "utf8");
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.length === 0 || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 0) continue;
    if (trimmed.slice(0, eq) !== name) continue;
    return trimmed.slice(eq + 1).trim();
  }
  throw new Error(`missing ${name} in ${file}`);
}

export function productionApiBase(): string {
  const override = process.env.VITE_API_BASE_URL?.trim();
  const base =
    override && override.length > 0
      ? override
      : productionViteValue("apps/extension/.env.production", "VITE_API_BASE_URL");
  return base.replace(/\/$/, "");
}
