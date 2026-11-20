import { describe, expect, it } from "vitest";
import { zhCN } from "../copy/zh-CN";
import {
  filterEssayTokens,
  previewEssay,
  tokenizeEssay,
  validateEssay,
} from "./essayValidator";

function hanzi(start: number, count: number): string {
  return Array.from({ length: count }, (_, index) =>
    String.fromCodePoint(start + index),
  ).join("");
}

/**
 * 150 units over a small alphabet, with no identical run of 3 and no
 * back-to-back phrase of length 2–6, and with every 6-gram unique.
 */
function buildDiverseEssay(unique: number, length: number): string {
  const alphabet = Array.from({ length: unique }, (_, index) =>
    String.fromCodePoint(0x4e00 + index),
  );
  const tokens = [...alphabet];
  const windows = new Set<string>();
  for (let index = 0; index <= tokens.length - 6; index += 1) {
    windows.add(tokens.slice(index, index + 6).join(""));
  }
  while (tokens.length < length) {
    let chosen: string | null = null;
    for (let shift = 0; shift < unique; shift += 1) {
      const char = alphabet[(tokens.length * 3 + shift) % unique];
      if (!char) continue;
      const next = tokens.concat(char);
      const last = next.length - 1;
      if (
        last >= 2 &&
        next[last] === next[last - 1] &&
        next[last - 1] === next[last - 2]
      ) {
        continue;
      }
      let repeatedPhrase = false;
      for (let phrase = 2; phrase <= 6; phrase += 1) {
        if (next.length < phrase * 2) continue;
        let equal = true;
        for (let offset = 0; offset < phrase; offset += 1) {
          if (next[next.length - phrase + offset] !== next[next.length - phrase * 2 + offset]) {
            equal = false;
            break;
          }
        }
        if (equal) {
          repeatedPhrase = true;
          break;
        }
      }
      if (repeatedPhrase) continue;
      if (next.length >= 6) {
        const window = next.slice(-6).join("");
        if (windows.has(window)) continue;
      }
      chosen = char;
      break;
    }
    if (!chosen) throw new Error(`stuck at ${tokens.length} with ${unique} symbols`);
    tokens.push(chosen);
    if (tokens.length >= 6) windows.add(tokens.slice(-6).join(""));
  }
  return tokens.join("");
}

describe("essay validator", () => {
  it("counts the spec's mixed sentence as 17 hanzi, 1 latin word, and 2 numbers", () => {
    const text = "需要去查一下 React 19 的报错文档，顺便看 2 个例子。";
    const preview = previewEssay(text, 50);
    expect(preview.hanziCount).toBe(17);
    expect(preview.latinCount).toBe(1);
    expect(preview.numericCount).toBe(2);
    expect(preview.effectiveCount).toBe(20);
    expect(validateEssay(text, 50).effectiveCount).toBe(20);
  });

  it("keeps 48 counted units gray when 20 punctuation, spaces, or emoji are added", () => {
    const noise = `，。！？、；：…${" ".repeat(10)}😀🎉`;
    expect([...noise].length).toBe(20);
    const preview = previewEssay(`${hanzi(0x4e00, 48)}${noise}`, 50);
    expect(preview.effectiveCount).toBe(48);
    expect(preview.requiredCount).toBe(50);
    expect(zhCN.unlock.wordCount(preview.effectiveCount, preview.requiredCount)).toBe("48 / 50");
    expect(preview.accepted).toBe(false);
  });

  it("collapses 20 identical 啊 down to 2 and stays at 42 / 50", () => {
    const preview = previewEssay(`${hanzi(0x4e00, 40)}${"啊".repeat(20)}`, 50);
    expect(preview.effectiveCount).toBe(42);
    expect(zhCN.unlock.wordCount(preview.effectiveCount, 50)).toBe("42 / 50");
    expect(preview.accepted).toBe(false);
  });

  it("keeps the first copy of 测试测试测试", () => {
    const preview = previewEssay("测试测试测试", 50);
    expect(preview.effectiveCount).toBe(2);
    expect(previewEssay("测试测试测试", 50).hanziCount).toBe(2);
    expect(filterEssayTokens(tokenizeEssay("测试测试测试"), 50).map((token) => token.text)).toEqual([
      "测",
      "试",
    ]);
  });

  it("keeps the first two copies of 123 123 123", () => {
    const preview = previewEssay("123 123 123", 50);
    expect(preview.effectiveCount).toBe(2);
    expect(preview.numericCount).toBe(2);
  });

  it("keeps the first pass of 1 2 3", () => {
    const tokens = filterEssayTokens(tokenizeEssay("1 2 3 1 2 3 1 2 3"), 50);
    expect(tokens.map((token) => token.text)).toEqual(["1", "2", "3"]);
    expect(previewEssay("1 2 3 1 2 3 1 2 3", 50).effectiveCount).toBe(3);
  });

  it("rejects a 25-unit reason written twice, marking the second 25 positions", () => {
    const sentence = hanzi(0x5000, 25);
    const preview = previewEssay(`${sentence}${sentence}`, 50);
    expect(preview.effectiveCount).toBe(50);
    expect(preview.markedCount).toBe(25);
    expect(preview.markedPositions).toEqual(
      Array.from({ length: 25 }, (_, index) => index + 25),
    );
    expect(preview.repetitionRatio).toBe(0.5);
    expect(preview.repetitionRejected).toBe(true);
    expect(preview.accepted).toBe(false);
    expect(preview.message).toBe("检测到较多重复内容，请补充具体的解锁原因。");
  });

  it("passes whole-text duplicate check when a 10-unit phrase repeats once in 50 units", () => {
    const filler = hanzi(0x5000, 30);
    const phrase = hanzi(0x5100, 10);
    const preview = previewEssay(`${filler}${phrase}${phrase}`, 50);
    expect(preview.effectiveCount).toBe(50);
    expect(preview.markedCount).toBe(10);
    expect(preview.markedPositions).toEqual(
      Array.from({ length: 10 }, (_, index) => index + 40),
    );
    expect(preview.repetitionRatio).toBe(0.2);
    expect(preview.repetitionRejected).toBe(false);
    expect(preview.uniqueCount).toBeGreaterThanOrEqual(25);
    expect(preview.accepted).toBe(true);
    expect(preview.message).toBeUndefined();
  });

  it("requires 55 distinct units at the 150-word tier", () => {
    const fiftyFour = buildDiverseEssay(54, 150);
    const fiftyFive = buildDiverseEssay(55, 150);
    const low = previewEssay(fiftyFour, 150);
    const high = previewEssay(fiftyFive, 150);

    expect(low.effectiveCount).toBe(150);
    expect(low.uniqueCount).toBe(54);
    expect(low.repetitionRejected).toBe(false);
    expect(low.accepted).toBe(false);
    expect(low.message).toBe(zhCN.unlock.duplicateHint);

    expect(high.effectiveCount).toBe(150);
    expect(high.uniqueCount).toBe(55);
    expect(high.repetitionRejected).toBe(false);
    expect(high.diversityRejected).toBe(false);
    expect(high.accepted).toBe(true);
  });

  it("treats v2.5 as one numeric unit and keeps cross-punctuation phrases continuous", () => {
    const version = previewEssay("升级到v2.5版本", 50);
    expect(version.hanziCount).toBe(5);
    expect(version.numericCount).toBe(1);
    expect(version.effectiveCount).toBe(6);

    expect(previewEssay("测试，测试", 50).effectiveCount).toBe(2);
    expect(previewEssay("测。试测。试测。试", 50).effectiveCount).toBe(2);
  });

  it("counts I and a, drops other single letters, and ignores invisible characters", () => {
    const letters = tokenizeEssay("I am a developer b OK");
    expect(letters.map((token) => token.text)).toEqual(["I", "am", "a", "developer", "OK"]);
    expect(tokenizeEssay("A i")).toHaveLength(2);
    expect(tokenizeEssay("abcdefghijklmnopqrstu")).toHaveLength(0);
    expect(tokenizeEssay("需\u200B要\uFEFF")).toEqual([
      { kind: "hanzi", text: "需" },
      { kind: "hanzi", text: "要" },
    ]);
    expect(previewEssay("  \n需要去\n  ", 50).effectiveCount).toBe(3);
  });

  it("caps numeric units at 5 for the 50-word tier and 15 for the 150-word tier", () => {
    const numbers = Array.from({ length: 6 }, (_, index) => String(index + 1)).join(" ");
    expect(previewEssay(numbers, 50).numericCount).toBe(5);
    expect(previewEssay(numbers, 50).effectiveCount).toBe(5);
    expect(previewEssay(numbers, 150).numericCount).toBe(6);
  });
});
