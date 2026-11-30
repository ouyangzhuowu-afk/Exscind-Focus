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
    fireEvent.click(screen.getByRole("button", { name: "隐私设置" }));
    expect(screen.queryByText("Pro+ 端到端同步")).toBeNull();
  });

  it("removes ledger placeholder rows", () => {
    window.location.hash = "#ledger";
    render(<OptionsApp snapshot={baseSnapshot()} error="" dispatch={mockDispatch()} />);
    expect(screen.queryByText("终身热力图")).toBeNull();
    expect(screen.queryByText("瑞士风周报海报 PNG")).toBeNull();
    expect(screen.getByText("导出数据备份 (CSV · JSON)")).toBeTruthy();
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
    fireEvent.click(screen.getByRole("button", { name: "每日定时" }));
    expect(screen.getByRole("button", { name: "工作日 09:30–12:00" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "工作日 09:30–12:00" }));
    expect(screen.getByRole("button", { name: "添加定时" })).toBeTruthy();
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
    fireEvent.click(screen.getByRole("button", { name: "每日定时" }));
    expect(screen.getByText("工作日")).toBeTruthy();
    expect(screen.getByRole("button", { name: "修改" })).toBeTruthy();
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
    fireEvent.click(screen.getByRole("button", { name: "防走神提醒" }));
    fireEvent.change(screen.getByLabelText("AI 服务类型"), { target: { value: "ollama" } });
    expect(screen.getByText("在你的电脑本机运行，网页内容绝不会发给外部服务器。")).toBeTruthy();
    expect((screen.getByLabelText("接口地址") as HTMLInputElement).value).toBe(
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
    const brandLink = screen.getByRole("link", { name: "访问 Exscind Focus 剔刃官网" });
    expect(brandLink.getAttribute("href")).toBe("https://exscind.app");

    fireEvent.click(screen.getByRole("button", { name: "网站清理" }));
    fireEvent.click(screen.getByRole("tab", { name: "知乎" }));
    fireEvent.click(screen.getByRole("switch", { name: "知乎频道与分类页" }));
    expect(dispatch).toHaveBeenCalledWith({
      type: "save-site-categories",
      site: "zhihu",
      categories: ["home", "sidebar", "search", "nav"],
    });

    fireEvent.click(screen.getByRole("tab", { name: "抖音" }));
    fireEvent.click(screen.getByRole("switch", { name: "抖音右侧相关推荐" }));
    expect(dispatch).toHaveBeenCalledWith({
      type: "save-site-categories",
      site: "douyin",
      categories: ["home", "section", "search", "nav"],
    });

    fireEvent.click(screen.getByRole("tab", { name: "Reddit" }));
    fireEvent.click(screen.getByRole("switch", { name: "Reddit首页推荐" }));
    expect(dispatch).toHaveBeenCalledWith({
      type: "save-site-categories",
      site: "reddit",
      categories: ["section", "sidebar", "search", "nav"],
    });
  });

  it("renders the newcomer guide tab and jumps to target panels", () => {
    render(<OptionsApp snapshot={baseSnapshot()} error="" dispatch={mockDispatch()} />);
    fireEvent.click(screen.getByRole("button", { name: "新手指南" }));
    expect(screen.getByRole("heading", { name: "新人使用指南" })).toBeTruthy();
    expect(screen.getByText(/2\. 抖音防连续刷屏 & 防手滑切走/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /调整各网站清理开关/ }));
    expect(screen.getByRole("heading", { name: "各网站精细开关" })).toBeTruthy();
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
      fireEvent.click(screen.getByRole("button", { name: "快速反馈" }));
      expect(screen.getByRole("heading", { name: "5 秒快速反馈（不传隐私）" })).toBeTruthy();

      fireEvent.change(screen.getByLabelText("具体问题或建议"), {
        target: { value: "抖音推荐卡片还在显示" },
      });
      fireEvent.click(screen.getByRole("button", { name: "提交反馈" }));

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
    expect(screen.getByRole("status").textContent).toContain("专注锁正在保护中");
    expect((screen.getByRole("switch", { name: "B站清理总开关" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("switch", { name: "B站首页推荐" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("syncs document data-theme and toggles light/dark mode from the sidebar button", () => {
    const dispatch = mockDispatch();
    const darkSnap = baseSnapshot();
    const { rerender } = render(
      <OptionsApp snapshot={darkSnap} error="" dispatch={dispatch} />,
    );
    expect(document.documentElement.dataset.theme).toBe("dark");
    fireEvent.click(screen.getByRole("button", { name: "换到浅色外观" }));
    expect(dispatch).toHaveBeenCalledWith({ type: "set-theme", themeMode: "light" });

    const lightSnap = {
      ...darkSnap,
      settings: { ...darkSnap.settings, themeMode: "light" as const },
    };
    rerender(<OptionsApp snapshot={lightSnap} error="" dispatch={dispatch} />);
    expect(document.documentElement.dataset.theme).toBe("light");
    fireEvent.click(screen.getByRole("button", { name: "换到深色外观" }));
    expect(dispatch).toHaveBeenCalledWith({ type: "set-theme", themeMode: "dark" });
  });

  it("opens contextual upgrade cards in SitesPanel and SchedulePanel for free post-trial users", () => {
    const dispatch = mockDispatch();
    const freeSnap = {
      ...baseSnapshot(),
      trialActive: false,
      trialDaysRemaining: 0,
      effectiveTier: "free" as const,
      effectiveSites: ["bilibili", "youtube"] as ("bilibili" | "youtube")[],
    };
    window.location.hash = "#sites";
    render(<OptionsApp snapshot={freeSnap} error="" dispatch={dispatch} />);

    fireEvent.click(screen.getByRole("tab", { name: "知乎" }));
    fireEvent.click(screen.getByRole("switch", { name: "知乎清理总开关" }));
    expect(screen.getByRole("region", { name: "免费版已选满 2 个网站" })).toBeTruthy();

    fireEvent.click(screen.getByRole("switch", { name: "知乎右侧相关推荐" }));
    expect(screen.getByRole("region", { name: "分场景清理与滚轮锁属于 Pro" })).toBeTruthy();
    expect(dispatch).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "每日定时" }));
    expect(screen.getByRole("region", { name: "每日定时自动专注属于 Pro" })).toBeTruthy();
  });
});