import { cleanup, fireEvent, render, screen } from "@testing-library/react";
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
    expect(brandLink.getAttribute("href")).toBe("https://exscind.pages.dev");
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