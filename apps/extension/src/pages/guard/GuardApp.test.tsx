import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createFocusMachine, reduceFocus, TEMP_RELEASE_MS, zhCN } from "@aegis/core";
import type { CommandReply, ExtRequest } from "../../shared/messages";
import { createPersisted, toSnapshot } from "../../shared/model";
import { GuardApp } from "./GuardApp";

const NOW = 1_700_000_000_000;
const TAMPER_PASS_HINT = "为了防误关，扩展管理页不能用紧急通行证，请写 50 字说明并等待 60 秒。";

afterEach(() => {
  cleanup();
});

function reply(snapshot = baseSnapshot()): CommandReply {
  return { ok: true, error: "", snapshot, exportText: "", banner: null };
}

function baseSnapshot() {
  const snapshot = toSnapshot(createPersisted(NOW, "Asia/Shanghai"), NOW);
  return {
    ...snapshot,
    focus: {
      ...snapshot.focus,
      tier: "pro" as const,
      lock: { ...snapshot.focus.lock, passesRemaining: 2 },
    },
  };
}

describe("guard app", () => {
  it("greys emergency pass on tamper pages", () => {
    render(
      <GuardApp
        snapshot={baseSnapshot()}
        tamper
        dispatch={vi.fn(async () => reply())}
      />,
    );
    const pass = screen.getByRole("button", {
      name: zhCN.unlock.emergencyPass(2),
    });
    expect((pass as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText(TAMPER_PASS_HINT)).toBeTruthy();
  });

  it("requires inline confirmation before guard-pass", async () => {
    const dispatch = vi.fn(async (command: ExtRequest) => {
      if (command.type === "guard-pass") return reply();
      return reply();
    });
    const started = reduceFocus(
      createFocusMachine({ tier: "pro", timeZone: "Asia/Shanghai", nowMs: NOW }),
      { type: "start_ad_hoc", nowMs: NOW, durationMs: 25 * 60_000 },
    );
    const snapshot = {
      ...baseSnapshot(),
      focus: started.state,
    };
    render(<GuardApp snapshot={snapshot} tamper={false} dispatch={dispatch} />);
    fireEvent.click(screen.getByRole("button", { name: zhCN.unlock.emergencyPass(2) }));
    expect(screen.getByText(/确定用掉 1 张紧急通行证/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "确认放行" }));
    expect(dispatch).toHaveBeenCalledWith({ type: "guard-pass" });
  });

  it("shows result card after temporary release", () => {
    const machine = reduceFocus(
      createFocusMachine({ tier: "pro", timeZone: "Asia/Shanghai", nowMs: NOW }),
      { type: "use_pass", nowMs: NOW },
    ).state;
    const snapshot = {
      ...baseSnapshot(),
      nowMs: NOW,
      focus: machine,
    };
    expect(machine.lock.releaseUntilMs).toBe(NOW + TEMP_RELEASE_MS);
    render(<GuardApp snapshot={snapshot} tamper={false} dispatch={vi.fn(async () => reply())} />);
    expect(screen.getByText("已临时放行 10 分钟")).toBeTruthy();
    expect(screen.getByRole("button", { name: "关闭这一页" })).toBeTruthy();
  });

  it("shows backend errors inline", async () => {
    const dispatch = vi.fn(async () => ({
      ok: false,
      error: "为了防误关，扩展管理页不能用紧急通行证，请写 50 字说明并等待 60 秒。",
      snapshot: baseSnapshot(),
      exportText: "",
      banner: null,
    }));
    render(<GuardApp snapshot={baseSnapshot()} tamper={false} dispatch={dispatch} />);
    await fireEvent.click(screen.getByRole("button", { name: zhCN.unlock.emergencyPass(2) }));
    await fireEvent.click(screen.getByRole("button", { name: "确认放行" }));
    expect((await screen.findByRole("alert")).textContent).toContain(TAMPER_PASS_HINT);
  });

  it("requires holding confirmRelease for 800ms before dispatching guard-confirm", () => {
    vi.useFakeTimers();
    try {
      const dispatch = vi.fn(async () => reply());
      const started = reduceFocus(
        createFocusMachine({ tier: "pro", timeZone: "Asia/Shanghai", nowMs: NOW }),
        { type: "start_ad_hoc", nowMs: NOW, durationMs: 25 * 60_000 },
      ).state;
      const confirmSnapshot = {
        ...baseSnapshot(),
        focus: {
          ...started,
          phase: { kind: "confirm" as const },
        },
      };
      render(<GuardApp snapshot={confirmSnapshot} tamper={false} dispatch={dispatch} />);
      const holdBtn = screen.getByRole("button", { name: zhCN.unlock.confirmRelease });

      fireEvent.pointerDown(holdBtn);
      vi.advanceTimersByTime(400);
      fireEvent.pointerUp(holdBtn);
      expect(dispatch).not.toHaveBeenCalledWith({ type: "guard-confirm" });

      fireEvent.pointerDown(holdBtn);
      vi.advanceTimersByTime(820);
      expect(dispatch).toHaveBeenCalledWith({ type: "guard-confirm" });
    } finally {
      vi.useRealTimers();
    }
  });

  it("renders intentDrift guard view with unlocked allow/end actions and Focus Lock gate", () => {
    const dispatch = vi.fn(async () => reply());
    const unlocked = {
      ...baseSnapshot(),
      intentActive: true,
      intentGoal: "数据库",
      intentMode: "strict" as const,
    };
    const { rerender } = render(
      <GuardApp snapshot={unlocked} tamper={false} intentDrift dispatch={dispatch} />,
    );
    expect(screen.getByText("当前目标：《数据库》")).toBeTruthy();
    expect(screen.getByRole("button", { name: "关闭此页，回到刚才的目标" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "结束本次任务" }));
    expect(dispatch).toHaveBeenCalledWith({ type: "intent-action", action: "end", host: "" });

    const lockedFocus = reduceFocus(
      createFocusMachine({ tier: "pro", timeZone: "Asia/Shanghai", nowMs: NOW }),
      { type: "start_ad_hoc", nowMs: NOW, durationMs: 25 * 60_000 },
    ).state;
    const lockedSnap = {
      ...unlocked,
      focus: lockedFocus,
    };
    rerender(<GuardApp snapshot={lockedSnap} tamper={false} intentDrift dispatch={dispatch} />);
    expect(screen.queryByRole("button", { name: "结束本次任务" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /申请临时解锁/ }));
    expect(dispatch).toHaveBeenCalledWith({ type: "guard-open", tamper: false });
  });

  it("does not expose confirmRelease while backend phase is still cooldown", () => {
    const started = reduceFocus(
      createFocusMachine({ tier: "pro", timeZone: "Asia/Shanghai", nowMs: NOW }),
      { type: "start_ad_hoc", nowMs: NOW, durationMs: 25 * 60_000 },
    ).state;
    const cooldownSnapshot = {
      ...baseSnapshot(),
      focus: {
        ...started,
        phase: { kind: "cooldown" as const, elapsedMs: 59_500 },
      },
    };
    render(<GuardApp snapshot={cooldownSnapshot} tamper={false} dispatch={vi.fn(async () => reply())} />);
    expect(screen.queryByRole("button", { name: zhCN.unlock.confirmRelease })).toBeNull();
  });
});