import { expect, test, type Page } from "@playwright/test";

const pageErrors = new WeakMap<Page, string[]>();

test.describe("official landing page", () => {
  test.beforeEach(async ({ page }) => {
    const errors: string[] = [];
    pageErrors.set(page, errors);
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.route("https://fonts.googleapis.com/**", (route) =>
      route.fulfill({ status: 200, contentType: "text/css", body: "/* fixture */" }),
    );
    await page.route("https://fonts.gstatic.com/**", (route) => route.fulfill({ status: 200, body: "" }));
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test.afterEach(async ({ page }) => {
    expect(pageErrors.get(page) ?? []).toEqual([]);
  });

  test("shows Exscind / 剔刃 and the interactive de-noise sandbox", async ({ page }) => {
    await expect(page).toHaveTitle("Exscind 剔刃 — 外科手术式信息流净化与注意力防御");
    await expect(page.getByText("剔刃", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("EXSCIND").first()).toBeVisible();
    await expect(page.getByText(/六站零闪烁净化/)).toBeVisible();

    const sandbox = page.getByTestId("denoise-sandbox");
    await expect(sandbox).toHaveAttribute("data-denoised", "false");
    const tabs = ["B站", "YouTube", "X"] as const;
    for (const name of tabs) {
      await page.getByRole("tab", { name, exact: true }).click();
      await expect(page.getByRole("tab", { name, exact: true })).toHaveAttribute("aria-selected", "true");
      await expect(sandbox.locator("input:not([type='range'])")).toBeVisible();
    }
    await page.getByRole("switch", { name: /开启剔刃/ }).click();
    await expect(sandbox).toHaveAttribute("data-denoised", "true");
    await expect(page.getByTestId("noise-layer")).toHaveAttribute("data-state", "dissolved");
    await expect(page.getByText("已剔除 14 处算法诱饵 · 首帧 0ms 零闪烁 · 0 字节数据上传")).toBeVisible();
    await expect(sandbox.locator("input:not([type='range'])")).toBeVisible();
    await expect(page.getByRole("button", { name: "书签 →" })).toBeVisible();
  });

  test("uses the core 50-word validator and blocks paste", async ({ page }) => {
    const sheet = page.getByRole("textbox", { name: "50 字反思" });
    await sheet.fill("啊啊啊啊");
    await expect(page.getByTestId("word-count")).toHaveText("2 / 50");
    await expect(page.getByTestId("friction-hint")).toHaveText("检测到较多重复内容，请补充具体的解锁原因。");
    await sheet.fill("测试测试测试");
    await expect(page.getByTestId("word-count")).toHaveText("2 / 50");
    await page.evaluate(() => {
      const field = document.querySelector("textarea");
      if (!field) throw new Error("missing essay field");
      const data = new DataTransfer();
      data.setData("text/plain", "这段文字不该被贴进来");
      field.dispatchEvent(new ClipboardEvent("paste", { bubbles: true, cancelable: true, clipboardData: data }));
    });
    await expect(sheet).toHaveValue("测试测试测试");
    await expect(page.getByText("已禁用复制粘贴，请亲手输入思考过程")).toBeVisible();
    await expect(page.getByRole("button", { name: "进入 60 秒冷静期" })).toBeDisabled();
  });

  test("switches currency, language, guide, feedback drawer, and the privacy page", async ({ page }) => {
    await expect(page.getByTestId("price-free")).toHaveText("¥0");
    await expect(page.getByTestId("price-annual")).toHaveText("¥59/年");
    await expect(page.getByTestId("price-early")).toHaveText("¥99");
    await expect(page.getByTestId("price-regular")).toHaveText("¥149");
    await page.getByTestId("billing-quarterly").click();
    await expect(page.getByTestId("price-annual")).toHaveText("¥19.9/季");

    await page.getByRole("tab", { name: /Global/ }).click();
    await expect(page.getByTestId("price-free")).toHaveText("$0");
    await expect(page.getByTestId("price-annual")).toHaveText("$6.9/qtr");
    await page.getByTestId("billing-annual").click();
    await expect(page.getByTestId("price-annual")).toHaveText("$19/yr");
    await expect(page.getByTestId("price-early")).toHaveText("$29");
    await expect(page.getByTestId("price-regular")).toHaveText("$49");
    await page.getByRole("tab", { name: /中国大陆/ }).click();
    await expect(page.getByTestId("price-early")).toHaveText("¥99");

    await expect(page.getByTestId("tier-annual")).toContainText("Pro 年付");
    await expect(page.getByTestId("tier-pro")).toContainText("Pro 买断");
    await expect(page.getByTestId("public-beta-pricing")).toContainText("暂未开启在线支付");
    await expect(page.getByRole("button", { name: "自助解绑旧设备" })).toHaveCount(0);

    await expect(page.getByRole("region", { name: "使用指南" })).toContainText("抖音保留关注/朋友/我的");
    await page.getByRole("button", { name: "5 秒反馈漏网 / 误杀" }).click();
    const feedbackDialog = page.getByRole("dialog", { name: "5 秒脱敏体验反馈" });
    await expect(feedbackDialog).toBeVisible();
    await feedbackDialog.getByRole("button", { name: "关闭" }).click();
    await expect(feedbackDialog).toHaveCount(0);

    await page.getByRole("button", { name: "EN", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/retrieval tool/i);
    await expect(page.getByRole("link", { name: "Zero-upload privacy" })).toBeVisible();
    await page.getByRole("button", { name: "中", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("把互联网从多巴胺老虎机");

    await page.getByRole("link", { name: "隐私白皮书" }).click();
    await expect(page).toHaveURL(/#privacy/);
    await expect(page.getByRole("heading", { name: "数据留在这台设备上。" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "100% 本地优先零上传" })).toBeVisible();
  });

  test("switches all six sandbox platforms and renders the feature bento", async ({ page }) => {
    const sandbox = page.getByTestId("denoise-sandbox");
    const platforms = [
      { tab: "B站", site: "bilibili", search: "搜索视频、番剧或 UP 主" },
      { tab: "YouTube", site: "youtube", search: "搜索视频或频道" },
      { tab: "知乎", site: "zhihu", search: "搜索问题、专栏或话题" },
      { tab: "X", site: "x", search: "搜索帖子" },
      { tab: "小红书", site: "xiaohongshu", search: "搜索笔记、教程或作者" },
      { tab: "抖音", site: "douyin", search: "搜索视频、直播或作者" },
    ] as const;
    for (const item of platforms) {
      await page.getByRole("tab", { name: item.tab, exact: true }).click();
      await expect(page.getByRole("tab", { name: item.tab, exact: true })).toHaveAttribute("aria-selected", "true");
      await expect(sandbox).toHaveAttribute("data-site", item.site);
      await expect(page.getByRole("textbox", { name: item.search })).toBeVisible();
    }
    await page.getByRole("switch", { name: /开启剔刃/ }).click();
    await expect(sandbox).toHaveAttribute("data-denoised", "true");
    await expect(page.getByTestId("noise-layer")).toHaveAttribute("data-state", "dissolved");
    await expect(sandbox.locator("input:not([type='range'])")).toBeVisible();

    const bento = page.getByRole("region", { name: "ARCHITECTURE" });
    await expect(bento.getByRole("heading", { name: "不只是隐藏首页，而是全站级的注意力边界。" })).toBeVisible();
    for (const label of ["B站", "YouTube", "知乎", "X", "小红书", "抖音"]) {
      await expect(bento.getByText(label, { exact: true })).toBeVisible();
    }
    for (const scene of ["首页流", "专题/频道", "侧边栏", "搜索净化", "导航诱饵"]) {
      await expect(bento.getByText(scene, { exact: true })).toBeVisible();
    }
    await expect(bento.getByText("0 ms", { exact: true })).toBeVisible();
    await expect(bento.getByText("60 s", { exact: true })).toBeVisible();
    await expect(bento.getByText("零行为遥测")).toBeVisible();

    await page.getByRole("button", { name: "EN", exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("translate", "no");
    const tabOverflow = await sandbox.evaluate(() => {
      const tablist = document.querySelector('[data-testid="denoise-sandbox"] [role="tablist"]');
      return tablist ? tablist.scrollWidth > tablist.clientWidth + 1 : true;
    });
    expect(tabOverflow).toBe(false);

    const english = page.getByRole("region", { name: "ARCHITECTURE" });
    await expect(english.getByRole("heading", { name: "Beyond the homepage: full-route attention boundaries." })).toBeVisible();
    for (const label of ["Bilibili", "YouTube", "Zhihu", "X", "Xiaohongshu", "Douyin"]) {
      await expect(english.getByText(label, { exact: true })).toBeVisible();
    }
    await page.getByRole("tab", { name: "Zhihu", exact: true }).click();
    await expect(sandbox).toHaveAttribute("data-site", "zhihu");
    await page.getByRole("tab", { name: "Xiaohongshu", exact: true }).click();
    await expect(sandbox).toHaveAttribute("data-site", "xiaohongshu");
    await expect(page.getByRole("textbox", { name: "Search notes, guides, or creators" })).toBeVisible();
    await page.getByRole("button", { name: /^Saved Notes\s+82$/ }).click();
    await expect(sandbox.getByText("Chronological only · Zero algorithm")).toBeVisible();
    await expect(sandbox.getByText(/Nordic minimal desk lighting/)).toHaveCount(2);
  });

  test("opens /privacy directly", async ({ page }) => {
    await page.goto("/privacy/");
    await expect(page).toHaveURL(/\/privacy\/?$/);
    await expect(page.getByRole("heading", { name: "数据留在这台设备上。" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "100% 本地优先零上传" })).toBeVisible();
  });
});
