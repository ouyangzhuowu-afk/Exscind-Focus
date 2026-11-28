import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createFocusMachine, reduceFocus, type Weekday } from "@aegis/core";
import { createPersisted, toSnapshot, type ByokProvider } from "../../shared/model";
import type { ExtRequest } from "../../shared/messages";
import { OptionsApp, type OptionsDispatch } from "./OptionsApp";

const NOW = 1_700_000_000_000;

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  window.location.hash = "#ledger";
});

function baseSnapshot() {
  return toSnapshot(createPersisted(NOW, "Asia/Shanghai"), NOW);
}

function mockDispatch(
  impl?: (command: ExtRequest) => { exportText: string; error: string },
): OptionsDispatch {
  return vi.fn(async (command: ExtRequest) => {
    if (impl) return impl(command);
    return { exportText: "", error: "" };
  });
}

describe("options app", () => {
  it("hides Pro+ sync during public beta", () => {
    vi.stubEnv("VITE_RELEASE_MODE", "public_beta");
    render(
      <OptionsApp snapshot={baseSnapshot()} error="" dispatch={mockDispatch()} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "隐私边界" }));
    expect(screen.queryByText("Pro+ 端到端同步")).toBeNull();
  });

  it("removes ledger placeholder rows", () => {
    window.location.hash = "#ledger";
    render(<OptionsApp snapshot={baseSnapshot()} error="" dispatch={mockDispatch()} />);
    expect(screen.queryByText("终身热力图")).toBeNull();
    expect(screen.queryByText("瑞士风周报海报 PNG")).toBeNull();
    expect(screen.getByText("JSON · CSV 导出")).toBeTruthy();
  });

  it("shows schedule weekday labels and quick presets when empty", () => {
    vi.stubEnv("VITE_RELEASE_MODE", "public_beta");
    const snapshot = {
      ...baseSnapshot(),
      focus: {
        ...baseSnapshot().focus,
        lock: {
          ...baseSnapshot().focus.lock,
          schedules: [],
          activeScheduleIds: [],
        },
      },
    };
    render(<OptionsApp snapshot={snapshot} error="" dispatch={mockDispatch()} />);
    fireEvent.click(screen.getByRole("button", { name: "专注排期" }));
    expect(screen.getByRole("button", { name: "工作日 09:30–12:00" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "工作日 09:30–12:00" }));
    expect(screen.getByRole("button", { name: "添加排期" })).toBeTruthy();
  });

  it("lists schedules with weekday tag and edit control", () => {
    vi.stubEnv("VITE_RELEASE_MODE", "public_beta");
    const snapshot = {
      ...baseSnapshot(),
      focus: {
        ...baseSnapshot().focus,
        lock: {
          ...baseSnapshot().focus.lock,
          schedules: [
            {
              id: "sched-1",
              weekdays: [1, 2, 3, 4, 5] as Weekday[],
              start: "09:30",
              end: "12:00",
              enabled: true,
            },
          ],
          activeScheduleIds: [],
        },
      },
    };
    render(<OptionsApp snapshot={snapshot} error="" dispatch={mockDispatch()} />);
    fireEvent.click(screen.getByRole("button", { name: "专注排期" }));
    expect(screen.getByText("工作日")).toBeTruthy();
    expect(screen.getByRole("button", { name: "编辑" })).toBeTruthy();
  });

  it("prefills Ollama guidance and saves with success tip", async () => {
    vi.stubEnv("VITE_RELEASE_MODE", "public_beta");
    const dispatch = mockDispatch(() => ({ exportText: "", error: "" }));
    const snapshot = {
      ...baseSnapshot(),
      settings: {
        ...baseSnapshot().settings,
        byokProvider: "off" as ByokProvider,
        byokEndpoint: "",
      },
    };
    render(<OptionsApp snapshot={snapshot} error="" dispatch={dispatch} />);
    fireEvent.click(screen.getByRole("button", { name: "意图防火墙" }));
    fireEvent.change(screen.getByLabelText("端点"), { target: { value: "ollama" } });
    expect(screen.getByText("本地运行，内容不离开这台电脑。")).toBeTruthy();
    expect((screen.getByLabelText("地址") as HTMLInputElement).value).toBe(
      "http://localhost:11434/v1/chat/completions",
    );
    fireEvent.click(screen.getByRole("button", { name: "保存边界" }));
    await waitFor(() => {
      expect(screen.getByText("已保存")).toBeTruthy();
    });
  });

  it("switches platforms including douyin, toggles per-site scene categories, and links logo to official site", () => {
    const dispatch = mockDispatch();
    render(<OptionsApp snapshot={baseSnapshot()} error="" dispatch={dispatch} />);
    const brandLink = screen.getByRole("link", { name: "访问 Exscind 剔刃官网" });
    expect(brandLink.getAttribute("href")).toBe("https://exscind.app");

    fireEvent.click(screen.getByRole("button", { name: "站点净化" }));
    fireEvent.click(screen.getByRole("tab", { name: "知乎" }));
    fireEvent.click(screen.getByRole("switch", { name: "知乎专题与频道页" }));
    expect(dispatch).toHaveBeenCalledWith({
      type: "save-site-categories",
      site: "zhihu",
      categories: ["home", "sidebar", "search", "nav"],
    });

    fireEvent.click(screen.getByRole("tab", { name: "抖音" }));
    fireEvent.click(screen.getByRole("switch", { name: "抖音侧边栏推荐" }));
    expect(dispatch).toHaveBeenCalledWith({
      type: "save-site-categories",
      site: "douyin",
      categories: ["home", "section", "search", "nav"],
    });
  });

  it("renders the newcomer guide tab and jumps to target panels", () => {
    render(<OptionsApp snapshot={baseSnapshot()} error="" dispatch={mockDispatch()} />);
    fireEvent.click(screen.getByRole("button", { name: "新手指南" }));
    expect(screen.getByRole("heading", { name: "新人使用指南" })).toBeTruthy();
    expect(screen.getByText(/抖音整屏静默 & 防滑切/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /前往站点与场景细调/ }));
    expect(screen.getByRole("heading", { name: "站点与场景净化" })).toBeTruthy();
  });

  it("submits anonymized user feedback report and displays confirmation id", async () => {
    const fetchSpy = vi.fn(async () =>
      new Response(JSON.stringify({ ok: true, id: "fb_0123456789abcdef" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchSpy);
    try {
      render(<OptionsApp snapshot={baseSnapshot()} error="" dispatch={mockDispatch()} />);
      fireEvent.click(screen.getByRole("button", { name: "体验反馈" }));
      expect(screen.getByRole("heading", { name: "5 秒脱敏体验反馈" })).toBeTruthy();

      fireEvent.change(screen.getByLabelText("具体表现或建议"), {
        target: { value: "抖音推荐卡片还在显示" },
      });
      fireEvent.click(screen.getByRole("button", { name: "提交脱敏反馈" }));

      await waitFor(() => {
        expect(screen.getByRole("status").textContent).toContain("fb_0123456789abcdef");
      });
      expect(fetchSpy).toHaveBeenCalledTimes(1);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("disables turning off enabled sites and scenes on SitesPanel while focus lock is active", () => {
    const lockedFocus = reduceFocus(
      createFocusMachine({ tier: "pro", timeZone: "Asia/Shanghai", nowMs: NOW }),
      { type: "start_ad_hoc", nowMs: NOW, durationMs: 25 * 60_000 },
    ).state;
    window.location.hash = "#sites";
    render(
      <OptionsApp
        snapshot={{ ...baseSnapshot(), focus: lockedFocus }}
        error=""
        dispatch={mockDispatch()}
      />,
    );
    expect(screen.getByRole("status").textContent).toContain("专注锁生效中");
    expect((screen.getByRole("switch", { name: "B站净化总开关" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("switch", { name: "B站首页信息流" }) as HTMLButtonElement).disabled).toBe(true);
  });
});