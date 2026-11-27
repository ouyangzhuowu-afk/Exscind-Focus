import type { CopyLocale, Weekday } from "@aegis/core";

const DAY_NAMES_ZH = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"] as const;
const DAY_NAMES_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

/** Human weekday label for schedule list rows (blueprint §4). */
export function scheduleWeekdayLabel(
  weekdays: readonly Weekday[],
  locale: CopyLocale = "zh-CN",
): string {
  const sorted = [...weekdays].sort((a, b) => a - b);
  const en = locale === "en-US";
  if (sorted.length === 7) return en ? "Daily" : "每日";
  const work: Weekday[] = [1, 2, 3, 4, 5];
  if (sorted.length === 5 && work.every((day, index) => sorted[index] === day)) {
    return en ? "Weekdays" : "工作日";
  }
  if (sorted.length === 2 && sorted[0] === 0 && sorted[1] === 6) {
    return en ? "Sat, Sun" : "周六、周日";
  }
  const names = en ? DAY_NAMES_EN : DAY_NAMES_ZH;
  return sorted.map((day) => names[day] ?? String(day)).join(en ? ", " : "、");
}