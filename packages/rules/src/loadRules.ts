import type {
  DeclarativeRule,
  PageRouteId,
  RuleCategory,
  RuleScope,
  RuleStatus,
  RulesManifest,
  SiteId,
  SiteRuleSet,
} from "@aegis/core";
import bilibiliJson from "../sites/bilibili.json" with { type: "json" };
import douyinJson from "../sites/douyin.json" with { type: "json" };
import instagramJson from "../sites/instagram.json" with { type: "json" };
import linkedinJson from "../sites/linkedin.json" with { type: "json" };
import redditJson from "../sites/reddit.json" with { type: "json" };
import tiktokJson from "../sites/tiktok.json" with { type: "json" };
import xJson from "../sites/x.json" with { type: "json" };
import xiaohongshuJson from "../sites/xiaohongshu.json" with { type: "json" };
import youtubeJson from "../sites/youtube.json" with { type: "json" };
import zhihuJson from "../sites/zhihu.json" with { type: "json" };
import { assertSafeRoutePattern, assertSafeSelector } from "./selectorSafety";

/** Acceptance routes. Order matches docs/implementation-spec.md + v1.4/v1.7 expansions. */
export const ACCEPTANCE_ROUTES = [
  "bilibili.home",
  "bilibili.video",
  "bilibili.dynamic",
  "bilibili.search",
  "youtube.home",
  "youtube.watch",
  "youtube.shorts",
  "youtube.search",
  "zhihu.home",
  "zhihu.question",
  "zhihu.search",
  "x.home",
  "x.status",
  "x.explore",
  "xiaohongshu.explore",
  "xiaohongshu.note",
  "xiaohongshu.search",
  "douyin.home",
  "douyin.video",
  "douyin.search",
  "reddit.home",
  "reddit.post",
  "reddit.search",
  "instagram.home",
  "instagram.reels",
  "instagram.explore",
  "linkedin.home",
  "linkedin.jobs",
  "linkedin.search",
  "tiktok.home",
  "tiktok.video",
  "tiktok.search",
] as const satisfies readonly PageRouteId[];

const PAGE_ROUTES = {
  "bilibili.home": true,
  "bilibili.video": true,
  "bilibili.dynamic": true,
  "bilibili.search": true,
  "bilibili.section": true,
  "youtube.home": true,
  "youtube.watch": true,
  "youtube.shorts": true,
  "youtube.search": true,
  "youtube.section": true,
  "zhihu.home": true,
  "zhihu.question": true,
  "zhihu.search": true,
  "zhihu.section": true,
  "x.home": true,
  "x.status": true,
  "x.explore": true,
  "x.section": true,
  "xiaohongshu.explore": true,
  "xiaohongshu.note": true,
  "xiaohongshu.search": true,
  "xiaohongshu.section": true,
  "douyin.home": true,
  "douyin.video": true,
  "douyin.search": true,
  "douyin.section": true,
  "reddit.home": true,
  "reddit.post": true,
  "reddit.search": true,
  "reddit.section": true,
  "instagram.home": true,
  "instagram.reels": true,
  "instagram.explore": true,
  "instagram.section": true,
  "linkedin.home": true,
  "linkedin.jobs": true,
  "linkedin.search": true,
  "linkedin.section": true,
  "tiktok.home": true,
  "tiktok.video": true,
  "tiktok.search": true,
  "tiktok.section": true,
} as const satisfies Record<PageRouteId, true>;

const CATEGORIES = {
  home: true,
  section: true,
  sidebar: true,
  search: true,
  nav: true,
} as const satisfies Record<RuleCategory, true>;

const SITE_IDS = [
  "bilibili",
  "youtube",
  "zhihu",
  "x",
  "xiaohongshu",
  "douyin",
  "reddit",
  "instagram",
  "linkedin",
  "tiktok",
] as const satisfies readonly SiteId[];

const SCOPES = ["similar_path", "current_page", "site"] as const satisfies readonly RuleScope[];
const STATUSES = ["active", "degraded"] as const satisfies readonly RuleStatus[];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`Expected non-empty string at ${key}`);
  }
  return value;
}

function readStringList(record: Record<string, unknown>, key: string): readonly string[] {
  const value = record[key];
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error(`Expected non-empty string list at ${key}`);
  }
  return value.map((item, index) => {
    if (typeof item !== "string") {
      throw new Error(`Expected string at ${key}[${index}]`);
    }
    assertSafeSelector(item);
    return item;
  });
}

function sameList(left: readonly string[], right: readonly string[]): boolean {
  return (
    left.length === right.length &&
    left.every((item, index) => item === right[index])
  );
}

function parseRule(value: unknown): DeclarativeRule {
  if (!isRecord(value)) {
    throw new Error("Rule entry must be an object");
  }
  const id = readString(value, "id");
  const ruleId = readString(value, "ruleId");
  const page = readString(value, "page");
  const route = readString(value, "route");
  if (ruleId !== id) {
    throw new Error(`ruleId must match id for ${id}`);
  }
  if (route !== page) {
    throw new Error(`route must match page for ${id}`);
  }
  if (!Object.prototype.hasOwnProperty.call(PAGE_ROUTES, page)) {
    throw new Error(`Unknown route ${page} on ${id}`);
  }
  const category = readString(value, "category");
  if (!Object.prototype.hasOwnProperty.call(CATEGORIES, category)) {
    throw new Error(`Invalid category on ${id}`);
  }
  const hides = readStringList(value, "hides");
  const hideSelectors = readStringList(value, "hideSelectors");
  const preserves = readStringList(value, "preserves");
  const preservedSelectors = readStringList(value, "preservedSelectors");
  if (!sameList(hides, hideSelectors)) {
    throw new Error(`hideSelectors must match hides for ${id}`);
  }
  if (!sameList(preserves, preservedSelectors)) {
    throw new Error(`preservedSelectors must match preserves for ${id}`);
  }
  const selector = readString(value, "selector");
  if (selector !== hides.join(", ")) {
    throw new Error(`selector must be hides joined for ${id}`);
  }
  const scope = readString(value, "scope");
  if (!SCOPES.includes(scope as RuleScope)) {
    throw new Error(`Invalid scope on ${id}`);
  }
  const status = readString(value, "status");
  if (!STATUSES.includes(status as RuleStatus)) {
    throw new Error(`Invalid status on ${id}`);
  }
  const version = readString(value, "version");
  if (!/^\d+\.\d+\.\d+$/.test(version)) {
    throw new Error(`Invalid version on ${id}`);
  }
  assertSafeRoutePattern(readString(value, "routePattern"));
  const rule: DeclarativeRule = {
    id,
    selector,
    routePattern: readString(value, "routePattern"),
    version,
    status: status as RuleStatus,
    scope: scope as RuleScope,
    category: category as RuleCategory,
    hides,
    preserves,
    page: page as PageRouteId,
  };
  return rule;
}

function parseSite(value: unknown, expectedSite: SiteId): SiteRuleSet {
  if (!isRecord(value)) {
    throw new Error(`Site file for ${expectedSite} must be an object`);
  }
  const siteId = readString(value, "siteId");
  if (siteId !== expectedSite) {
    throw new Error(`Expected siteId ${expectedSite} but found ${siteId}`);
  }
  const hostPatterns = readStringList(value, "hostPatterns");
  for (const host of hostPatterns) {
    if (host !== host.toLowerCase() || host.includes("/") || host.includes("*")) {
      throw new Error(`Host pattern must be a lowercase host: ${host}`);
    }
  }
  const rulesValue = value["rules"];
  if (!Array.isArray(rulesValue) || rulesValue.length === 0) {
    throw new Error(`Site ${expectedSite} has no rules`);
  }
  return {
    siteId,
    hostPatterns,
    rules: rulesValue.map((rule) => parseRule(rule)),
  };
}

function buildManifest(): RulesManifest {
  const sites = [
    parseSite(bilibiliJson, "bilibili"),
    parseSite(youtubeJson, "youtube"),
    parseSite(zhihuJson, "zhihu"),
    parseSite(xJson, "x"),
    parseSite(xiaohongshuJson, "xiaohongshu"),
    parseSite(douyinJson, "douyin"),
    parseSite(redditJson, "reddit"),
    parseSite(instagramJson, "instagram"),
    parseSite(linkedinJson, "linkedin"),
    parseSite(tiktokJson, "tiktok"),
  ];
  const seenIds = new Set<string>();
  const seenPages = new Set<PageRouteId>();
  for (const site of sites) {
    if (!SITE_IDS.includes(site.siteId)) {
      throw new Error(`Unexpected site ${site.siteId}`);
    }
    for (const rule of site.rules) {
      if (seenIds.has(rule.id)) {
        throw new Error(`Duplicate rule id ${rule.id}`);
      }
      seenIds.add(rule.id);
      if (rule.page !== undefined) {
        seenPages.add(rule.page);
      }
    }
  }
  for (const route of Object.keys(PAGE_ROUTES) as PageRouteId[]) {
    if (!seenPages.has(route)) {
      throw new Error(`Missing route ${route}`);
    }
  }
  return {
    schemaVersion: 1,
    version: "1.0.0",
    sites,
  };
}

export const BUNDLED_RULES_MANIFEST: RulesManifest = buildManifest();
