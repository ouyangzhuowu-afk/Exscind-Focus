import type { Weekday } from "@aegis/core";

const DAY_NAMES = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"] as const;

/** Human weekday label for schedule list rows (blueprint §4). */
export function scheduleWeekdayLabel(weekdays: readonly Weekday[]): string {
  const sorted = [...weekdays].sort((a, b) => a - b);
  if (sorted.length === 7) return "每日";
  const work: Weekday[] = [1, 2, 3, 4, 5];
  if (sorted.length === 5 && work.every((day, index) => sorted[index] === day)) return "工作日";
  if (sorted.length === 2 && sorted[0] === 0 && sorted[1] === 6) return "周六、周日";
  return sorted.map((day) => DAY_NAMES[day] ?? String(day)).join("、");

}