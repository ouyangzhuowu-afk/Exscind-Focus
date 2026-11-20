import { compileRulesToCss, parseRulesManifest } from "@aegis/core";
import { RULES_URL } from "../shared/endpoints";

export function compileRemoteManifest(input: unknown): string {
  const manifest = parseRulesManifest(input);
  return compileRulesToCss(manifest.sites.flatMap((site) => [...site.rules]));
}

export async function fetchRemoteRules(
  fetchImpl: typeof fetch,
): Promise<{ css: string; version: string } | null> {
  try {
    const response = await fetchImpl(RULES_URL);
    if (!response.ok) return null;
    const json: unknown = await response.json();
    const manifest = parseRulesManifest(json);
    return {
      css: compileRulesToCss(manifest.sites.flatMap((site) => [...site.rules])),
      version: manifest.version,
    };
  } catch {
    return null;
  }
}
