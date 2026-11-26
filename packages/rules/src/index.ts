import type { SiteId } from "@aegis/core";
import { generateAllSitesCss, generateSiteCss } from "./generateCss";
import { BUNDLED_RULES_MANIFEST } from "./loadRules";

export const presetSiteOrder = [
  "bilibili",
  "youtube",
  "zhihu",
  "x",
  "xiaohongshu",
  "douyin",
] as const satisfies readonly SiteId[];

export { BUNDLED_RULES_MANIFEST };

export const SITE_CSS: Record<SiteId, string> = {
  bilibili: generateSiteCss(BUNDLED_RULES_MANIFEST, "bilibili"),
  youtube: generateSiteCss(BUNDLED_RULES_MANIFEST, "youtube"),
  zhihu: generateSiteCss(BUNDLED_RULES_MANIFEST, "zhihu"),
  x: generateSiteCss(BUNDLED_RULES_MANIFEST, "x"),
  xiaohongshu: generateSiteCss(BUNDLED_RULES_MANIFEST, "xiaohongshu"),
  douyin: generateSiteCss(BUNDLED_RULES_MANIFEST, "douyin"),
};

export const ALL_SITES_CSS = generateAllSitesCss(BUNDLED_RULES_MANIFEST);

export { generateAllSitesCss, generateSiteCss };
export { ACCEPTANCE_ROUTES } from "./loadRules";
export { classifyUrl, pagePath } from "./routeClassifier";
export type { RouteClassification } from "./routeClassifier";
