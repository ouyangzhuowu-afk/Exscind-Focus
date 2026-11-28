import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createFocusMachine, reduceFocus } from "@aegis/core";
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
    fireEvent.click(screen.getByRole("button", { name: "结束会话" }));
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
    expect(screen.getByText("持续守护中 · 手动结束")).toBeTruthy();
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
    expect((screen.getByRole("switch", { name: "剔刃净化" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("switch", { name: "知乎" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByRole("button", { name: "暂停本页 15 分钟" })).toBeNull();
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
    const brandLink = screen.getByRole("link", { name: "访问 Exscind 剔刃官网" });
    expect(brandLink.getAttribute("href")).toBe("https://exscind.app");
    expect(brandLink.getAttribute("target")).toBe("_blank");

    expect(screen.getByText(/bilibili\.section/)).toBeTruthy();
    for (const label of ["B站", "YouTube", "知乎", "X", "小红书", "抖音"]) {
      expect(screen.getByRole("switch", { name: label })).toBeTruthy();
    }
    fireEvent.click(screen.getByRole("switch", { name: "B站" }));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "save-sites",
        sites: expect.not.arrayContaining(["bilibili"]),
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: /场景细调/ }));
    expect(onSites).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "体验反馈" }));
    expect(onFeedback).toHaveBeenCalled();
  });

});