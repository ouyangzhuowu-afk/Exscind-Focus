import type {
  ByokSanitizedPayload,
  IntentEngine,
  IntentPageInput,
  IntentSession,
  IntentVerdict,
  IntentVerdictKind,
  LicenseTier,
} from "../contracts";

export const FREE_INTENT_DAILY_SESSIONS = 1;
export const FREE_INTENT_SESSION_MS = 45 * 60 * 1000;
/** Legacy Pro sessions used a 10-year sentinel; anything >= 365 days normalizes to manual-end (`null`). */
export const LEGACY_UNLIMITED_INTENT_MS = 365 * 24 * 60 * 60 * 1000;
export const EXCERPT_CHAR_LIMIT = 500;
export const BYOK_PAYLOAD_KEYS = [
  "goal",
  "hostname",
  "pathname",
  "title",
  "metaDescription",
  "excerpt",
] as const;

export interface IntentQuota {
  readonly date: string;
  readonly used: number;
}

export interface ByokSource {
  readonly goal: string;
  readonly url: string;
  readonly title?: string;
  readonly metaDescription?: string;
  readonly firstScreenText?: string;
  readonly cookie?: string;
  readonly cookies?: readonly string[];
  readonly authorization?: string;
  readonly html?: string;
  readonly fullHtml?: string;
  readonly form?: unknown;
  readonly forms?: unknown;
  readonly history?: unknown;
  readonly query?: string;
  readonly headers?: unknown;
}

export interface L1Score {
  readonly cosine: number;
  readonly coverage: number;
  readonly shared: number;
  readonly goalSize: number;
}

export interface L1ClassifyInput {
  readonly goal: string;
  readonly page: IntentPageInput;
  readonly allowlist?: readonly string[];
}

const STOPWORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "of",
  "to",
  "in",
  "on",
  "for",
  "with",
  "from",
  "by",
  "at",
  "is",
  "are",
  "be",
  "this",
  "that",
  "it",
  "as",
]);

/** Variants fold to one stem so goal synonyms meet page wording. */
const CANONICAL: Record<string, string> = {
  read: "read",
  reading: "read",
  阅读: "read",
  doc: "document",
  docs: "document",
  document: "document",
  documentation: "document",
  文档: "document",
  code: "code",
  coding: "code",
  compile: "compile",
  compiling: "compile",
  编程: "code",
  write: "write",
  writing: "write",
  math: "math",
  数学: "math",
  homework: "homework",
  作业: "homework",
  handbook: "handbook",
  typescript: "typescript",
  search: "search",
  搜索: "search",
  检索: "search",
};

function stemEnglish(word: string): string {
  const irregular = CANONICAL[word];
  if (irregular && word !== irregular) return irregular;
  if (word.length <= 3) return word;
  if (word.endsWith("ies") && word.length > 5) return `${word.slice(0, -3)}y`;
  if (word.endsWith("ing") && word.length > 5) return word.slice(0, -3);
  if (word.endsWith("ed") && word.length > 4) return word.slice(0, -2);
  if (word.endsWith("es") && word.length > 4) return word.slice(0, -2);
  if (word.endsWith("s") && !word.endsWith("ss") && word.length > 4) {
    return word.slice(0, -1);
  }
  return word;
}

function canonicalize(token: string): string {
  return CANONICAL[token] ?? token;
}

export function capExcerpt(text: string, max = EXCERPT_CHAR_LIMIT): string {
  return [...text].slice(0, max).join("");
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function pushToken(target: string[], token: string): void {
  const folded = canonicalize(stemEnglish(token.toLowerCase()));
  if (!folded || STOPWORDS.has(folded)) return;
  target.push(folded);
}

function consumeHanziRun(run: string, target: string[]): void {
  const chars = [...run];
  if (chars.length === 1) {
    const only = chars[0];
    if (only) pushToken(target, only);
    return;
  }
  for (let index = 0; index < chars.length - 1; index += 1) {
    const left = chars[index];
    const right = chars[index + 1];
    if (!left || !right) continue;
    const bigram = `${left}${right}`;
    const canonical = CANONICAL[bigram];
    if (canonical) pushToken(target, canonical);
    else pushToken(target, bigram);
  }
}

export function tokenizeIntentText(text: string): string[] {
  const tokens: string[] = [];
  const normalized = text.normalize("NFKC").toLowerCase();
  let latin = "";
  let hanzi = "";

  const flushLatin = () => {
    if (!latin) return;
    pushToken(tokens, latin);
    latin = "";
  };
  const flushHanzi = () => {
    if (!hanzi) return;
    consumeHanziRun(hanzi, tokens);
    hanzi = "";
  };

  for (const char of normalized) {
    if (char >= "a" && char <= "z") {
      flushHanzi();
      latin += char;
      continue;
    }
    const code = char.codePointAt(0) ?? 0;
    const han = code >= 0x4e00 && code <= 0x9fff;
    if (han) {
      flushLatin();
      hanzi += char;
      continue;
    }
    flushLatin();
    flushHanzi();
  }
  flushLatin();
  flushHanzi();
  return tokens;
}

export function hostAllowed(
  hostname: string,
  allowlist: readonly string[],
): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  return allowlist.some((entry) => {
    const domain = entry.toLowerCase().trim().replace(/^\*\./, "").replace(/^\./, "");
    if (!domain) return false;
    return host === domain || host.endsWith(`.${domain}`);
  });
}

function termFrequency(tokens: readonly string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const token of tokens) counts.set(token, (counts.get(token) ?? 0) + 1);
  return counts;
}

/** Local TF-IDF over one short text. Shared terms keep a positive weight. */
function tfidf(tokens: readonly string[]): Map<string, number> {
  const counts = termFrequency(tokens);
  const length = tokens.length || 1;
  const weights = new Map<string, number>();
  for (const [term, count] of counts) {
    const weight = (1 + Math.log(count)) * Math.log(1 + length / count);
    weights.set(term, weight);
  }
  return weights;
}

function cosine(left: Map<string, number>, right: Map<string, number>): number {
  let dot = 0;
  let leftNorm = 0;
  let rightNorm = 0;
  for (const value of left.values()) leftNorm += value * value;
  for (const value of right.values()) rightNorm += value * value;
  for (const [term, value] of left) {
    const other = right.get(term);
    if (other !== undefined) dot += value * other;
  }
  if (leftNorm === 0 || rightNorm === 0) return 0;
  return dot / (Math.sqrt(leftNorm) * Math.sqrt(rightNorm));
}

export function scoreIntent(goal: string, page: IntentPageInput): L1Score {
  const pageText = [
    safeDecode(page.pathname),
    page.title,
    page.metaDescription,
    capExcerpt(page.firstScreenText),
  ].join("\n");
  const goalTokens = tokenizeIntentText(goal);
  const pageTokens = tokenizeIntentText(pageText);
  const goalSet = new Set(goalTokens);
  let shared = 0;
  for (const token of new Set(pageTokens)) {
    if (goalSet.has(token)) shared += 1;
  }
  return {
    cosine: cosine(tfidf(goalTokens), tfidf(pageTokens)),
    coverage: goalSet.size === 0 ? 0 : shared / goalSet.size,
    shared,
    goalSize: goalSet.size,
  };
}

export function verdictFromScore(score: L1Score): IntentVerdictKind {
  if (score.goalSize === 0) return "uncertain";
  if (score.shared === 0) return "drift";
  if (score.coverage >= 0.6) return "on_task";
  if (score.shared <= 1 && score.coverage < 0.5) return "uncertain";
  if (score.cosine >= 0.33 && score.coverage >= 0.4) return "on_task";
  if (score.cosine < 0.08) return "drift";
  return "uncertain";
}

function verdict(kind: IntentVerdictKind, needsHigherTier: boolean): IntentVerdict {
  const engine: IntentEngine = "l1";
  return { kind, engine, needsHigherTier };
}

export function classifyL1(input: L1ClassifyInput): IntentVerdict {
  if (hostAllowed(input.page.hostname, input.allowlist ?? [])) {
    return verdict("on_task", false);
  }
  const score = scoreIntent(input.goal, input.page);
  const kind = verdictFromScore(score);
  return verdict(kind, kind === "uncertain");
}

export function emptyIntentQuota(date: string): IntentQuota {
  return { date, used: 0 };
}

export function isProIntent(tier: LicenseTier): boolean {
  return tier === "pro" || tier === "pro_ai";
}

export type IntentSessionPlan =
  | {
      readonly ok: true;
      readonly session: IntentSession;
      readonly quota: IntentQuota;
    }
  | {
      readonly ok: false;
      readonly reason: "daily_limit";
      readonly quota: IntentQuota;
    };

export function startIntentSession(input: {
  readonly tier: LicenseTier;
  readonly goal: string;
  readonly nowMs: number;
  readonly today: string;
  readonly quota: IntentQuota;
  readonly id: string;
}): IntentSessionPlan {
  const quota =
    input.quota.date === input.today
      ? input.quota
      : emptyIntentQuota(input.today);
  if (!isProIntent(input.tier) && quota.used >= FREE_INTENT_DAILY_SESSIONS) {
    return { ok: false, reason: "daily_limit", quota };
  }
  const endsAtMs = isProIntent(input.tier) ? null : input.nowMs + FREE_INTENT_SESSION_MS;
  return {
    ok: true,
    session: {
      id: input.id,
      goal: input.goal,
      startedAtMs: input.nowMs,
      endsAtMs,
      engine: "l1",
    },
    quota: { date: input.today, used: quota.used + 1 },
  };
}

export function normalizeIntentSession(session: IntentSession | null): IntentSession | null {
  if (!session) return null;
  if (
    session.endsAtMs !== null &&
    session.endsAtMs - session.startedAtMs >= LEGACY_UNLIMITED_INTENT_MS
  ) {
    return { ...session, endsAtMs: null };
  }
  return session;
}

export function isIntentSessionActive(session: IntentSession, nowMs: number): boolean {
  return session.endsAtMs === null || nowMs < session.endsAtMs;
}

export function sessionRemainingMs(session: IntentSession, nowMs: number): number | null {
  if (session.endsAtMs === null) return null;
  return Math.max(0, session.endsAtMs - nowMs);
}

export function buildByokPayload(source: ByokSource): ByokSanitizedPayload {
  let url: URL;
  try {
    url = new URL(source.url);
  } catch {
    throw new Error("Invalid BYOK url");
  }
  const payload: ByokSanitizedPayload = {
    goal: source.goal,
    hostname: url.hostname,
    pathname: url.pathname,
    title: source.title ?? "",
    metaDescription: source.metaDescription ?? "",
    excerpt: capExcerpt(source.firstScreenText ?? ""),
  };
  return payload;
}

export function toIntentPageInput(source: ByokSource): IntentPageInput {
  const payload = buildByokPayload(source);
  return {
    hostname: payload.hostname,
    pathname: payload.pathname,
    title: payload.title,
    metaDescription: payload.metaDescription,
    firstScreenText: payload.excerpt,
  };
}
