import type {
  ByokSanitizedPayload,
  IntentEnforcementMode,
  IntentEngine,
  IntentPageInput,
  IntentProfile,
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
  readonly exclude?: string;
  readonly profile?: IntentProfile;
}

interface TopicCluster {
  readonly triggers: readonly string[];
  readonly allowedTopics: readonly string[];
  readonly terms: readonly string[];
}

export const LOCAL_TOPIC_CLUSTERS: readonly TopicCluster[] = [
  {
    triggers: ["数据库", "database", "sql", "dbms"],
    allowedTopics: ["关系型数据库", "索引与存储引擎", "事务与锁", "查询调优"],
    terms: [
      "mysql",
      "postgres",
      "postgresql",
      "sqlite",
      "sql",
      "innodb",
      "btree",
      "b+",
      "索引",
      "事务",
      "隔离",
      "幻读",
      "死锁",
      "分库",
      "分表",
      "查询优化",
      "执行计划",
      "explain",
      "redis",
      "mongodb",
      "schema",
      "nosql",
      "acid",
      "mvcc",
    ],
  },
  {
    triggers: ["算法", "algorithm", "leetcode", "刷题", "数据结构"],
    allowedTopics: ["数据结构", "经典算法", "复杂度分析", "面试题解"],
    terms: [
      "leetcode",
      "力扣",
      "动态规划",
      "dp",
      "二叉树",
      "图论",
      "bfs",
      "dfs",
      "二分",
      "回溯",
      "贪心",
      "链表",
      "哈希",
      "排序",
      "时间复杂度",
      "空间复杂度",
    ],
  },
  {
    triggers: ["前端", "frontend", "react", "vue", "css"],
    allowedTopics: ["前端工程", "界面组件", "浏览器原理", "样式布局"],
    terms: [
      "react",
      "vue",
      "nextjs",
      "vite",
      "dom",
      "css",
      "tailwind",
      "html",
      "javascript",
      "jsx",
      "tsx",
      "webpack",
      "browser",
      "渲染",
      "组件",
      "前端",
    ],
  },
  {
    triggers: ["后端", "backend", "微服务", "架构", "分布式"],
    allowedTopics: ["服务端开发", "分布式系统", "容器部署", "接口协议"],
    terms: [
      "api",
      "http",
      "grpc",
      "rest",
      "graphql",
      "docker",
      "kubernetes",
      "k8s",
      "microservice",
      "微服务",
      "kafka",
      "rabbitmq",
      "nginx",
      "并发",
      "缓存",
      "高可用",
    ],
  },
  {
    triggers: ["机器学习", "深度学习", "大模型", "llm", "人工智能", "machine learning"],
    allowedTopics: ["模型架构", "训练微调", "推理部署", "检索增强"],
    terms: [
      "llm",
      "transformer",
      "pytorch",
      "tensorflow",
      "rag",
      "embedding",
      "attention",
      "finetune",
      "微调",
      "推理",
      "向量",
      "大模型",
      "神经网络",
      "机器学习",
      "深度学习",
    ],
  },
  {
    triggers: ["英语", "雅思", "托福", "ielts", "toefl", "英文"],
    allowedTopics: ["听力训练", "阅读理解", "写作表达", "词汇语法"],
    terms: [
      "ielts",
      "toefl",
      "雅思",
      "托福",
      "vocabulary",
      "grammar",
      "listening",
      "reading",
      "speaking",
      "writing",
      "听力",
      "阅读",
      "口语",
      "写作",
      "单词",
      "语法",
    ],
  },
  {
    triggers: ["论文", "paper", "文献", "科研", "arxiv"],
    allowedTopics: ["学术文献", "实验方法", "引用综述"],
    terms: [
      "arxiv",
      "ieee",
      "acm",
      "springer",
      "nature",
      "science",
      "citation",
      "abstract",
      "methodology",
      "benchmark",
      "ablation",
      "综述",
      "文献",
      "实验",
      "引用",
    ],
  },
  {
    triggers: ["财报", "财务", "估值", "finance", "earnings"],
    allowedTopics: ["财务报表", "公司估值", "现金流分析"],
    terms: [
      "revenue",
      "ebitda",
      "earnings",
      "balance",
      "cashflow",
      "dcf",
      "10-k",
      "营收",
      "净利润",
      "毛利率",
      "现金流",
      "资产负债表",
      "利润表",
      "估值",
    ],
  },
];

const EXCLUDE_PREFIX_RE = /^(?:不要看?|别看|排除|屏蔽|过滤掉?|no\s+|avoid\s+|exclude\s+)/i;

export function parseExcludeTerms(exclude?: string): string[] {
  if (!exclude) return [];
  const rawParts = exclude
    .split(/[,，、;；\n\r]+/)
    .map((part) => part.trim().replace(EXCLUDE_PREFIX_RE, "").trim())
    .filter((part) => part.length > 0);
  const out = new Set<string>();
  for (const part of rawParts) {
    out.add(part.normalize("NFKC").toLowerCase());
    for (const sub of part.split(/\s+/)) {
      const cleaned = sub.trim().replace(EXCLUDE_PREFIX_RE, "").trim();
      if (cleaned.length > 0) out.add(cleaned.normalize("NFKC").toLowerCase());
    }
  }
  return [...out];
}

export const GENERIC_INTENT_TRAP_TERMS = new Set([
  "视频",
  "教程",
  "合集",
  "分享",
  "学习",
  "资料",
  "问题",
  "回答",
  "指南",
  "攻略",
  "测评",
  "笔记",
  "完整版",
  "推荐",
  "热门",
  "哈哈",
  "video",
  "videos",
  "tutorial",
  "guide",
  "course",
  "learn",
  "study",
  "docs",
  "article",
  "post",
  "blog",
  "hot",
  "new",
]);

function normalizeGuardTerm(raw: string): string {
  return raw.normalize("NFKC").toLowerCase().trim();
}

function collectGuardPhrases(values: readonly string[] | undefined): Set<string> {
  const out = new Set<string>();
  if (!values) return out;
  for (const raw of values) {
    const norm = normalizeGuardTerm(raw);
    if (!norm) continue;
    out.add(norm);
    for (const token of tokenizeIntentText(norm)) {
      if (token.length >= 2) out.add(token);
    }
  }
  return out;
}

/**
 * Anti-overblocking guardrail: drops candidates that collide with the user's goal,
 * positive topic terms, previously dismissed false positives, or generic media words.
 */
export function sanitizeNegativeTerms(
  candidates: readonly string[],
  guard: {
    readonly goal?: string;
    readonly positiveTerms?: readonly string[];
    readonly allowedTopics?: readonly string[];
    readonly dismissedTerms?: readonly string[];
  } = {},
): string[] {
  const protectedPhrases = collectGuardPhrases([
    ...(guard.goal ? [guard.goal] : []),
    ...(guard.positiveTerms ?? []),
    ...(guard.allowedTopics ?? []),
    ...(guard.dismissedTerms ?? []),
  ]);
  const out = new Set<string>();
  for (const raw of candidates) {
    const term = normalizeGuardTerm(raw);
    if (!term) continue;
    if (/^[a-z0-9]$/.test(term)) continue;
    if (GENERIC_INTENT_TRAP_TERMS.has(term)) continue;
    if (protectedPhrases.has(term)) continue;
    let collides = false;
    for (const safe of protectedPhrases) {
      if (safe.length >= 2 && (safe.includes(term) || term.includes(safe))) {
        collides = true;
        break;
      }
    }
    if (!collides) out.add(term);
  }
  return [...out];
}

export function extractSignificantTerms(text: string, limit = 8): string[] {
  const out = new Set<string>();
  for (const token of tokenizeIntentText(text)) {
    if (token.length < 2) continue;
    if (GENERIC_INTENT_TRAP_TERMS.has(token)) continue;
    out.add(token);
    if (out.size >= limit) break;
  }
  return [...out];
}

export function matchesCardExclusion(
  cardText: string,
  excludeTerms: readonly string[],
): boolean {
  if (excludeTerms.length === 0) return false;
  const lower = cardText.normalize("NFKC").toLowerCase();
  if (!lower.trim()) return false;
  const pageTokens = new Set(tokenizeIntentText(lower));
  return countPhraseHits(lower, pageTokens, excludeTerms) > 0;
}

export function buildLocalIntentProfile(
  goal: string,
  exclude?: string,
  dismissedTerms: readonly string[] = [],
): IntentProfile {
  const goalLower = goal.normalize("NFKC").toLowerCase();
  const positives = new Set<string>();
  for (const token of tokenizeIntentText(goal)) {
    positives.add(token);
  }
  const allowedTopics = new Set<string>();
  for (const cluster of LOCAL_TOPIC_CLUSTERS) {
    if (cluster.triggers.some((trigger) => goalLower.includes(trigger))) {
      for (const term of cluster.terms) positives.add(term.toLowerCase());
      for (const topic of cluster.allowedTopics) allowedTopics.add(topic);
    }
  }
  const positiveList = [...positives].slice(0, 36);
  const allowedList = [...allowedTopics].slice(0, 12);
  const safeExcludes = sanitizeNegativeTerms(parseExcludeTerms(exclude), {
    goal,
    positiveTerms: positiveList,
    allowedTopics: allowedList,
    dismissedTerms,
  });
  return {
    positiveTerms: positiveList,
    negativeTerms: safeExcludes.slice(0, 24),
    allowedTopics: allowedList,
    blockedTopics: safeExcludes.slice(0, 24),
    ...(dismissedTerms.length > 0 ? { dismissedTerms: [...dismissedTerms].slice(0, 32) } : {}),
    expandedBy: "l1_only",
  };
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

function buildPageSearchText(page: IntentPageInput): string {
  return [
    safeDecode(page.pathname),
    page.title,
    page.metaDescription,
    capExcerpt(page.firstScreenText),
  ].join("\n");
}

function countPhraseHits(textLower: string, pageTokens: ReadonlySet<string>, terms: readonly string[]): number {
  let hits = 0;
  for (const raw of terms) {
    const term = raw.normalize("NFKC").toLowerCase().trim();
    if (!term) continue;
    if (textLower.includes(term)) {
      hits += 1;
      continue;
    }
    const subTokens = tokenizeIntentText(term);
    if (subTokens.length > 0 && subTokens.every((tok) => pageTokens.has(tok))) {
      hits += 1;
    }
  }
  return hits;
}

export function scoreIntent(goal: string, page: IntentPageInput): L1Score {
  const pageText = buildPageSearchText(page);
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

function verdict(
  kind: IntentVerdictKind,
  needsHigherTier: boolean,
  engine: IntentEngine = "l1",
): IntentVerdict {
  return { kind, engine, needsHigherTier };
}

export function classifyL1(input: L1ClassifyInput): IntentVerdict {
  if (hostAllowed(input.page.hostname, input.allowlist ?? [])) {
    return verdict("on_task", false);
  }
  const pageText = buildPageSearchText(input.page);
  const pageLower = pageText.normalize("NFKC").toLowerCase();
  const pageTokenSet = new Set(tokenizeIntentText(pageText));
  const goalTokenSet = new Set(tokenizeIntentText(input.goal));
  const profile = input.profile ?? buildLocalIntentProfile(input.goal, input.exclude);
  const rawNegatives = Array.from(
    new Set([
      ...profile.negativeTerms,
      ...profile.blockedTopics,
      ...parseExcludeTerms(input.exclude),
    ]),
  );
  const negativeList = sanitizeNegativeTerms(rawNegatives, {
    goal: input.goal,
    positiveTerms: profile.positiveTerms,
    allowedTopics: profile.allowedTopics,
    ...(profile.dismissedTerms ? { dismissedTerms: profile.dismissedTerms } : {}),
  });
  const score = scoreIntent(input.goal, input.page);
  let kind = verdictFromScore(score);

  if (negativeList.length > 0) {
    const negativeHits = countPhraseHits(pageLower, pageTokenSet, negativeList);
    if (negativeHits > 0) {
      return verdict("drift", false);
    }
  }

  if (kind !== "on_task") {
    const expandedPositive = profile.positiveTerms.filter((term) => {
      const normalized = term.normalize("NFKC").toLowerCase().trim();
      return normalized.length > 0 && !goalTokenSet.has(normalized);
    });
    const expandedHits = countPhraseHits(pageLower, pageTokenSet, expandedPositive);
    if (expandedHits >= 2 || (expandedHits >= 1 && score.shared >= 1)) {
      kind = "on_task";
    } else if (expandedHits === 1 && kind === "drift") {
      kind = "uncertain";
    }
  }

  const engine: IntentEngine =
    profile.expandedBy === "ollama"
      ? "on_device"
      : profile.expandedBy === "byok"
        ? "byok"
        : "l1";
  return verdict(kind, kind === "uncertain", engine);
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
  readonly exclude?: string;
  readonly mode?: IntentEnforcementMode;
  readonly profile?: IntentProfile;
  readonly dismissedTerms?: readonly string[];
}): IntentSessionPlan {
  const quota =
    input.quota.date === input.today
      ? input.quota
      : emptyIntentQuota(input.today);
  if (!isProIntent(input.tier) && quota.used >= FREE_INTENT_DAILY_SESSIONS) {
    return { ok: false, reason: "daily_limit", quota };
  }
  const endsAtMs = isProIntent(input.tier) ? null : input.nowMs + FREE_INTENT_SESSION_MS;
  const exclude = input.exclude?.trim();
  const mode: IntentEnforcementMode = input.mode ?? "gentle";
  const profile =
    input.profile ?? buildLocalIntentProfile(input.goal, exclude, input.dismissedTerms ?? []);
  return {
    ok: true,
    session: {
      id: input.id,
      goal: input.goal,
      ...(exclude ? { exclude } : {}),
      mode,
      startedAtMs: input.nowMs,
      endsAtMs,
      engine: "l1",
      profile,
    },
    quota: { date: input.today, used: quota.used + 1 },
  };
}

export function normalizeIntentSession(session: IntentSession | null): IntentSession | null {
  if (!session) return null;
  const endsAtMs =
    session.endsAtMs !== null &&
    session.endsAtMs - session.startedAtMs >= LEGACY_UNLIMITED_INTENT_MS
      ? null
      : session.endsAtMs;
  if (endsAtMs !== session.endsAtMs || session.mode === undefined) {
    return {
      ...session,
      endsAtMs,
      mode: session.mode ?? "gentle",
    };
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
