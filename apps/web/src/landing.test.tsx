import { validateEssay } from "@aegis/core";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { PricingSection } from "./components/PricingSection";
import { landingFor } from "./copy/landing";
import * as release from "./lib/release";
import * as unbind from "./lib/unbind";

describe("Exscind landing", () => {
  it("switches three sites and dissolves the noisy feed", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole("tab", { name: "B站" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByTestId("denoise-sandbox")).toHaveAttribute("data-denoised", "false");

    await user.click(screen.getByRole("tab", { name: "YouTube" }));
    expect(screen.getByRole("tab", { name: "YouTube" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByLabelText("搜索视频或频道")).toBeInTheDocument();
    expect(screen.getByText("订阅内容")).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "X" }));
    expect(screen.getByTestId("denoise-sandbox")).toHaveAttribute("data-site", "x");
    expect(screen.getByText("正在关注")).toBeInTheDocument();
    expect(screen.getByLabelText("搜索帖子")).toBeInTheDocument();
    expect(
      screen.getByText("检测到 14 处算法诱饵（推荐流 · 热搜 · 自动连播）"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("noise-layer")).toHaveAttribute("data-state", "exposed");

    await user.click(screen.getByRole("switch", { name: /开启剔刃/ }));
    expect(screen.getByTestId("denoise-sandbox")).toHaveAttribute("data-denoised", "true");
    expect(screen.getByTestId("noise-layer")).toHaveAttribute("data-state", "dissolved");
    expect(
      screen.getByText("已剔除 14 处算法诱饵 · 首帧 0ms 零闪烁 · 0 字节数据上传"),
    ).toBeInTheDocument();
    const calm = screen.getByText("搜索框与你的订阅都在，其余噪声已移出视野。");
    expect(calm).toHaveAttribute("data-state", "on");
    expect(calm).toHaveAttribute("aria-hidden", "false");
    expect(screen.getByLabelText("搜索帖子")).toBeInTheDocument();
    expect(screen.getByText("书签")).toBeInTheDocument();

    await user.click(screen.getByRole("switch", { name: /开启剔刃/ }));
    expect(screen.getByTestId("noise-layer")).toHaveAttribute("data-state", "exposed");
    expect(calm).toHaveAttribute("data-state", "off");
    expect(calm).toHaveAttribute("aria-hidden", "true");
  });

  it("counts with the core essay validator and blocks paste", async () => {
    const user = userEvent.setup();
    render(<App />);
    const sheet = screen.getByRole("textbox", { name: "50 字反思" });

    await user.type(sheet, "啊啊啊啊");
    expect(screen.getByTestId("word-count")).toHaveTextContent(
      `${validateEssay("啊啊啊啊", 50).effectiveCount} / 50`,
    );
    expect(validateEssay("啊啊啊啊", 50).effectiveCount).toBe(2);
    expect(screen.getByTestId("friction-hint")).toHaveTextContent("检测到较多重复内容，请补充具体的解锁原因。");

    await user.clear(sheet);
    await user.type(sheet, "测试测试测试");
    expect(screen.getByTestId("word-count")).toHaveTextContent(
      `${validateEssay("测试测试测试", 50).effectiveCount} / 50`,
    );
    expect(validateEssay("测试测试测试", 50).effectiveCount).toBe(2);

    await user.click(sheet);
    await user.paste("这段文字不该被贴进来");
    expect(sheet).toHaveValue("测试测试测试");
    expect(screen.getByText("已禁用复制粘贴，请亲手输入思考过程")).toBeInTheDocument();
  });

  it("switches PPP currency and the 中 / EN copy", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByTestId("price-free")).toHaveTextContent("¥0");
    expect(screen.getByTestId("price-annual")).toHaveTextContent("¥59/年");
    expect(screen.getByTestId("price-early")).toHaveTextContent("¥99");
    expect(screen.getByTestId("price-regular")).toHaveTextContent("¥149");
    expect(screen.getByText(/¥0\.16/)).toBeInTheDocument();
    expect(screen.getByTestId("roi-result")).toHaveTextContent("730 小时");
    expect(screen.queryByText(/Lemon Squeezy/i)).not.toBeInTheDocument();

    await user.click(screen.getByTestId("billing-quarterly"));
    expect(screen.getByTestId("price-annual")).toHaveTextContent("¥19.9/季");

    await user.click(screen.getByRole("button", { name: "8h" }));
    expect(screen.getByTestId("roi-result")).toHaveTextContent("2920 小时");

    await user.click(screen.getByRole("tab", { name: /Global/ }));
    expect(screen.getByTestId("price-free")).toHaveTextContent("$0");
    expect(screen.getByTestId("price-annual")).toHaveTextContent("$9.9/qtr");
    await user.click(screen.getByTestId("billing-annual"));
    expect(screen.getByTestId("price-annual")).toHaveTextContent("$24/yr");
    expect(screen.getByTestId("price-early")).toHaveTextContent("$39");
    expect(screen.getByTestId("price-regular")).toHaveTextContent("$59");
    expect(screen.getByText(/\$0\.07/)).toBeInTheDocument();
    expect(screen.getByText(/较季卡省 39%/)).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /中国大陆/ }));
    expect(screen.getByTestId("price-early")).toHaveTextContent("¥99");

    await user.click(screen.getByRole("button", { name: /^EN$/ }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/retrieval tool/i);
    expect(screen.getByRole("link", { name: "Architecture" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "How it works" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "核心架构" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "工作原理" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Zero-upload privacy" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "YouTube" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Install free (Chrome / Edge)" })).toBeInTheDocument();
    const sandbox = screen.getByTestId("denoise-sandbox");
    expect(
      within(sandbox).getByRole("button", {
        name: "Async Rust Runtime Walkthrough: Wakers to Schedulers",
      }),
    ).toBeInTheDocument();
    expect(sandbox.textContent).not.toMatch(/已关注动态|收藏夹|核心架构|工作原理/);

    await user.click(screen.getByRole("button", { name: /^中$/ }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "把互联网从多巴胺老虎机，还原成纯粹的检索工具。",
    );
    expect(screen.getByRole("link", { name: "零上传隐私" })).toBeInTheDocument();
  });

  it("keeps the formal price preview next to the public beta lead", () => {
    render(
      <PricingSection
        copy={landingFor("zh-CN")}
        region="cn"
        onRegion={() => undefined}
        showBeta
      />,
    );
    expect(screen.getByTestId("public-beta-pricing")).toHaveTextContent(
      "当前全部本地能力均可免费使用。以下是完整版本定价方案，暂未开启在线支付。",
    );
    expect(screen.getByTestId("price-early")).toHaveTextContent("¥99");
    expect(screen.getByTestId("price-regular")).toHaveTextContent("¥149");
    expect(screen.getByTestId("price-free")).toHaveTextContent("¥0");
  });

  it("renders hybrid three-tier pricing without premature Pro+ or Pro AI tiers", () => {
    render(<App />);
    expect(screen.getByTestId("tier-annual")).toBeInTheDocument();
    expect(screen.getByTestId("tier-pro")).toBeInTheDocument();
    expect(screen.queryByTestId("tier-pro-ai")).not.toBeInTheDocument();
    expect(screen.queryByTestId("tier-pro-plus")).not.toBeInTheDocument();
  });

  it("keeps device unbind local when no API URL is configured", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "自助解绑旧设备" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "关闭解绑弹窗背景" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: (name) => name === "关闭" })).toBeInTheDocument();
    expect(screen.getByText("同一授权码每 30 天最多自助解绑 3 次。")).toBeInTheDocument();
    expect(screen.getByText(/未配置服务地址/)).toBeInTheDocument();
    await user.type(screen.getByRole("textbox", { name: "授权码" }), "PRO-KEY");
    await user.type(screen.getByRole("textbox", { name: "设备标识" }), "desk-01");
    await user.click(screen.getByRole("button", { name: "解绑此设备" }));
    expect(screen.getByRole("status")).toHaveTextContent("未发送。演示模式把这次填写留在本地。");
    expect(screen.getByRole("textbox", { name: "授权码" })).toHaveValue("PRO-KEY");
  });
});

describe("public beta install guide", () => {
  const SHA = "ab".repeat(32);

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  function openGuide() {
    vi.spyOn(release, "opensInstallGuide").mockReturnValue(true);
  }

  it("opens from the hero and the navbar, then closes from the backdrop and Escape", async () => {
    openGuide();
    const user = userEvent.setup();
    render(<App />);

    expect(screen.queryByRole("link", { name: "一键免费安装（Chrome / Edge）" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "一键免费安装（Chrome / Edge）" }));
    const dialog = screen.getByRole("dialog", { name: "安装 Exscind 剔刃（V1.5 六站版）" });
    expect(dialog).toHaveClass("overflow-y-auto", "sm:max-w-[520px]");
    expect(dialog.parentElement).toHaveClass("items-end", "sm:items-center");
    const guide = within(dialog);
    expect(guide.getByText("01")).toBeInTheDocument();
    expect(guide.getByText("02")).toBeInTheDocument();
    expect(guide.getByText("03")).toBeInTheDocument();
    expect(guide.getByText("chrome://extensions")).toBeInTheDocument();
    expect(guide.getByText("edge://extensions")).toBeInTheDocument();
    expect(guide.queryByText("校验码")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "关闭安装指引" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: (name: string) => name === "免费安装" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("keeps a store URL as a direct link", () => {
    vi.spyOn(release, "opensInstallGuide").mockReturnValue(false);
    vi.spyOn(release, "installUrl").mockReturnValue("https://chromewebstore.google.com/detail/exscind");
    render(<App />);
    const store = "https://chromewebstore.google.com/detail/exscind";
    expect(screen.getByRole("link", { name: "一键免费安装（Chrome / Edge）" })).toHaveAttribute("href", store);
    expect(screen.getByRole("link", { name: (name: string) => name === "免费安装" })).toHaveAttribute("href", store);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("copies the extensions pages, shows the checksum, and confirms the download", async () => {
    openGuide();
    vi.spyOn(release, "betaSha256").mockReturnValue(SHA);
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(<App />);
    await user.click(screen.getByRole("button", { name: (name: string) => name === "免费安装" }));

    await user.click(screen.getByRole("button", { name: "复制 Chrome 的扩展页地址" }));
    expect(writeText).toHaveBeenCalledWith("chrome://extensions");
    expect(screen.getByRole("button", { name: "已复制" })).toHaveClass("text-sage");

    await user.click(screen.getByRole("button", { name: "复制 Edge 的扩展页地址" }));
    expect(writeText).toHaveBeenCalledWith("edge://extensions");

    await user.click(screen.getByRole("button", { name: "复制校验码" }));
    expect(writeText).toHaveBeenCalledWith(SHA);
    expect(screen.getByText(SHA)).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "下载安装包（v1.5.0 .zip）" }));
    expect(screen.getByRole("link", { name: "下载安装包（v1.5.0 .zip）" })).toHaveAttribute(
      "href",
      "/downloads/exscind-v1.5.0-beta.zip",
    );
    expect(
      screen.getByRole("link", { name: "前往微软 Edge 商店一键安装" }),
    ).toHaveAttribute("href", release.EDGE_STORE_DEFAULT_URL);
    expect(screen.getByRole("status")).toHaveTextContent("已开始下载，解压后按第 2 步加载文件夹");
    expect(screen.getByRole("link", { name: "备用下载（GitHub Releases）" })).toHaveAttribute(
      "href",
      "https://github.com/ouyangzhuowu-afk/Exscind/releases/latest",
    );

    await user.click(screen.getByRole("button", { name: /^EN$/ }));
    expect(screen.getByRole("dialog", { name: "Install Exscind (V1.5 Six-Site)" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Download extension package (v1.5.0 .zip)" })).toBeInTheDocument();
  });

  it("puts the copy label back after 2 seconds", async () => {
    vi.useFakeTimers();
    openGuide();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(<App />);
    act(() => {
      screen.getByRole("button", { name: (name: string) => name === "免费安装" }).click();
    });
    act(() => {
      screen.getByRole("button", { name: "复制 Chrome 的扩展页地址" }).click();
    });
    await act(async () => {
      await Promise.resolve();
    });
    expect(screen.getByRole("button", { name: "已复制" })).toBeInTheDocument();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000);
    });
    expect(screen.getByRole("button", { name: "复制 Chrome 的扩展页地址" })).toBeInTheDocument();
  });

  it("disables the main download and highlights the backup when the package address is unusable", async () => {
    openGuide();
    vi.spyOn(release, "betaZipUrl").mockReturnValue("notaurl");
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "一键免费安装（Chrome / Edge）" }));
    expect(screen.getByRole("button", { name: "下载安装包（v1.5.0 .zip）" })).toBeDisabled();
    expect(screen.getByText(/下载遇到问题/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "备用下载（GitHub Releases）" })).toHaveClass("text-ochre");
  });

  it("supports switching all 6 platforms in the sandbox, renders GuideSection & FeatureBento, and links logos to /", async () => {
    const user = userEvent.setup();
    render(<App />);
    const bannerLogo = within(screen.getByRole("banner")).getByRole("link", { name: /EXSCIND/ });
    expect(bannerLogo).toHaveAttribute("href", "/");
    const footerLogo = within(screen.getByRole("contentinfo")).getByRole("link", { name: /EXSCIND/ });
    expect(footerLogo).toHaveAttribute("href", "/");
    expect(within(screen.getByRole("banner")).getByRole("link", { name: "使用指南" })).toHaveAttribute("href", "#guide");

    const guideRegion = screen.getByRole("region", { name: "使用指南" });
    expect(within(guideRegion).getByText(/抖音保留关注\/朋友\/我的/)).toBeInTheDocument();

    expect(screen.getByText("不只是隐藏首页，而是全站级的注意力边界。")).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "知乎" }));
    expect(screen.getByTestId("denoise-sandbox")).toHaveAttribute("data-site", "zhihu");
    expect(screen.getByTestId("denoise-sandbox").textContent).not.toMatch(/0000|9999/);
    await user.click(screen.getByRole("tab", { name: "小红书" }));
    expect(screen.getByTestId("denoise-sandbox")).toHaveAttribute("data-site", "xiaohongshu");
    expect(screen.getByTestId("denoise-sandbox").textContent).not.toMatch(/0000|9999/);
    await user.click(screen.getByRole("tab", { name: "抖音" }));
    expect(screen.getByTestId("denoise-sandbox")).toHaveAttribute("data-site", "douyin");
    expect(screen.getByTestId("denoise-sandbox").textContent).not.toMatch(/0000|9999/);
  });

  it("opens the sanitized feedback drawer from GuideSection and Footer", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "5 秒反馈漏网 / 误杀" }));
    const dialog = screen.getByRole("dialog", { name: "5 秒脱敏体验反馈" });
    expect(dialog).toBeInTheDocument();
    expect(document.body.style.overflow).toBe("hidden");
    await user.click(within(dialog).getByRole("button", { name: "提交脱敏反馈" }));
    expect(within(dialog).getByRole("status")).toHaveTextContent("请至少输入 2 个字的具体描述。");
    await user.click(within(dialog).getByRole("button", { name: "关闭" }));
    expect(screen.queryByRole("dialog", { name: "5 秒脱敏体验反馈" })).not.toBeInTheDocument();
    expect(document.body.style.overflow).not.toBe("hidden");
  });

  it("starts the FocusRing cooldown directly from Enter 60s cooldown after 50 valid chars", async () => {
    const user = userEvent.setup();
    render(<App />);
    const sheet = screen.getByRole("textbox", { name: "50 字反思" });
    const essay = Array.from({ length: 50 }, (_, i) => String.fromCharCode(0x4e00 + i)).join(" ");
    await user.type(sheet, essay);
    const enterBtn = screen.getByRole("button", { name: "进入 60 秒冷静期" });
    expect(enterBtn).toBeEnabled();
    await user.click(enterBtn);
    expect(screen.getByRole("button", { name: "预览 60 秒冷静期" })).toBeDisabled();
  });

  it("preserves FeatureBento scene toggles across locale switches", async () => {
    const user = userEvent.setup();
    render(<App />);
    const bento = screen.getByRole("region", { name: "ARCHITECTURE" });
    const homeBtn = within(bento).getByRole("button", { name: "首页流" });
    expect(homeBtn).toHaveAttribute("aria-pressed", "true");
    await user.click(homeBtn);
    expect(within(bento).getByText("4 / 5 SHIELDED")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^EN$/ }));
    expect(within(bento).getByText("4 / 5 SHIELDED")).toBeInTheDocument();
    expect(within(bento).getByRole("button", { name: "Home Feed" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("localizes DenoiseSandbox in EN and handles direct search navigation", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: /^EN$/ }));
    const sandbox = screen.getByTestId("denoise-sandbox");
    expect(within(sandbox).getByText("EXSCIND SANCTUARY")).toBeInTheDocument();
    const searchInput = within(sandbox).getByRole("textbox", {
      name: "Search videos, series, or uploaders",
    });
    await user.type(searchInput, "TypeScript{Enter}");
    expect(within(sandbox).getByRole("status")).toHaveTextContent(
      'Direct jump to "TypeScript" — zero feed detours',
    );
  });

  it("shows mobile desktop-handoff helper and pricing beta transition notice in InstallDrawer", async () => {
    vi.spyOn(release, "isPublicBeta").mockReturnValue(true);
    vi.spyOn(release, "opensInstallGuide").mockReturnValue(true);
    const originalUa = navigator.userAgent;
    Object.defineProperty(navigator, "userAgent", {
      configurable: true,
      value: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148",
    });
    try {
      const user = userEvent.setup();
      render(<App />);
      await user.click(screen.getByRole("button", { name: "锁定早鸟买断" }));
      const dialog = screen.getByRole("dialog", { name: "安装 Exscind 剔刃（V1.5 六站版）" });
      expect(
        within(dialog).getByText("当前公开版已解锁全部本地 Pro 能力，暂不收费，直接安装即可体验。"),
      ).toBeInTheDocument();
      expect(within(dialog).getByRole("button", { name: "复制官网链接发给电脑" })).toBeInTheDocument();
    } finally {
      vi.restoreAllMocks();
      Object.defineProperty(navigator, "userAgent", {
        configurable: true,
        value: originalUa,
      });
    }
  });

  it("opens mobile navigation menu from Navbar button", async () => {
    const user = userEvent.setup();
    render(<App />);
    const toggle = screen.getByRole("button", { name: "打开导航菜单" });
    await user.click(toggle);
    const mobileNav = screen.getByRole("navigation", { name: "打开导航菜单" });
    expect(within(mobileNav).getByRole("button", { name: "体验反馈" })).toBeInTheDocument();
  });

  it("renders zero Chinese characters in EN mode across landing, all 6 sandbox tabs, and modals", async () => {
    vi.spyOn(release, "opensInstallGuide").mockReturnValue(true);
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: /^EN$/ }));
    expect(document.title).not.toMatch(/[\u4e00-\u9fff]/);

    for (const tabName of ["Bilibili", "YouTube", "Zhihu", "X", "Xiaohongshu", "Douyin"]) {
      await user.click(screen.getByRole("tab", { name: new RegExp(`^${tabName}$`) }));
    }

    const assertNoHanOutsideLangSwitch = () => {
      const langZhButton = screen.getByRole("button", { name: /^中$/ });
      const textWithoutSwitch = (document.body.textContent ?? "").replace(
        langZhButton.textContent ?? "中",
        "",
      );
      expect(textWithoutSwitch).not.toMatch(/[\u4e00-\u9fff]/);
    };

    assertNoHanOutsideLangSwitch();

    await user.click(screen.getByRole("button", { name: /^Following\s+Locked$/ }));
    expect(screen.getByText(/Wheel & arrow video switching locked/)).toBeInTheDocument();
    assertNoHanOutsideLangSwitch();

    await user.click(screen.getByRole("tab", { name: /^YouTube$/ }));
    await user.click(screen.getByRole("button", { name: /^Subscriptions\s+4 new$/ }));
    expect(screen.getAllByText(/Building Zero-Latency Browser Extensions in 2026/)).toHaveLength(2);
    expect(screen.getByText("Exscind (First-frame shield)")).toBeInTheDocument();
    expect(screen.getByText("Local Storage")).toBeInTheDocument();
    assertNoHanOutsideLangSwitch();

    await user.click(screen.getByRole("button", { name: "Install free (Chrome / Edge)" }));
    assertNoHanOutsideLangSwitch();
    await user.keyboard("{Escape}");

    await user.click(screen.getByRole("button", { name: "5s Badcase Feedback" }));
    assertNoHanOutsideLangSwitch();
  });

  it("initializes directly in EN when ?lang=en is present (for store privacy reviewers)", () => {
    window.history.pushState({}, "", "/privacy?lang=en");
    try {
      render(<App />);
      expect(document.documentElement.lang).toBe("en-US");
      expect(screen.getByTestId("price-free")).toHaveTextContent("$0");
      const langZhButton = screen.getByRole("button", { name: /^中$/ });
      const textWithoutSwitch = (document.body.textContent ?? "").replace(
        langZhButton.textContent ?? "中",
        "",
      );
      expect(textWithoutSwitch).not.toMatch(/[\u4e00-\u9fff]/);
      expect(screen.getByRole("heading", { name: "The data stays on this device." })).toBeInTheDocument();
    } finally {
      window.history.pushState({}, "", "/");
    }
  });

  it("routes Edge desktop users directly to Microsoft Edge Add-ons in public beta", () => {
    vi.spyOn(release, "opensInstallGuide").mockReturnValue(true);
    const originalUa = navigator.userAgent;
    Object.defineProperty(navigator, "userAgent", {
      configurable: true,
      value:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0",
    });
    try {
      render(<App />);
      expect(screen.getByRole("link", { name: "一键免费安装（Chrome / Edge）" })).toHaveAttribute(
        "href",
        release.EDGE_STORE_DEFAULT_URL,
      );
      expect(screen.getByRole("link", { name: (name: string) => name === "免费安装" })).toHaveAttribute(
        "href",
        release.EDGE_STORE_DEFAULT_URL,
      );
    } finally {
      vi.restoreAllMocks();
      Object.defineProperty(navigator, "userAgent", {
        configurable: true,
        value: originalUa,
      });
    }
  });

  it("opens TermsDrawer directly at /terms and stays Chinese-free in ?lang=en", () => {
    window.history.pushState({}, "", "/terms?lang=en");
    try {
      render(<App />);
      expect(
        screen.getByRole("dialog", { name: "Terms of Service & Refund Policy" }),
      ).toBeInTheDocument();
      const langZhButton = screen.getByRole("button", { name: /^中$/ });
      const textWithoutSwitch = (document.body.textContent ?? "").replace(
        langZhButton.textContent ?? "中",
        "",
      );
      expect(textWithoutSwitch).not.toMatch(/[\u4e00-\u9fff]/);
    } finally {
      window.history.pushState({}, "", "/");
    }
  });

  it("opens RedeemDrawer at /redeem, verifies orderId, and stays Chinese-free in ?lang=en", async () => {
    const user = userEvent.setup();
    vi.spyOn(unbind, "apiBase").mockReturnValue("https://api.exscind.app");
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          ok: true,
          licenseKey: "EXSCIND-CN-ABCD-EFGH-JKLM",
          region: "cn",
          idempotent: false,
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      ),
    );
    window.history.pushState({}, "", "/redeem?lang=en");
    try {
      render(<App />);
      const dialog = screen.getByRole("dialog", { name: "Redeem Mianbaoduo Order" });
      expect(dialog).toBeInTheDocument();
      const langZhButton = screen.getByRole("button", { name: /^中$/ });
      const textWithoutSwitch = (document.body.textContent ?? "").replace(
        langZhButton.textContent ?? "中",
        "",
      );
      expect(textWithoutSwitch).not.toMatch(/[\u4e00-\u9fff]/);

      await user.type(
        within(dialog).getByLabelText("Mianbaoduo order ID (32 alphanumeric characters)"),
        "3faa1cfd5a364d29a5d2aec8606a2fxa",
      );
      await user.click(within(dialog).getByRole("button", { name: "Verify & Claim License Key" }));

      expect(fetchMock).toHaveBeenCalledWith(
        "https://api.exscind.app/v1/redeem/mianbaoduo",
        expect.objectContaining({ method: "POST" }),
      );
      expect(await within(dialog).findByTestId("redeemed-license-key")).toHaveTextContent(
        "EXSCIND-CN-ABCD-EFGH-JKLM",
      );

      fetchMock.mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            ok: true,
            licenseKey: "CREEM-GL-ABCD-EFGH",
            region: "global",
            idempotent: false,
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        ),
      );
      await user.click(within(dialog).getByRole("tab", { name: "Global · Creem" }));
      await user.type(within(dialog).getByLabelText("Creem Checkout ID"), "chk_test_12345");
      await user.click(within(dialog).getByRole("button", { name: "Look Up Creem License Key" }));
      expect(fetchMock).toHaveBeenLastCalledWith(
        "https://api.exscind.app/v1/redeem/creem",
        expect.objectContaining({ method: "POST" }),
      );
      expect(await within(dialog).findByTestId("redeemed-license-key")).toHaveTextContent(
        "CREEM-GL-ABCD-EFGH",
      );
      expect(dialog.textContent ?? "").not.toMatch(/[\u4e00-\u9fff]/);
    } finally {
      vi.restoreAllMocks();
      window.history.pushState({}, "", "/");
    }
  });

  it("opens RedeemDrawer from #redeem hash fragment and ?redeem=1 query", () => {
    window.history.pushState({}, "", "/#redeem");
    try {
      const { unmount } = render(<App />);
      expect(screen.getByRole("dialog", { name: "面包多订单自助领激活码" })).toBeInTheDocument();
      unmount();

      window.history.pushState({}, "", "/?redeem=1");
      render(<App />);
      expect(screen.getByRole("dialog", { name: "面包多订单自助领激活码" })).toBeInTheDocument();
    } finally {
      window.history.pushState({}, "", "/");
    }
  });
});
