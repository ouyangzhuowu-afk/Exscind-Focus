/** Unique CJK ideographs. Each counts as one essay unit and they do not repeat. */
export function uniqueEssay(count: number): string {
  let text = "";
  for (let index = 0; index < count; index += 1) {
    text += String.fromCodePoint(0x4e00 + index);
  }
  return text;
}

export function repeatedEssay(count: number): string {
  return uniqueEssay(count) + uniqueEssay(count);
}
