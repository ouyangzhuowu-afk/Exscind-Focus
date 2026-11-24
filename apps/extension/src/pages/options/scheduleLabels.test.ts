import { describe, expect, it } from "vitest";
import { scheduleWeekdayLabel } from "./scheduleLabels";

describe("scheduleWeekdayLabel", () => {
  it("labels weekday, daily, and weekend presets", () => {
    expect(scheduleWeekdayLabel([1, 2, 3, 4, 5])).toBe("工作日");
    expect(scheduleWeekdayLabel([0, 1, 2, 3, 4, 5, 6])).toBe("每日");
    expect(scheduleWeekdayLabel([0, 6])).toBe("周六、周日");
    expect(scheduleWeekdayLabel([1, 3, 5])).toBe("周一、周三、周五");
  });
});