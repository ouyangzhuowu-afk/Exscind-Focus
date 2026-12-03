import { validateEssay } from "@aegis/core";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { PricingSection } from "./components/PricingSection";
import { enUS } from "./copy/en";
import { zhCN } from "./copy/zh";
import * as release from "./lib/release";
import * as unbind from "./lib/unbind";

function setUa(ua: string) {
  Object.defineProperty(navigator, "userAgent", { configurable: true, value: ua });
}

function assertNoHanOutsideLangSwitch() {
  const langZhButton = screen.getByRole("button", { name: /^中$/ });
  const textWithoutSwitch = (document.body.textContent ?? "").replace(
    langZhButton.textContent ?? "中",
    "",
  );
  expect(textWithoutSwitch).not.toMatch(/[\u4e00-\u9fff]/);
}

describe("Exscind landing", () => {
  const originalUa = navigator.userAgent;

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    vi.useRealTimers();
    setUa(originalUa);
    window.history.pushState({}, "", "/");
  });

  it("switches sites via click and keyboard, toggles top switch, and drags slider blade", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("不封网站，只切掉推荐算法。");
    expect(screen.getByText(/新装免费送 7 天 Pro 试用/)).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "B站" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByTestId("denoise-sandbox")).toHaveAttribute("data-denoised", "false");

    const biliTab = screen.getByRole("tab", { name: "B站" });
    biliTab.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "YouTube" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByLabelText("搜索视频或频道")).toBeInTheDocument();
    expect(await screen.findByText("订阅内容")).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "X" }));
    expect(screen.getByTestId("denoise-sandbox")).toHaveAttribute("data-site", "x");
    expect(screen.getByText("正在关注")).toBeInTheDocument();
    expect(screen.getByLabelText("搜索帖子")).toBeInTheDocument();
    expect(screen.getByText(/当前页面有 11 处让人刷停不下来的推荐内容/)).toBeInTheDocument();
    expect(screen.getByTestId("noise-layer")).toHaveAttribute("data-state", "exposed");

    await user.click(screen.getByRole("switch", { name: "开启 Exscind Focus 净化" }));
    expect(screen.getByTestId("denoise-sandbox")).toHaveAttribute("data-denoised", "true");
    expect(screen.getByTestId("noise-layer")).toHaveAttribute("data-state", "dissolved");
    expect(screen.getByText(/已藏起 11 处推荐与热榜 · 一打开就干净 · 数据未离开本机/)).toBeInTheDocument();
    const calm = screen.getByText("搜索框与你的订阅都在，乱七八糟的推荐已经看不到了。");
    expect(calm).toHaveAttribute("data-state", "on");
    expect(calm).toHaveAttribute("aria-hidden", "false");

    await user.click(screen.getByRole("switch", { name: "开启 Exscind Focus 净化" }));
    expect(screen.getByTestId("noise-layer")).toHaveAttribute("data-state", "exposed");

    const slider = screen.getByRole("slider", { name: zhCN.sandbox.dragLabel });
    expect(slider).toHaveAttribute("aria-valuenow", "0");
    slider.focus();
    await user.keyboard("{End}");
    expect(slider).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByTestId("denoise-sandbox")).toHaveAttribute("data-denoised", "true");
  });

  it("counts with the core essay validator and blocks paste", async () => {
    const user = userEvent.setup();
    render(<App />);
    const sheet = screen.getByRole("textbox", { name: "解锁说明（50 字）" });

    await user.type(sheet, "啊啊啊啊");
    expect(await screen.findByTestId("friction-hint")).toHaveTextContent(
      "重复字太多啦，请补充具体的解锁原因。",
    );
    expect(screen.getByTestId("word-count")).toHaveTextContent(
      `${validateEssay("啊啊啊啊", 50).effectiveCount} / 50`,
    );

    await user.clear(sheet);
    await user.type(sheet, "测试测试测试");
    await user.click(sheet);
    await user.paste("这段文字不该被贴进来");
    expect(sheet).toHaveValue("测试测试测试");
    expect(screen.getByText("不能复制粘贴，请亲手输入思考过程")).toBeInTheDocument();
  });

  it("switches currency in ZH, hides CN currency in EN, and removes banned scarcity/Pro+ claims", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByTestId("price-free")).toHaveTextContent("¥0");
    expect(screen.getByTestId("price-annual")).toHaveTextContent("¥59/年");
    expect(screen.getByTestId("price-early")).toHaveTextContent("¥99");
    expect(screen.getByTestId("price-regular")).toHaveTextContent("¥149");
    expect(document.body.textContent).not.toMatch(/200 席|200 SEATS|永久拥有|yours forever|Pro\+|380 ms/i);

    await user.click(screen.getByTestId("billing-quarterly"));
    expect(screen.getByTestId("price-annual")).toHaveTextContent("¥19.9/季");

    await user.click(screen.getByRole("tab", { name: /Global/ }));
    expect(screen.getByTestId("price-free")).toHaveTextContent("$0");
    expect(screen.getByTestId("price-annual")).toHaveTextContent("$9.9/qtr");
    await user.click(screen.getByTestId("billing-annual"));
    expect(screen.getByTestId("price-annual")).toHaveTextContent("$24/yr");
    expect(screen.getByTestId("price-early")).toHaveTextContent("$39");
    expect(screen.getByTestId("price-regular")).toHaveTextContent("$59");
    expect(screen.getByText(/较季卡省 39%/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^EN$/ }));
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(/Cut the algorithm/i);
    expect(window.location.pathname).toBe("/en/");
    expect(screen.queryByRole("tab", { name: /Mainland China/i })).not.toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/WeChat|Alipay|Mianbaoduo/i);

    const sandbox = screen.getByTestId("denoise-sandbox");
    expect(sandbox).toHaveAttribute("data-site", "youtube");
    const enTabs = within(sandbox).getAllByRole("tab");
    expect(enTabs[0]).toHaveTextContent("YouTube");
    expect(enTabs[1]).toHaveTextContent("X");
    expect(
      within(sandbox).getByRole("button", {
        name: "How We Organized Our Digital Notes for Calm Deep Work",
      }),
    ).toBeInTheDocument();
    assertNoHanOutsideLangSwitch();

    await user.click(screen.getByRole("button", { name: /^中$/ }));
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(
      "不封网站，只切掉推荐算法。",
    );
    expect(window.location.pathname).toBe("/");
  });

  it("shows honest disabled paid CTAs in public beta next to formal prices", () => {
    render(
      <PricingSection
        copy={zhCN}
        region="cn"
        onRegion={() => undefined}
        showBeta
      />,
    );
    expect(screen.getByTestId("public-beta-pricing")).toHaveTextContent(
      "全部本地能力免费体验",
    );
    const launchBtns = screen.getAllByRole("button", { name: "正式版开放购买" });
    expect(launchBtns).toHaveLength(2);
    for (const btn of launchBtns) {
      expect(btn).toBeDisabled();
    }
  });

  it("renders live Global Creem checkout links and honest CN coming-soon state in GA mode", async () => {
    vi.stubEnv("VITE_CHECKOUT_GLOBAL_QUARTERLY_URL", "https://www.creem.io/product/prod_qtr");
    vi.stubEnv("VITE_CHECKOUT_GLOBAL_ANNUAL_URL", "https://www.creem.io/product/prod_ann");
    vi.stubEnv("VITE_CHECKOUT_GLOBAL_LIFETIME_URL", "https://www.creem.io/product/prod_life");
    vi.stubEnv("VITE_CHECKOUT_CN_QUARTERLY_URL", "");
    vi.stubEnv("VITE_CHECKOUT_CN_ANNUAL_URL", "");
    vi.stubEnv("VITE_CHECKOUT_CN_LIFETIME_URL", "");

    const user = userEvent.setup();
    const { rerender } = render(
      <PricingSection
        copy={zhCN}
        locale="zh-CN"
        region="cn"
        onRegion={() => undefined}
        showBeta={false}
      />,
    );
    expect(screen.getByTestId("cn-checkout-coming-soon")).toHaveTextContent("中国大陆（支付宝）即将开放");
    const cnBtns = screen.getAllByRole("button", { name: "国内支付即将开放" });
    expect(cnBtns).toHaveLength(2);
    for (const btn of cnBtns) {
      expect(btn).toBeDisabled();
    }

    rerender(
      <PricingSection
        copy={enUS}
        locale="en-US"
        region="global"
        onRegion={() => undefined}
        showBeta={false}
      />,
    );
    expect(screen.queryByTestId("cn-checkout-coming-soon")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Start Pro Annual" })).toHaveAttribute(
      "href",
      "https://www.creem.io/product/prod_ann",
    );
    expect(screen.getByRole("link", { name: "Get V1.x Early-Bird Buyout" })).toHaveAttribute(
      "href",
      "https://www.creem.io/product/prod_life",
    );
    await user.click(screen.getByTestId("billing-quarterly"));
    expect(screen.getByRole("link", { name: "Start Pro Quarterly" })).toHaveAttribute(
      "href",
      "https://www.creem.io/product/prod_qtr",
    );
  });

  it("keeps device unbind local when no API URL is configured", async () => {
    const user = userEvent.setup();
    render(<App />);
    const unbindBtn = screen.queryByRole("button", { name: "换电脑解绑" });
    if (!unbindBtn) {
      expect(release.isPublicBeta()).toBe(true);
      return;
    }
    await user.click(unbindBtn);
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText("同一个激活码，每 30 天最多可以从旧电脑解绑 3 次。")).toBeInTheDocument();
    await user.type(screen.getByRole("textbox", { name: "激活码" }), "PRO-KEY");
    await user.type(screen.getByRole("textbox", { name: "旧设备编号（可在旧电脑设置里看到）" }), "desk-01");
    await user.click(screen.getByRole("button", { name: "解绑这台旧电脑" }));
    expect(screen.getByRole("status")).toHaveTextContent("未发送。本地演示把这次填写留在了本机。");
  });

  it("routes Chrome and Edge desktop users directly to their stores (Chrome prioritized) and shows InstallDrawer with Chrome first", async () => {
    vi.spyOn(release, "opensInstallGuide").mockReturnValue(true);
    setUa(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    );
    const chromeRender = render(<App />);
    expect(document.body.textContent).not.toMatch(/v1\.7\.0|v1\.6\.\d/i);
    expect(screen.getByRole("link", { name: "添加到 Chrome · 推荐" })).toHaveAttribute(
      "href",
      release.CHROME_STORE_DEFAULT_URL,
    );
    expect(screen.getByRole("link", { name: "添加到 Chrome" })).toHaveAttribute(
      "href",
      release.CHROME_STORE_DEFAULT_URL,
    );
    chromeRender.unmount();

    setUa(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0",
    );
    const edgeRender = render(<App />);
    expect(screen.getByRole("link", { name: "添加到 Edge · 免费" })).toHaveAttribute(
      "href",
      release.EDGE_STORE_DEFAULT_URL,
    );
    expect(screen.getByRole("link", { name: "添加到 Edge" })).toHaveAttribute(
      "href",
      release.EDGE_STORE_DEFAULT_URL,
    );
    edgeRender.unmount();

    const user = userEvent.setup();
    setUa("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15");
    const desktopRender = render(<App />);
    await user.click(screen.getByRole("button", { name: "添加到 Chrome · 推荐" }));
    const installDialog = await screen.findByRole("dialog", { name: "安装 Exscind Focus 剔刃" });
    const storeLinks = within(installDialog).getAllByRole("link");
    expect(storeLinks[0]).toHaveTextContent("去 Chrome 官方商店安装");
    expect(storeLinks[0]).toHaveAttribute("href", release.CHROME_STORE_DEFAULT_URL);
    expect(storeLinks[1]).toHaveTextContent("去 Edge 官方商店安装");
    expect(storeLinks[1]).toHaveAttribute("href", release.EDGE_STORE_DEFAULT_URL);
    expect(within(installDialog).queryByText(/审核中/)).not.toBeInTheDocument();
    expect(within(installDialog).queryByText(/\.zip/i)).not.toBeInTheDocument();
    expect(within(installDialog).queryByText(/chrome:\/\/extensions/i)).not.toBeInTheDocument();
    desktopRender.unmount();

    setUa("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148");
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(<App />);
    await user.click(screen.getByRole("button", { name: "把链接发到电脑安装" }));
    const mobileDialog = await screen.findByRole("dialog", { name: "安装 Exscind Focus 剔刃" });
    await user.click(within(mobileDialog).getByRole("button", { name: "复制官网链接" }));
    expect(writeText).toHaveBeenCalledWith("https://exscind.app/");
  });

  it("keeps a store URL as a direct link when opensInstallGuide is false", () => {
    vi.spyOn(release, "opensInstallGuide").mockReturnValue(false);
    vi.spyOn(release, "installUrl").mockReturnValue("https://chromewebstore.google.com/detail/exscind");
    render(<App />);
    const store = "https://chromewebstore.google.com/detail/exscind";
    expect(screen.getByRole("link", { name: "添加到 Chrome · 推荐" })).toHaveAttribute("href", store);
    expect(screen.getByRole("link", { name: (name: string) => name === "免费安装" })).toHaveAttribute("href", store);
  });

  it("renders FAQ, FeedbackDrawer, and FocusRing cooldown flow", async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByRole("region", { name: "装之前你可能想确认的事。" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "5 秒快速反馈" }));
    const dialog = await screen.findByRole("dialog", { name: "5 秒快速反馈（不传隐私）" });
    await user.click(within(dialog).getByRole("button", { name: "提交反馈" }));
    expect(within(dialog).getByRole("status")).toHaveTextContent("请至少输入 2 个字，让我们知道具体情况。");
    await user.click(within(dialog).getByRole("button", { name: "关闭" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    const sheet = screen.getByRole("textbox", { name: "解锁说明（50 字）" });
    const essay = Array.from({ length: 50 }, (_, i) => String.fromCharCode(0x4e00 + i)).join(" ");
    await user.type(sheet, essay);
    const enterCooldownBtn = screen.getByRole("button", { name: "开始 60 秒冷静倒计时" });
    await vi.waitFor(() => expect(enterCooldownBtn).toBeEnabled());
    await user.click(enterCooldownBtn);
    expect(screen.getByRole("button", { name: "先试试 60 秒倒计时" })).toBeDisabled();
  });

  it("renders standalone /privacy and /terms pages in ZH and EN with support@exscind.app", async () => {
    window.history.pushState({}, "", "/privacy");
    const { unmount } = render(<App />);
    expect(await screen.findByRole("heading", { level: 1, name: "数据留在这台设备上。" })).toBeInTheDocument();
    expect(screen.getAllByText("support@exscind.app").length).toBeGreaterThan(0);
    unmount();

    window.history.pushState({}, "", "/en/terms");
    render(<App initialLocale="en-US" initialPathname="/en/terms" initialCopy={enUS} />);
    expect(
      await screen.findByRole("heading", { level: 1, name: "Terms of Service & Refund Policy" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Full refunds are available within 7 days/)).toBeInTheDocument();
    expect(screen.getAllByText("support@exscind.app").length).toBeGreaterThan(0);
    assertNoHanOutsideLangSwitch();
  });

  it("renders zero Chinese characters in EN mode across all 7 sandbox sites and modals", async () => {
    vi.spyOn(release, "opensInstallGuide").mockReturnValue(true);
    const user = userEvent.setup();
    render(<App initialLocale="en-US" initialPathname="/en/" initialCopy={enUS} />);
    expect(document.title).not.toMatch(/[\u4e00-\u9fff]/);
    const sandbox = screen.getByTestId("denoise-sandbox");
    expect(sandbox).toHaveAttribute("data-site", "youtube");

    for (const tabName of ["YouTube", "X", "Reddit", "Bilibili", "Zhihu", "Xiaohongshu", "Douyin"]) {
      await user.click(screen.getByRole("tab", { name: new RegExp(`^${tabName}$`) }));
      if (tabName === "Reddit") {
        expect(
          await within(sandbox).findByRole("button", {
            name: /r\/rust · Pinning & Async Executors/,
          }),
        ).toBeInTheDocument();
      }
      if (tabName === "Bilibili") {
        expect(
          await within(sandbox).findByRole("button", {
            name: "Async Rust Runtime Walkthrough: Wakers to Schedulers",
          }),
        ).toBeInTheDocument();
      }
    }
    assertNoHanOutsideLangSwitch();

    await user.click(screen.getByRole("tab", { name: /^Douyin$/ }));

    await user.click(screen.getByRole("button", { name: /^Following\s+Locked$/ }));
    expect(await screen.findByText(/Swipe switching disabled on Following\/Friends/)).toBeInTheDocument();
    assertNoHanOutsideLangSwitch();

    const searchInput = within(sandbox).getByRole("textbox", {
      name: "Search videos, lives, or creators",
    });
    await user.type(searchInput, "TypeScript{Enter}");
    expect(await within(sandbox).findByRole("status")).toHaveTextContent(
      'Clean results for "TypeScript" — no feed detours',
    );

    await user.click(screen.getByRole("button", { name: "Add to Chrome · Free" }));
    await screen.findByRole("dialog");
    assertNoHanOutsideLangSwitch();
    await user.keyboard("{Escape}");

    await user.click(screen.getByRole("button", { name: "5s feedback" }));
    await screen.findByRole("dialog");
    assertNoHanOutsideLangSwitch();
  });

  it("renders English SEO platform landing pages (/en/youtube, /en/x, /en/reddit, /en/instagram, /en/linkedin, /en/tiktok) with zero Han", async () => {
    for (const [pathname, site, headingPattern, usesSandbox] of [
      ["/en/youtube/", "youtube", /Use YouTube for learning/i, true],
      ["/en/x/", "x", /Keep X Search & Following/i, true],
      ["/en/reddit/", "reddit", /Search Reddit answers/i, true],
      ["/en/instagram/", "instagram", /Keep Instagram DMs/i, false],
      ["/en/linkedin/", "linkedin", /Keep LinkedIn Jobs/i, false],
      ["/en/tiktok/", "tiktok", /Stop TikTok autoplay/i, false],
    ] as const) {
      window.history.pushState({}, "", pathname);
      const { unmount } = render(
        <App initialLocale="en-US" initialPathname={pathname} initialCopy={enUS} />,
      );
      expect(
        await screen.findByRole("heading", { level: 1 }),
      ).toHaveTextContent(headingPattern);
      if (usesSandbox) {
        expect(screen.getByTestId("denoise-sandbox")).toHaveAttribute("data-site", site);
      } else {
        expect(screen.getByTestId("platform-split-preview")).toHaveAttribute("data-site", site);
      }
      expect(screen.getByRole("table")).toBeInTheDocument();
      assertNoHanOutsideLangSwitch();
      unmount();
    }
  });

  it("renders Chinese SEO platform pages, comparison pages, and own-domain docs/changelog", async () => {
    for (const [pathname, site, headingPattern] of [
      ["/bilibili/", "bilibili", /留住 B 站搜索与收藏/],
      ["/zhihu/", "zhihu", /只看知乎搜索与高质量回答/],
      ["/xiaohongshu/", "xiaohongshu", /只用小红书搜攻略和翻收藏/],
      ["/douyin/", "douyin", /留住抖音搜索、关注与评论区/],
      ["/youtube/", "youtube", /把 YouTube 留给教程与公开课/],
    ] as const) {
      window.history.pushState({}, "", pathname);
      const { unmount } = render(<App initialPathname={pathname} />);
      expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(headingPattern);
      expect(screen.getByTestId("denoise-sandbox")).toHaveAttribute("data-site", site);
      expect(screen.getByRole("table")).toBeInTheDocument();
      unmount();
    }

    for (const [pathname, isEn, headingPattern] of [
      ["/compare/", false, /去推荐算法插件/],
      ["/en/compare/unhook/", true, /Exscind Focus vs\. Unhook/i],
      ["/docs/", false, /使用手册与本地意图过滤指南/],
      ["/en/docs/", true, /Exscind Focus Guide/i],
      ["/changelog/", false, /版本更新记录/],
      ["/en/changelog/", true, /Release Changelog/i],
    ] as const) {
      window.history.pushState({}, "", pathname);
      const { unmount } = render(
        <App
          initialLocale={isEn ? "en-US" : "zh-CN"}
          initialPathname={pathname}
          initialCopy={isEn ? enUS : zhCN}
        />,
      );
      expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(headingPattern);
      if (isEn) assertNoHanOutsideLangSwitch();
      unmount();
    }
  });

  it("opens ZpayCheckoutDrawer for CN GA plans and submits signed POST form", async () => {
    const user = userEvent.setup();
    vi.spyOn(release, "isPublicBeta").mockReturnValue(false);
    vi.spyOn(release, "apiBase").mockReturnValue("https://api.exscind.app");
    const submitSpy = vi.spyOn(HTMLFormElement.prototype, "submit").mockImplementation(() => undefined);
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          ok: true,
          orderId: "20261129120000123456789012",
          planCode: "pro_annual",
          channel: "alipay",
          amountFen: 5900,
          money: "59.00",
          expiresAtMs: Date.now() + 1800_000,
          submitForm: {
            action: "https://zpayz.cn/submit.php",
            method: "POST",
            fields: {
              pid: "2026112913411623",
              type: "alipay",
              out_trade_no: "20261129120000123456789012",
              money: "59.00",
              sign: "abc",
            },
          },
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      ),
    );

    render(<App />);
    expect(screen.queryByTestId("cn-checkout-coming-soon")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "订阅 Pro 年付" }));
    const dialog = await screen.findByRole("dialog", { name: "确认订单并付款" });
    expect(within(dialog).getByText("支付宝（扫码 / App 直付）")).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: "前往支付宝付款 · ¥59" }));
    await vi.waitFor(() => expect(submitSpy).toHaveBeenCalledTimes(1));
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.exscind.app/v1/checkout/zpay",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("opens RedeemDrawer at /redeem, hides CN ZPAY in EN, and verifies both channels", async () => {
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

    window.history.pushState({}, "", "/redeem");
    const zhView = render(<App />);
    const zhDialog = await screen.findByRole("dialog", { name: "凭订单号找回激活码" });
    await user.type(
      within(zhDialog).getByLabelText("支付宝 / ZPAY 订单号"),
      "20261129120000123456789012",
    );
    await user.click(within(zhDialog).getByRole("button", { name: "验证订单并领激活码" }));
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.exscind.app/v1/redeem/zpay",
      expect.objectContaining({ method: "POST" }),
    );
    expect(await within(zhDialog).findByTestId("redeemed-license-key")).toHaveTextContent(
      "EXSCIND-CN-ABCD-EFGH-JKLM",
    );
    zhView.unmount();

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
    window.history.pushState({}, "", "/redeem?lang=en");
    render(<App initialLocale="en-US" initialCopy={enUS} />);
    const enDialog = await screen.findByRole("dialog", { name: "Find Your Activation Code" });
    expect(within(enDialog).queryByText(/ZPAY|Alipay/i)).not.toBeInTheDocument();
    assertNoHanOutsideLangSwitch();

    await user.type(within(enDialog).getByLabelText("Creem Checkout ID"), "chk_test_12345");
    await user.click(within(enDialog).getByRole("button", { name: "Find My Activation Code" }));
    expect(fetchMock).toHaveBeenLastCalledWith(
      "https://api.exscind.app/v1/redeem/creem",
      expect.objectContaining({ method: "POST" }),
    );
    expect(await within(enDialog).findByTestId("redeemed-license-key")).toHaveTextContent(
      "CREEM-GL-ABCD-EFGH",
    );
  });

  it("renders bilingual /uninstall and /en/uninstall surveys and submits kind=uninstall", async () => {
    const user = userEvent.setup();
    vi.spyOn(unbind, "apiBase").mockReturnValue("https://api.exscind.app");
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async () =>
      new Response(JSON.stringify({ ok: true, id: "fb_1122334455667788" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );

    window.history.pushState({}, "", "/uninstall/?v=1.8.4");
    const zhView = render(<App initialPathname="/uninstall/" />);
    expect(
      await screen.findByRole("heading", { level: 1, name: "临走前点一下：哪一件事让你决定卸载？" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: /推荐没藏干净/ }));
    await user.click(screen.getByRole("button", { name: "YouTube" }));
    await user.click(screen.getByRole("button", { name: "提交这 1 题反馈" }));
    await vi.waitFor(() =>
      expect(screen.getByRole("heading", { level: 2, name: "收到，谢谢你留下的反馈" })).toBeInTheDocument(),
    );
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.exscind.app/v1/feedback/report",
      expect.objectContaining({
        method: "POST",
        body: expect.stringContaining('"kind":"uninstall"'),
      }),
    );
    expect(fetchMock.mock.calls[0]?.[1]?.body).toContain('"route":"uninstall.not_clean"');
    expect(fetchMock.mock.calls[0]?.[1]?.body).toContain('"site":"youtube"');
    zhView.unmount();

    window.history.pushState({}, "", "/en/uninstall/?v=1.8.4");
    render(<App initialLocale="en-US" initialPathname="/en/uninstall/" initialCopy={enUS} />);
    expect(
      await screen.findByRole("heading", { level: 1, name: "Before you go: what made you uninstall?" }),
    ).toBeInTheDocument();
    assertNoHanOutsideLangSwitch();
    await user.click(screen.getByRole("radio", { name: /Free 1-site limit/ }));
    await user.click(screen.getByRole("button", { name: "Send 1-click feedback" }));
    await vi.waitFor(() =>
      expect(screen.getByRole("heading", { level: 2, name: "Thank you — feedback received" })).toBeInTheDocument(),
    );
    expect(fetchMock.mock.calls[1]?.[1]?.body).toContain('"route":"uninstall.free_limit"');
    assertNoHanOutsideLangSwitch();
  });

  it("renders Exscind Suite header switcher and links to Exscind: LineSheet & Catalog in ZH and EN", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    const zhSuiteTrigger = screen.getByRole("button", { name: "切换 Exscind 产品系列" });
    await user.click(zhSuiteTrigger);
    const zhMenu = screen.getByRole("menu", { name: "Exscind 产品系列" });
    expect(within(zhMenu).getByRole("menuitem", { name: /Exscind Focus/ })).toHaveAttribute("href", "/");
    expect(within(zhMenu).getByRole("menuitem", { name: /Exscind: LineSheet & Catalog/ })).toHaveAttribute(
      "href",
      "https://exscind.tech/",
    );
    const footer = screen.getByRole("contentinfo");
    expect(
      within(footer).getByRole("link", { name: /LineSheet & Catalog \(exscind\.tech\)/ }),
    ).toHaveAttribute("href", "https://exscind.tech/");
    unmount();

    render(<App initialLocale="en-US" initialPathname="/en/" initialCopy={enUS} />);
    const enSuiteTrigger = screen.getByRole("button", { name: "Switch Exscind product" });
    await user.click(enSuiteTrigger);
    const enMenu = screen.getByRole("menu", { name: "Exscind products" });
    expect(within(enMenu).getByRole("menuitem", { name: /Exscind Focus/ })).toHaveAttribute("href", "/en/");
    expect(within(enMenu).getByRole("menuitem", { name: /Exscind: LineSheet & Catalog/ })).toHaveAttribute(
      "href",
      "https://exscind.tech/",
    );
    expect(
      within(screen.getByRole("contentinfo")).getByRole("link", {
        name: /LineSheet & Catalog \(exscind\.tech\)/,
      }),
    ).toHaveAttribute("href", "https://exscind.tech/");
    assertNoHanOutsideLangSwitch();
  });

  it("resets copy timer cleanly on unmount", () => {
    vi.useFakeTimers();
    vi.spyOn(release, "opensInstallGuide").mockReturnValue(true);
    const { unmount } = render(<App />);
    act(() => {
      expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    });
    unmount();
  });
});
