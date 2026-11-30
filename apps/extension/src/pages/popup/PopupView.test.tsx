import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createFocusMachine, reduceFocus, zhCN } from "@aegis/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createPersisted, toSnapshot } from "../../shared/model";
import type { ExtRequest } from "../../shared/messages";
import { PopupView } from "./PopupView";

const NOW = 1_700_000_000_000;

afterEach(() => {
  cleanup();
});

function baseSnapshot() {
  return toSnapshot(createPersisted(NOW, "Asia/Shanghai"), NOW);
}

describe("popup view", () => {
  it("shows the error bar when dispatch fails", () => {
    render(
      <PopupView
        snapshot={baseSnapshot()}
        tabUrl="https://www.bilibili.com/"
        tabId={1}
        nowMs={NOW}
        error="先写下一件要完成的事。"
        dispatch={() => undefined}
        onLedger={() => undefined}
        onSettings={() => undefined}
        onUnlock={() => undefined}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("先写下一件要完成的事。");
  });

  it("shows active intent session with end action", () => {
    const dispatch = vi.fn<(command: ExtRequest) => void>();
    const snapshot = {
      ...baseSnapshot(),
      intentActive: true,
      intentGoal: "写完季度总结",
      intentEndsAtMs: NOW + 40 * 60_000,
    };
    render(
      <PopupView
        snapshot={snapshot}
        tabUrl="https://www.bilibili.com/"
        tabId={1}
        nowMs={NOW}
        error=""
        dispatch={dispatch}
        onLedger={() => undefined}
        onSettings={() => undefined}
        onUnlock={() => undefined}
      />,
    );
    expect(screen.getByText("写完季度总结")).toBeTruthy();
    expect(screen.getByText("40 分钟")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "结束任务" }));
    expect(dispatch).toHaveBeenCalledWith({
      type: "intent-action",
      action: "end",
      host: "www.bilibili.com",
    });
  });

  it("renders elapsed timer and ongoing hint for unlimited Pro intent sessions", () => {
    const snapshot = {
      ...baseSnapshot(),
      intentActive: true,
      intentGoal: "数据库",
      intentStartedAtMs: NOW - 125_000,
      intentEndsAtMs: null,
    };
    render(
      <PopupView
        snapshot={snapshot}
        tabUrl="https://www.zhihu.com/question/1"
        tabId={1}
        nowMs={NOW}
        error=""
        dispatch={() => undefined}
        onLedger={() => undefined}
        onSettings={() => undefined}
        onUnlock={() => undefined}
      />,
    );
    expect(screen.getByText("数据库")).toBeTruthy();
    expect(screen.getByText("00:02:05")).toBeTruthy();
    expect(screen.getByText("护航中 · 随时可结束")).toBeTruthy();
    expect(screen.queryByText(/525\d+/)).toBeNull();
  });

  it("disables purification switch and active site pills while focus lock is active", () => {
    const lockedFocus = reduceFocus(
      createFocusMachine({ tier: "pro", timeZone: "Asia/Shanghai", nowMs: NOW }),
      { type: "start_ad_hoc", nowMs: NOW, durationMs: 25 * 60_000 },
    ).state;
    const snapshot = {
      ...baseSnapshot(),
      focus: lockedFocus,
    };
    render(
      <PopupView
        snapshot={snapshot}
        tabUrl="https://www.zhihu.com/"
        tabId={1}
        nowMs={NOW}
        error=""
        dispatch={() => undefined}
        onLedger={() => undefined}
        onSettings={() => undefined}
        onUnlock={() => undefined}
      />,
    );
    expect((screen.getByRole("switch", { name: "推荐清理" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("switch", { name: "知乎" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByRole("button", { name: "临时看这一页 15 分钟" })).toBeNull();
    expect(screen.queryByText(/锁定期禁关屏蔽/)).toBeNull();
  });

  it("toggles a site directly from the always-visible six-site pills and links wordmark to official site", () => {
    const dispatch = vi.fn<(command: ExtRequest) => void>();
    const onSites = vi.fn();
    const onFeedback = vi.fn();
    render(
      <PopupView
        snapshot={baseSnapshot()}
        tabUrl="https://www.bilibili.com/v/tech/"
        tabId={1}
        nowMs={NOW}
        error=""
        dispatch={dispatch}
        onLedger={() => undefined}
        onSettings={() => undefined}
        onSites={onSites}
        onFeedback={onFeedback}
        onUnlock={() => undefined}
      />,
    );
    const brandLink = screen.getByRole("link", { name: "访问 Exscind Focus 剔刃官网" });
    expect(brandLink.getAttribute("href")).toBe("https://exscind.app");
    expect(brandLink.getAttribute("target")).toBe("_blank");

    expect(screen.getByText(/B站 · 频道页/)).toBeTruthy();
    for (const label of ["B站", "YouTube", "知乎", "X", "小红书", "抖音"]) {
      expect(screen.getByRole("switch", { name: label })).toBeTruthy();
    }
    expect(screen.queryByRole("switch", { name: "Reddit" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "更多平台 (+4)" }));
    for (const label of ["Reddit", "Instagram", "LinkedIn", "TikTok"]) {
      expect(screen.getByRole("switch", { name: label })).toBeTruthy();
    }
    fireEvent.click(screen.getByRole("switch", { name: "B站" }));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "save-sites",
        sites: expect.not.arrayContaining(["bilibili"]),
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: /细致设置/ }));
    expect(onSites).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "快速反馈" }));
    expect(onFeedback).toHaveBeenCalled();
  });

  it("prioritizes overseas platforms in EN mode and auto-expands secondary sites when visited", () => {
    const enSnap = {
      ...baseSnapshot(),
      settings: {
        ...baseSnapshot().settings,
        locale: "en-US" as const,
      },
    };
    const { unmount } = render(
      <PopupView
        snapshot={enSnap}
        tabUrl="https://www.reddit.com/"
        tabId={1}
        nowMs={NOW}
        error=""
        dispatch={() => undefined}
        onLedger={() => undefined}
        onSettings={() => undefined}
        onUnlock={() => undefined}
      />,
    );
    for (const label of ["YouTube", "X", "Reddit", "Instagram", "LinkedIn", "TikTok"]) {
      expect(screen.getByRole("switch", { name: label })).toBeTruthy();
    }
    expect(screen.queryByRole("switch", { name: "Bilibili" })).toBeNull();
    unmount();

    render(
      <PopupView
        snapshot={baseSnapshot()}
        tabUrl="https://www.reddit.com/r/rust"
        tabId={1}
        nowMs={NOW}
        error=""
        dispatch={() => undefined}
        onLedger={() => undefined}
        onSettings={() => undefined}
        onUnlock={() => undefined}
      />,
    );
    expect(screen.getByRole("switch", { name: "Reddit" })).toBeTruthy();
  });

  it("supports strict mode toggle + exclude terms on start and locks End during Focus Lock", () => {
    const dispatch = vi.fn<(command: ExtRequest) => void>();
    const { rerender } = render(
      <PopupView
        snapshot={baseSnapshot()}
        tabUrl="https://www.bilibili.com/"
        tabId={1}
        nowMs={NOW}
        error=""
        dispatch={dispatch}
        onLedger={() => undefined}
        onSettings={() => undefined}
        onUnlock={() => undefined}
      />,
    );
    const goalInput = screen.getByPlaceholderText(zhCN.intent.goalPlaceholder);
    fireEvent.change(goalInput, {
      target: { value: "数据库" },
    });
    fireEvent.click(screen.getByRole("button", { name: "强拦截" }));
    fireEvent.click(screen.getByRole("button", { name: "+ 排除词" }));
    fireEvent.change(screen.getByPlaceholderText(/不想看到的内容/), {
      target: { value: "培训广告, 八卦" },
    });
    fireEvent.submit(goalInput.closest("form")!);
    expect(dispatch).toHaveBeenCalledWith({
      type: "start-intent",
      goal: "数据库",
      exclude: "培训广告, 八卦",
      mode: "strict",
    });

    const lockedFocus = reduceFocus(
      createFocusMachine({ tier: "pro", timeZone: "Asia/Shanghai", nowMs: NOW }),
      { type: "start_ad_hoc", nowMs: NOW, durationMs: 25 * 60_000 },
    ).state;
    const lockedStrictSnap = {
      ...baseSnapshot(),
      focus: lockedFocus,
      intentActive: true,
      intentGoal: "数据库",
      intentExclude: "培训广告, 八卦",
      intentMode: "strict" as const,
      intentEndsAtMs: null,
    };
    rerender(
      <PopupView
        snapshot={lockedStrictSnap}
        tabUrl="https://www.zhihu.com/"
        tabId={1}
        nowMs={NOW}
        error=""
        dispatch={dispatch}
        onLedger={() => undefined}
        onSettings={() => undefined}
        onUnlock={() => undefined}
      />,
    );
    expect(screen.getByText("强拦截")).toBeTruthy();
    expect(screen.getByText("排除：培训广告, 八卦")).toBeTruthy();
    expect((screen.getByRole("button", { name: "结束任务" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("shows membership plan badge in topbar next to locale switch and opens settings on click", () => {
    const dispatch = vi.fn<(command: ExtRequest) => void>();
    const onSettings = vi.fn();
    const { rerender } = render(
      <PopupView
        snapshot={baseSnapshot()}
        tabUrl="https://example.com/"
        tabId={1}
        nowMs={NOW}
        error=""
        dispatch={dispatch}
        onLedger={() => undefined}
        onSettings={onSettings}
        onUnlock={() => undefined}
      />,
    );
    expect(screen.queryByText("当前网页 · 不改动原貌")).toBeNull();
    const trialBtn = screen.getByRole("button", { name: "查看当前套餐与会员状态" });
    expect(trialBtn.textContent).toBe("试用 7天");
    fireEvent.click(trialBtn);
    expect(onSettings).toHaveBeenCalledTimes(1);

    const paid = {
      ...baseSnapshot(),
      trialActive: false,
      effectiveTier: "pro" as const,
      license: {
        ...baseSnapshot().license,
        tier: "pro" as const,
        planCode: "pro_quarterly" as const,
      },
    };
    rerender(
      <PopupView
        snapshot={paid}
        tabUrl="https://example.com/"
        tabId={1}
        nowMs={NOW}
        error=""
        dispatch={dispatch}
        onLedger={() => undefined}
        onSettings={onSettings}
        onUnlock={() => undefined}
      />,
    );
    expect(screen.getByRole("button", { name: "查看当前套餐与会员状态" }).textContent).toBe("Pro 季卡");
  });

  it("shows Day 6-7 trial ending reminder with weekly hidden count and dispatches dismiss", () => {
    const dispatch = vi.fn<(command: ExtRequest) => void>();
    const snap = {
      ...baseSnapshot(),
      trialActive: true,
      trialDaysRemaining: 1,
      weekElementsHidden: 42,
      trialReminderDismissed: false,
    };
    render(
      <PopupView
        snapshot={snap}
        tabUrl="https://www.bilibili.com/"
        tabId={1}
        nowMs={NOW}
        error=""
        dispatch={dispatch}
        onLedger={() => undefined}
        onSettings={() => undefined}
        onUnlock={() => undefined}
      />,
    );
    expect(screen.getByText("7 天体验还剩最后 1 天")).toBeTruthy();
    expect(screen.getByText(/本周已帮你挡住 42 次分心推荐/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "关闭试用提醒" }));
    expect(dispatch).toHaveBeenCalledWith({ type: "dismiss-trial-reminder" });
  });

  it("shows in-place contextual upgrade cards for 3rd site and schedule clicks after trial expiry", () => {
    const dispatch = vi.fn<(command: ExtRequest) => void>();
    const expired = {
      ...baseSnapshot(),
      trialActive: false,
      trialDaysRemaining: 0,
      effectiveTier: "free" as const,
      effectiveSites: ["bilibili", "youtube"] as ("bilibili" | "youtube")[],
    };
    render(
      <PopupView
        snapshot={expired}
        tabUrl="https://www.bilibili.com/"
        tabId={1}
        nowMs={NOW}
        error=""
        dispatch={dispatch}
        onLedger={() => undefined}
        onSettings={() => undefined}
        onUnlock={() => undefined}
      />,
    );
    fireEvent.click(screen.getByRole("switch", { name: "知乎" }));
    expect(dispatch).not.toHaveBeenCalledWith(expect.objectContaining({ type: "save-sites" }));
    expect(screen.getByRole("region", { name: "免费版已选满 2 个网站" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "每日定时自动锁 · Pro" }));
    expect(screen.getByRole("region", { name: "每日定时自动专注属于 Pro" })).toBeTruthy();
  });

  it("shows milestone 5-star review nudge after 3 completed locks and dispatches status on rate or dismiss", () => {
    const dispatch = vi.fn<(command: ExtRequest) => void>();
    const onOpenUrl = vi.fn();
    const milestoneSnap = {
      ...baseSnapshot(),
      completedFocusLocks: 3,
      reviewPromptStatus: "pending" as const,
    };
    render(
      <PopupView
        snapshot={milestoneSnap}
        tabUrl="https://www.bilibili.com/"
        tabId={1}
        nowMs={NOW}
        error=""
        dispatch={dispatch}
        onLedger={() => undefined}
        onSettings={() => undefined}
        onOpenUrl={onOpenUrl}
        onUnlock={() => undefined}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "去给好评 →" }));
    expect(dispatch).toHaveBeenCalledWith({ type: "set-review-prompt", status: "rated" });
    expect(onOpenUrl).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "暂不评价" }));
    expect(dispatch).toHaveBeenCalledWith({ type: "set-review-prompt", status: "dismissed" });
  });
});