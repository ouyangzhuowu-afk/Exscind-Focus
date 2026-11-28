import { z } from "zod";
import {
  RULE_CATEGORIES,
  type DeclarativeRule,
  type PageRouteId,
  type RulesManifest,
  type SiteId,
} from "../contracts";

const SITE_IDS = {
  bilibili: true,
  youtube: true,
  zhihu: true,
  x: true,
  xiaohongshu: true,
  douyin: true,
  reddit: true,
  instagram: true,
  linkedin: true,
  tiktok: true,
} as const satisfies Record<SiteId, true>;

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

function enumKeys<T extends string>(record: Record<T, true>): [T, ...T[]] {
  const keys = Object.keys(record) as T[];
  const first = keys[0];
  if (first === undefined) throw new Error("Expected at least one enum key");
  return [first, ...keys.slice(1)];
}

export const CSS_FORBIDDEN_SNIPPETS = [
  "@import",
  "url(",
  "expression(",
  "javascript:",
  "{",
  "}",
  "</style",
] as const;

export class UnsafeRuleError extends Error {
  readonly ruleId: string;
  readonly reason: string;

  constructor(ruleId: string, reason: string) {
    super(`Unsafe rule ${ruleId}: ${reason}`);
    this.name = "UnsafeRuleError";
    this.ruleId = ruleId;
    this.reason = reason;
  }
}

/** Decode CSS escapes and strip comments so obfuscated payloads still match. */
function foldCss(selector: string): string {
  const withoutComments = selector.replace(/\/\*[\s\S]*?\*\//g, "");
  const decoded = withoutComments
    .replace(/\\([0-9a-fA-F]{1,6})[ \t]?/g, (_match, hex: string) => {
      const code = Number.parseInt(hex, 16);
      if (!Number.isFinite(code) || code < 0 || code > 0x10ffff) return "";
      return String.fromCodePoint(code);
    })
    .replace(/\\(.)/g, "$1");
  return decoded.replace(/\s+/g, "").toLowerCase();
}

function hasBreakoutWhitespace(selector: string): boolean {
  for (let index = 0; index < selector.length; index += 1) {
    const code = selector.charCodeAt(index);
    if (code === 0 || code === 10 || code === 12 || code === 13) return true;
  }
  return false;
}

export function unsafeSelectorReason(selector: string): string | null {
  const trimmed = selector.trim();
  if (!trimmed) return "empty";
  if (hasBreakoutWhitespace(selector)) return "newline";
  const folded = foldCss(selector);
  const haystacks = [selector.toLowerCase(), folded];
  for (const snippet of CSS_FORBIDDEN_SNIPPETS) {
    if (haystacks.some((haystack) => haystack.includes(snippet))) return snippet;
  }
  if (selector.includes("<") || folded.includes("<")) return "<";
  if (selector.includes(";") || folded.includes(";")) return ";";
  if (selector.includes("@") || folded.includes("@")) return "@";
  return null;
}

function isValidRegExpSource(source: string): boolean {
  if (!source.trim()) return false;
  try {
    new RegExp(source);
    return true;
  } catch {
    return false;
  }
}

const selectorSchema = z
  .string()
  .min(1)
  .superRefine((selector, ctx) => {
    const reason = unsafeSelectorReason(selector);
    if (!reason) return;
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `Unsafe selector: ${reason}`,
    });
  });

const routePatternSchema = z.string().min(1).superRefine((pattern, ctx) => {
  if (isValidRegExpSource(pattern)) return;
  ctx.addIssue({
    code: z.ZodIssueCode.custom,
    message: "routePattern must be a valid regular expression source",
  });
});

export const declarativeRuleSchema = z
  .object({
    id: z.string().trim().min(1),
    selector: selectorSchema,
    routePattern: routePatternSchema,
    version: z.string().trim().min(1),
    status: z.enum(["active", "degraded"]),
    scope: z.enum(["similar_path", "current_page", "site"]),
    category: z.enum(RULE_CATEGORIES),
    hides: z.array(z.string()),
    preserves: z.array(z.string()),
    page: z.enum(enumKeys(PAGE_ROUTES)).optional(),
  })
  .strict();

export const siteRuleSetSchema = z
  .object({
    siteId: z.enum(enumKeys(SITE_IDS)),
    hostPatterns: z.array(z.string().trim().min(1)).min(1),
    rules: z.array(declarativeRuleSchema),
  })
  .strict();

export const rulesManifestSchema = z
  .object({
    schemaVersion: z.literal(1),
    version: z.string().trim().min(1),
    sites: z.array(siteRuleSetSchema),
  })
  .strict();

function toRule(input: z.infer<typeof declarativeRuleSchema>): DeclarativeRule {
  const rule: DeclarativeRule = {
    id: input.id,
    selector: input.selector,
    routePattern: input.routePattern,
    version: input.version,
    status: input.status,
    scope: input.scope,
    category: input.category,
    hides: input.hides,
    preserves: input.preserves,
  };
  if (input.page !== undefined) return { ...rule, page: input.page };
  return rule;
}

export function parseDeclarativeRule(input: unknown): DeclarativeRule {
  return toRule(declarativeRuleSchema.parse(input));
}

export function parseRulesManifest(input: unknown): RulesManifest {
  const parsed = rulesManifestSchema.parse(input);
  return {
    schemaVersion: 1,
    version: parsed.version,
    sites: parsed.sites.map((site) => ({
      siteId: site.siteId,
      hostPatterns: site.hostPatterns,
      rules: site.rules.map(toRule),
    })),
  };
}

/**
 * Compile declarative selectors into hide rules.
 * Degraded rules are skipped. Any unsafe selector throws before CSS is emitted.
 */
export function compileRulesToCss(rules: readonly DeclarativeRule[]): string {
  const active = rules.filter((rule) => rule.status === "active");
  for (const rule of active) {
    const reason = unsafeSelectorReason(rule.selector);
    if (reason) throw new UnsafeRuleError(rule.id, reason);
  }
  return active
    .map((rule) => `${rule.selector.trim()}{display:none!important}`)
    .join("\n");
}
