import type {
  DeclarativeRule,
  PageRouteId,
  RulesManifest,
  SiteId,
} from "@aegis/core";
import { assertSafeSelector } from "./selectorSafety";

function rulePrefix(siteId: SiteId, rule: DeclarativeRule): string {
  const active = `html[data-aegis-active="1"][data-aegis-site="${siteId}"][data-aegis-cat-${rule.category}="1"]`;
  switch (rule.scope) {
    case "site":
      return active;
    case "similar_path":
    case "current_page": {
      const route: PageRouteId | undefined = rule.page;
      if (route === undefined) {
        throw new Error(`Rule ${rule.id} needs a page route`);
      }
      return `${active}[data-aegis-route="${route}"]`;
    }
    default: {
      const exhaustive: never = rule.scope;
      return exhaustive;
    }
  }
}

function declarationLines(selector: string): readonly string[] {
  if (selector.endsWith("::placeholder")) {
    return ["color: transparent !important;", "opacity: 0 !important;"];
  }
  return ["display: none !important;"];
}

function emitRule(siteId: SiteId, rule: DeclarativeRule): string {
  switch (rule.status) {
    case "degraded":
      return "";
    case "active":
      break;
    default: {
      const exhaustive: never = rule.status;
      throw new Error(exhaustive);
    }
  }
  const prefix = rulePrefix(siteId, rule);
  const blocks: string[] = [];
  for (const hide of rule.hides) {
    assertSafeSelector(hide);
    const body = declarationLines(hide)
      .map((line) => `  ${line}`)
      .join("\n");
    blocks.push(`${prefix} ${hide} {\n${body}\n}`);
  }
  return blocks.join("\n");
}

/** Static CSS for one preset site. Route gates make removal of `data-aegis-active` instant. */
export function generateSiteCss(manifest: RulesManifest, siteId: SiteId): string {
  const site = manifest.sites.find((candidate) => candidate.siteId === siteId);
  if (site === undefined) {
    throw new Error(`Unknown site ${siteId}`);
  }
  const body = site.rules
    .map((rule) => emitRule(site.siteId, rule))
    .filter((block) => block.length > 0)
    .join("\n");
  return [
    `/* Aegis declarative rules for ${siteId} ${manifest.version}. Static CSS, no remote executable code. */`,
    body,
    "",
  ].join("\n");
}

export function generateAllSitesCss(manifest: RulesManifest): string {
  return `${manifest.sites
    .map((site) => generateSiteCss(manifest, site.siteId).trimEnd())
    .join("\n\n")}\n`;
}
