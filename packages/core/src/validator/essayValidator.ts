import type { EssayTier, EssayValidationResult } from "../contracts";
import { zhCN } from "../copy/zh-CN";

export type EssayTokenKind = "hanzi" | "latin" | "numeric";

export interface EssayToken {
  readonly kind: EssayTokenKind;
  readonly text: string;
}

export interface EssayPreview {
  readonly tier: EssayTier;
  readonly hanziCount: number;
  readonly latinCount: number;
  readonly numericCount: number;
  readonly effectiveCount: number;
  readonly requiredCount: EssayTier;
  readonly uniqueCount: number;
  readonly requiredUniqueCount: number;
  readonly repetitionRatio: number;
  readonly markedCount: number;
  /** Indexes in the filtered sequence. Each index is counted once. */
  readonly markedPositions: readonly number[];
  readonly repetitionRejected: boolean;
  readonly diversityRejected: boolean;
  readonly accepted: boolean;
  readonly message?: string;
}

function codeRange(start: number, end: number): number[] {
  const codes: number[] = [];
  for (let code = start; code <= end; code += 1) codes.push(code);
  return codes;
}

const INVISIBLE_CODES = new Set<number>([
  0x00ad,
  0x034f,
  0x061c,
  0x115f,
  0x1160,
  0x17b4,
  0x17b5,
  0x180e,
  0xfe0e,
  0xfe0f,
  0xfeff,
  ...codeRange(0x200b, 0x200f),
  ...codeRange(0x202a, 0x202e),
  ...codeRange(0x2060, 0x2064),
  ...codeRange(0x2066, 0x206f),
  ...codeRange(0xfff9, 0xfffb),
]);

function isStrippedControl(code: number): boolean {
  return (
    code <= 0x08 ||
    code === 0x0b ||
    code === 0x0c ||
    (code >= 0x0e && code <= 0x1f) ||
    code === 0x7f
  );
}

/** Drop invisible characters, then trim outer whitespace and newlines. */
export function preprocessEssay(text: string): string {
  let stripped = "";
  for (const char of text) {
    const code = char.codePointAt(0);
    if (code === undefined || INVISIBLE_CODES.has(code) || isStrippedControl(code)) continue;
    stripped += char;
  }
  return stripped.trim();
}

function isHanzi(char: string): boolean {
  const code = char.codePointAt(0);
  if (code === undefined) return false;
  return (
    (code >= 0x3400 && code <= 0x4dbf) ||
    (code >= 0x4e00 && code <= 0x9fff) ||
    (code >= 0xf900 && code <= 0xfaff) ||
    (code >= 0x20000 && code <= 0x3fffd)
  );
}

function isWhitespace(char: string): boolean {
  return (
    char === " " ||
    char === "\n" ||
    char === "\r" ||
    char === "\t" ||
    char === "\u00a0" ||
    char === "\u3000"
  );
}

function isDigit(char: string | undefined): boolean {
  return char !== undefined && char >= "0" && char <= "9";
}

function isLatinLetter(char: string | undefined): boolean {
  return (
    char !== undefined &&
    ((char >= "a" && char <= "z") || (char >= "A" && char <= "Z"))
  );
}

function isStandaloneException(word: string): boolean {
  return word === "a" || word === "A" || word === "i" || word === "I";
}

/**
 * Read a numeric unit: digits with optional decimal groups, or `v2.5`-style
 * versions. The caller has already accepted an optional leading v/V.
 */
function readNumeric(chars: readonly string[], start: number): number {
  let index = start;
  while (isDigit(chars[index])) index += 1;
  while (chars[index] === "." && isDigit(chars[index + 1])) {
    index += 1;
    while (isDigit(chars[index])) index += 1;
  }
  return index;
}

/**
 * Counting units only. Punctuation, whitespace, emoji, and symbols are
 * dropped, so text on either side of them stays continuous for repetition.
 */
export function tokenizeEssay(text: string): EssayToken[] {
  const chars = [...preprocessEssay(text)];
  const tokens: EssayToken[] = [];
  let index = 0;

  while (index < chars.length) {
    const char = chars[index];
    if (char === undefined) break;

    if (isWhitespace(char)) {
      index += 1;
      continue;
    }

    if (isHanzi(char)) {
      tokens.push({ kind: "hanzi", text: char });
      index += 1;
      continue;
    }

    if (
      (char === "v" || char === "V") &&
      isDigit(chars[index + 1])
    ) {
      const end = readNumeric(chars, index + 1);
      tokens.push({ kind: "numeric", text: chars.slice(index, end).join("") });
      index = end;
      continue;
    }

    if (isLatinLetter(char)) {
      let end = index + 1;
      while (isLatinLetter(chars[end])) end += 1;
      const word = chars.slice(index, end).join("");
      const length = end - index;
      if ((length >= 2 && length <= 20) || (length === 1 && isStandaloneException(word))) {
        tokens.push({ kind: "latin", text: word });
      }
      index = end;
      continue;
    }

    if (isDigit(char)) {
      const end = readNumeric(chars, index);
      tokens.push({ kind: "numeric", text: chars.slice(index, end).join("") });
      index = end;
      continue;
    }

    index += 1;
  }

  return tokens;
}

function sameToken(left: EssayToken, right: EssayToken): boolean {
  return left.kind === right.kind && left.text === right.text;
}

function sliceEquals(
  tokens: readonly EssayToken[],
  left: number,
  right: number,
  length: number,
): boolean {
  for (let offset = 0; offset < length; offset += 1) {
    const a = tokens[left + offset];
    const b = tokens[right + offset];
    if (!a || !b || !sameToken(a, b)) return false;
  }
  return true;
}

/** Consecutive identical units keep at most the first two. */
function collapseIdenticalRuns(tokens: readonly EssayToken[]): EssayToken[] {
  const out: EssayToken[] = [];
  let index = 0;
  while (index < tokens.length) {
    let end = index + 1;
    const first = tokens[index];
    if (!first) break;
    while (end < tokens.length) {
      const next = tokens[end];
      if (!next || !sameToken(first, next)) break;
      end += 1;
    }
    const keep = Math.min(end - index, 2);
    for (let offset = 0; offset < keep; offset += 1) {
      const token = tokens[index + offset];
      if (token) out.push(token);
    }
    index = end;
  }
  return out;
}

/**
 * A short phrase of 2–6 units that repeats back-to-back keeps its first copy.
 * The shortest period wins, so `ababab` collapses to `ab`.
 */
function collapseRepeatedPhrases(tokens: readonly EssayToken[]): EssayToken[] {
  const out: EssayToken[] = [];
  let index = 0;
  while (index < tokens.length) {
    let consumed = 0;
    let phraseLength = 0;
    const remaining = tokens.length - index;
    for (let length = 2; length <= 6; length += 1) {
      if (remaining < length * 2) continue;
      if (!sliceEquals(tokens, index, index + length, length)) continue;
      let reps = 2;
      while (
        index + (reps + 1) * length <= tokens.length &&
        sliceEquals(tokens, index, index + reps * length, length)
      ) {
        reps += 1;
      }
      phraseLength = length;
      consumed = reps * length;
      break;
    }
    if (phraseLength > 0) {
      for (let offset = 0; offset < phraseLength; offset += 1) {
        const token = tokens[index + offset];
        if (token) out.push(token);
      }
      index += consumed;
      continue;
    }
    const token = tokens[index];
    if (token) out.push(token);
    index += 1;
  }
  return out;
}

export function numericCapForTier(tier: EssayTier): number {
  return tier === 50 ? 5 : 15;
}

export function requiredUniqueForTier(tier: EssayTier): number {
  return tier === 50 ? 25 : 55;
}

function capNumericUnits(tokens: readonly EssayToken[], tier: EssayTier): EssayToken[] {
  const cap = numericCapForTier(tier);
  let seen = 0;
  const out: EssayToken[] = [];
  for (const token of tokens) {
    if (token.kind === "numeric") {
      if (seen >= cap) continue;
      seen += 1;
    }
    out.push(token);
  }
  return out;
}

/**
 * Shared filtered sequence: identical-run cap, then short-phrase cap, then
 * the tier's numeric ceiling.
 */
export function filterEssayTokens(
  tokens: readonly EssayToken[],
  tier: EssayTier,
): EssayToken[] {
  return capNumericUnits(collapseRepeatedPhrases(collapseIdenticalRuns(tokens)), tier);
}

function tokenKey(token: EssayToken): string {
  return `${token.kind}:${token.text}`;
}

function windowKey(tokens: readonly EssayToken[], start: number): string {
  let key = "";
  for (let offset = 0; offset < 6; offset += 1) {
    const token = tokens[start + offset];
    if (!token) return "";
    key += `${tokenKey(token)}\n`;
  }
  return key;
}

/**
 * A 6-unit window at `j` that matches an earlier window starting at
 * `i <= j - 6` marks `j` through `j + 5`. Overlapping hits count once.
 */
export function markRepeatedWindows(tokens: readonly EssayToken[]): number[] {
  const marked = new Set<number>();
  const earlier = new Map<string, number[]>();
  const lastStart = tokens.length - 6;
  for (let start = 0; start <= lastStart; start += 1) {
    const key = windowKey(tokens, start);
    const previous = earlier.get(key);
    if (previous) {
      for (const earlierStart of previous) {
        if (earlierStart <= start - 6) {
          for (let position = start; position < start + 6; position += 1) {
            marked.add(position);
          }
          break;
        }
      }
    }
    const list = previous ?? [];
    list.push(start);
    earlier.set(key, list);
  }
  return [...marked].sort((left, right) => left - right);
}

function countKind(tokens: readonly EssayToken[], kind: EssayTokenKind): number {
  let count = 0;
  for (const token of tokens) {
    if (token.kind === kind) count += 1;
  }
  return count;
}

export function previewEssay(text: string, tier: EssayTier): EssayPreview {
  const tokens = filterEssayTokens(tokenizeEssay(text), tier);
  const markedPositions = markRepeatedWindows(tokens);
  const effectiveCount = tokens.length;
  const uniqueCount = new Set(tokens.map(tokenKey)).size;
  const requiredUniqueCount = requiredUniqueForTier(tier);
  const repetitionRatio = effectiveCount === 0 ? 0 : markedPositions.length / effectiveCount;
  const repetitionRejected = effectiveCount > 0 && markedPositions.length * 5 > effectiveCount;
  const diversityRejected = uniqueCount < requiredUniqueCount;
  const accepted =
    effectiveCount >= tier && !repetitionRejected && !diversityRejected;
  const preview: EssayPreview = {
    tier,
    hanziCount: countKind(tokens, "hanzi"),
    latinCount: countKind(tokens, "latin"),
    numericCount: countKind(tokens, "numeric"),
    effectiveCount,
    requiredCount: tier,
    uniqueCount,
    requiredUniqueCount,
    repetitionRatio,
    markedCount: markedPositions.length,
    markedPositions,
    repetitionRejected,
    diversityRejected,
    accepted,
  };
  if (repetitionRejected || diversityRejected) {
    return { ...preview, message: zhCN.unlock.duplicateHint };
  }
  return preview;
}

export function validateEssay(text: string, tier: EssayTier): EssayValidationResult {
  const preview = previewEssay(text, tier);
  const result: EssayValidationResult = {
    tier,
    effectiveCount: preview.effectiveCount,
    requiredCount: preview.requiredCount,
    uniqueCount: preview.uniqueCount,
    requiredUniqueCount: preview.requiredUniqueCount,
    repetitionRatio: preview.repetitionRatio,
    accepted: preview.accepted,
  };
  if (preview.message !== undefined) {
    return { ...result, message: preview.message };
  }
  return result;
}
