import type { DeclarativeRule, RulesManifest, SiteRuleSet } from "@aegis/core";

/** Selectors and route patterns must stay declarative. No remote code. */
const EXECUTABLE =
  /(?:javascript\s*:|@import|url\s*\(|expression\s*\(|<\s*script|<\/|<\s*\/?\s*[a-z]|-moz-binding|behavior\s*:)/i;

export function containsExecutable(value: string): boolean {
  return EXECUTABLE.test(value);
}

export function ruleIsUnsafe(rule: DeclarativeRule): boolean {
  const fields = [
    rule.id,
    rule.selector,
    rule.routePattern,
    rule.version,
    ...rule.hides,
    ...rule.preserves,
  ];
  return fields.some(containsExecutable);
}

export function circuitKey(ruleId: string, ruleVersion: string): string {
  return `${ruleId}\n${ruleVersion}`;
}

/**
 * Copy the manifest and mark tripped `(ruleId, ruleVersion)` pairs `degraded`.
 * Unsafe rules are dropped so the response never carries executable content.
 * A newer `ruleVersion` is a different key and stays at its authored status.
 */
export function projectManifest(
  manifest: RulesManifest,
  degradedKeys: ReadonlySet<string>,
): RulesManifest {
  const sites: SiteRuleSet[] = [];
  for (const site of manifest.sites) {
    const rules: DeclarativeRule[] = [];
    for (const rule of site.rules) {
      if (ruleIsUnsafe(rule)) continue;
      const status = degradedKeys.has(circuitKey(rule.id, rule.version))
        ? "degraded"
        : rule.status;
      rules.push({
        id: rule.id,
        selector: rule.selector,
        routePattern: rule.routePattern,
        version: rule.version,
        status,
        scope: rule.scope,
        category: rule.category,
        hides: [...rule.hides],
        preserves: [...rule.preserves],
        ...(rule.page !== undefined ? { page: rule.page } : {}),
      });
    }
    sites.push({
      siteId: site.siteId,
      hostPatterns: [...site.hostPatterns],
      rules,
    });
  }
  return {
    schemaVersion: 1,
    version: manifest.version,
    sites,
  };
}
