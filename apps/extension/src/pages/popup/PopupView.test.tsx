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

  it("toggles a site from the five-site panel", () => {
    const dispatch = vi.fn<(command: ExtRequest) => void>();
    render(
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
    fireEvent.click(screen.getByRole("button", { name: "管理 5 个站点" }));
    fireEvent.click(screen.getByRole("switch", { name: "B站" }));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "save-sites",
        sites: expect.not.arrayContaining(["bilibili"]),
      }),
    );
  });

});