import type { RulesManifest } from "@aegis/core";
import { BUNDLED_RULES_MANIFEST } from "@aegis/rules";

/** Route id the extension sends on pause (classifyUrl → page route). */
export const YOUTUBE_HOME_RULE_ID = "youtube.home";
/** Per-rule version in the bundled / empty-KV seed (matches extension ruleVersion). */
export const YOUTUBE_HOME_RULE_V1 = "1.0.0";
/** Stand-in for a published successor version in clean-window tests. */
export const YOUTUBE_HOME_RULE_V2 = "2.0.0";

export function cloneManifest(manifest: RulesManifest): RulesManifest {
  return {
    schemaVersion: 1,
    version: manifest.version,
    sites: manifest.sites.map((entry) => ({
      siteId: entry.siteId,
      hostPatterns: [...entry.hostPatterns],
      rules: entry.rules.map((item) => ({
        id: item.id,
        selector: item.selector,
        routePattern: item.routePattern,
        version: item.version,
        status: item.status,
        scope: item.scope,
        category: item.category,
        hides: [...item.hides],
        preserves: [...item.preserves],
        ...(item.page !== undefined ? { page: item.page } : {}),
      })),
    })),
  };
}

/**
 * Empty-KV fallback. Same rule ids and versions the extension reports on
 * pause (`classified.route` + `remoteVersion || BUNDLED_RULES_MANIFEST.version`),
 * so the degraded fuse loop works without a separately uploaded KV document.
 */
export const seedManifest: RulesManifest = cloneManifest(BUNDLED_RULES_MANIFEST);

/** Rule ids present in the current manifest (KV document or {@link seedManifest}). */
export function manifestRuleIds(manifest: RulesManifest): ReadonlySet<string> {
  const ids = new Set<string>();
  for (const entry of manifest.sites) {
    for (const item of entry.rules) ids.add(item.id);
  }
  return ids;
}
