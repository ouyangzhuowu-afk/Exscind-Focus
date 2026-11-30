import { describe, expect, it } from "vitest";
import { copyFor } from "./index";
import { enUS } from "./en-US";
import { zhCN } from "./zh-CN";

describe("copy catalogs", () => {
  it("uses the official product name", () => {
    expect(zhCN.productName).toBe("Exscind Focus 剔刃");
    expect(enUS.productName).toBe("Exscind Focus");
    expect(copyFor("zh-CN").productName).toBe("Exscind Focus 剔刃");
    expect(copyFor("en-US").productName).toBe("Exscind Focus");
  });

  it("uses the spec's deviation, midnight, duplicate, offline, and focus-paused prompts", () => {
    expect(zhCN.deviation.body("写完算法作业")).toBe(
      "检测到当前页面与《写完算法作业》关联度较低。需要帮你直接关闭它，回到刚才的思路吗？",
    );
    expect(zhCN.deviation.primary).toBe("回到刚才的思路");
    expect(zhCN.deviation.secondary).toBe("与任务相关，放行本域 15 分钟");
    expect(zhCN.deviation.dismiss).toBe("结束本次意图会话");
    expect(zhCN.unlock.midnightTitle("00:42")).toBe(
      "现在是凌晨 00:42，夜深人静时很容易不知不觉多刷一会儿。",
    );
    expect(zhCN.unlock.midnightEssay).toBe(
      "如果确实需要临时解除防御，请用 50 字向明早的自己说明原因。",
    );
    expect(zhCN.unlock.duplicateHint).toBe(
      "检测到较多重复内容，请补充具体的解锁原因。",
    );
    expect(zhCN.unlock.offlinePassDisabled).toBe(
      "离线状态下无法校验跨端余量，请联网后使用或改用常规解锁",
    );
    expect(zhCN.unlock.focusPaused).toBe(
      "窗口失焦，计时已暂停 · 切回此页面后继续",
    );
    expect(zhCN.unlock.backToFocus).toBe("算了，回到专注");
    expect(zhCN.unlock.confirmRelease).toBe("确认临时解锁 10 分钟");
  });

  it("switches locales exhaustively", () => {
    expect(copyFor("zh-CN")).toBe(zhCN);
    expect(copyFor("en-US")).toBe(enUS);
    expect(enUS.deviation.primary.length).toBeGreaterThan(0);
    expect(enUS.unlock.focusPaused.length).toBeGreaterThan(0);
    expect(enUS.unlock.offlinePassDisabled.length).toBeGreaterThan(0);
  });
});
