import type { PageRouteId, RulesManifest } from "@aegis/core";
import { parseRulesManifest } from "@aegis/core";
import { generateAllSitesCss } from "@aegis/rules";
import { RULES_URL } from "../shared/endpoints";

export interface RemoteRulePack {
  css: string;
  version: string;
  degradedRoutes: PageRouteId[];
}

function degradedRoutesOf(manifest: RulesManifest): PageRouteId[] {
  const routes: PageRouteId[] = [];
  const seen = new Set<PageRouteId>();
  for (const site of manifest.sites) {
    for (const rule of site.rules) {
      if (rule.status !== "degraded" || rule.page === undefined || seen.has(rule.page)) continue;
      seen.add(rule.page);
      routes.push(rule.page);
    }
  }
  return routes;
}

/** Route-gated CSS plus every page the manifest has marked degraded. */
export function compileRemoteManifest(input: unknown): RemoteRulePack {
  const manifest = parseRulesManifest(input);
  return {
    css: generateAllSitesCss(manifest),
    version: manifest.version,
    degradedRoutes: degradedRoutesOf(manifest),
  };
}

export async function fetchRemoteRules(
  fetchImpl: typeof fetch,
  timeoutMs = 4000,
): Promise<RemoteRulePack | null> {
  try {
    const response = await fetchImpl(RULES_URL, { signal: AbortSignal.timeout(timeoutMs) });
    if (!response.ok) return null;
    const json: unknown = await response.json();
    return compileRemoteManifest(json);
  } catch {
    return null;
  }
}
