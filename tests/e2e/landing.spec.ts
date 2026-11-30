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
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test.afterEach(async ({ page }) => {
    expect(pageErrors.get(page) ?? []).toEqual([]);
  });

  test("shows Exscind Focus / 剔刃 and the interactive de-noise sandbox", async ({ page }) => {
    await expect(page).toHaveTitle("Exscind Focus 剔刃 — 不封网站，只切掉推荐算法");
    await expect(page.getByText("剔刃", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("EXSCIND").first()).toBeVisible();
    await expect(page.getByText(/新装免费送 7 天 Pro 试用/)).toBeVisible();

    const sandbox = page.getByTestId("denoise-sandbox");
    await expect(sandbox).toHaveAttribute("data-denoised", "false");
    const tabs = ["B站", "YouTube", "X"] as const;
    for (const name of tabs) {
      await page.getByRole("tab", { name, exact: true }).click();
      await expect(page.getByRole("tab", { name, exact: true })).toHaveAttribute("aria-selected", "true");
      await expect(sandbox.locator("input")).toBeVisible();
    }
    await page.getByRole("switch", { name: "开启 Exscind Focus 净化" }).click();
    await expect(sandbox).toHaveAttribute("data-denoised", "true");
    await expect(page.getByTestId("noise-layer")).toHaveAttribute("data-state", "dissolved");
    await expect(page.getByText(/已藏起 11 处推荐与热榜 · 一打开就干净/)).toBeVisible();
    await expect(sandbox.locator("input")).toBeVisible();
    await expect(page.getByRole("button", { name: "书签 →" })).toBeVisible();
  });

  test("uses the core 50-word validator and blocks paste", async ({ page }) => {
    const sheet = page.getByRole("textbox", { name: "解锁说明（50 字）" });
    await sheet.fill("啊啊啊啊");
    await expect(page.getByTestId("word-count")).toHaveText("2 / 50");
    await expect(page.getByTestId("friction-hint")).toHaveText("重复字太多啦，请补充具体的解锁原因。");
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
    await expect(page.getByText("不能复制粘贴，请亲手输入思考过程")).toBeVisible();
    await expect(page.getByRole("button", { name: "开始 60 秒冷静倒计时" })).toBeDisabled();
  });

  test("switches currency, language, FAQ, feedback drawer, and legal pages", async ({ page }) => {
    await expect(page.getByTestId("price-free")).toHaveText("¥0");
    await expect(page.getByTestId("price-annual")).toHaveText("¥59/年");
    await expect(page.getByTestId("price-early")).toHaveText("¥99");
    await expect(page.getByTestId("price-regular")).toHaveText("¥149");
    await page.getByTestId("billing-quarterly").click();
    await expect(page.getByTestId("price-annual")).toHaveText("¥19.9/季");

    await page.getByRole("tab", { name: /Global/ }).click();
    await expect(page.getByTestId("price-free")).toHaveText("$0");
    await expect(page.getByTestId("price-annual")).toHaveText("$9.9/qtr");
    await page.getByTestId("billing-annual").click();
    await expect(page.getByTestId("price-annual")).toHaveText("$24/yr");
    await expect(page.getByTestId("price-early")).toHaveText("$39");
    await expect(page.getByTestId("price-regular")).toHaveText("$59");
    await page.getByRole("tab", { name: /中国大陆/ }).click();
    await expect(page.getByTestId("price-early")).toHaveText("¥99");

    await expect(page.getByTestId("tier-annual")).toContainText("Pro 年付");
    await expect(page.getByTestId("tier-pro")).toContainText("Pro V1.x 买断");
    await expect(page.getByTestId("public-beta-pricing")).toHaveCount(0);
    await expect(page.getByTestId("cn-checkout-coming-soon")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "订阅 Pro 年付" })).toBeEnabled();
    await expect(page.getByRole("button", { name: "选择 V1.x 早鸟买断" })).toBeEnabled();
    await page.getByRole("tab", { name: /Global/ }).click();
    await expect(page.getByRole("link", { name: "订阅 Pro 年付" })).toHaveAttribute(
      "href",
      /^https:\/\/www\.creem\.io\/product\//,
    );
    await expect(page.getByRole("button", { name: "换电脑解绑" })).toBeVisible();

    await expect(page.getByRole("region", { name: "装之前你可能想确认的事。" })).toBeVisible();
    await page.getByRole("button", { name: "5 秒快速反馈" }).click();
    const feedbackDialog = page.getByRole("dialog", { name: "5 秒快速反馈（不传隐私）" });
    await expect(feedbackDialog).toBeVisible();
    await feedbackDialog.getByRole("button", { name: "关闭" }).click();
    await expect(feedbackDialog).toHaveCount(0);

    await page.getByRole("button", { name: "EN", exact: true }).click();
    await expect(page).toHaveURL(/\/en\/?$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Cut the algorithm/i);
    await expect(page.getByRole("link", { name: "Privacy", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "中", exact: true }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("不封网站，只切掉推荐算法。");

    await page.getByRole("link", { name: "隐私说明", exact: true }).click();
    await expect(page).toHaveURL(/\/privacy/);
    await expect(page.getByRole("heading", { name: "数据留在这台设备上。" })).toBeVisible();
    await expect(page.getByText("support@exscind.app").first()).toBeVisible();
  });

  test("switches all seven sandbox platforms cleanly", async ({ page }) => {
    const sandbox = page.getByTestId("denoise-sandbox");
    const platforms = [
      { tab: "B站", site: "bilibili", search: "搜索视频、番剧或 UP 主" },
      { tab: "YouTube", site: "youtube", search: "搜索视频或频道" },
      { tab: "知乎", site: "zhihu", search: "搜索问题、专栏或话题" },
      { tab: "X", site: "x", search: "搜索帖子" },
      { tab: "小红书", site: "xiaohongshu", search: "搜索笔记、教程或作者" },
      { tab: "抖音", site: "douyin", search: "搜索视频、直播或作者" },
      { tab: "Reddit", site: "reddit", search: "搜索社区、帖子或讨论" },
    ] as const;
    for (const item of platforms) {
      await page.getByRole("tab", { name: item.tab, exact: true }).click();
      await expect(page.getByRole("tab", { name: item.tab, exact: true })).toHaveAttribute("aria-selected", "true");
      await expect(sandbox).toHaveAttribute("data-site", item.site);
      await expect(page.getByRole("textbox", { name: item.search })).toBeVisible();
    }
    await page.getByRole("switch", { name: "开启 Exscind Focus 净化" }).click();
    await expect(sandbox).toHaveAttribute("data-denoised", "true");
    await expect(page.getByTestId("noise-layer")).toHaveAttribute("data-state", "dissolved");

    await page.getByRole("button", { name: "EN", exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("translate", "no");
    const tabOverflow = await sandbox.evaluate(() => {
      const tablist = document.querySelector('[data-testid="denoise-sandbox"] [role="tablist"]');
      return tablist ? tablist.scrollWidth > tablist.clientWidth + 1 : true;
    });
    expect(tabOverflow).toBe(false);

    await page.getByRole("tab", { name: "Xiaohongshu", exact: true }).click();
    await expect(sandbox).toHaveAttribute("data-site", "xiaohongshu");
    await expect(page.getByRole("textbox", { name: "Search notes, guides, or creators" })).toBeVisible();
    await page.getByRole("button", { name: /^Saved Notes\s+82$/ }).click();
    await expect(sandbox.getByText("Chronological only · Zero recommendations")).toBeVisible();
  });

  test("opens /privacy and /terms directly", async ({ page }) => {
    await page.goto("/privacy/");
    await expect(page).toHaveURL(/\/privacy\/?$/);
    await expect(page.getByRole("heading", { name: "数据留在这台设备上。" })).toBeVisible();

    await page.goto("/terms/");
    await expect(page).toHaveURL(/\/terms\/?$/);
    await expect(page.getByRole("heading", { name: "服务条款与退款说明" })).toBeVisible();
  });

  test("opens bilingual SEO platform, compare, and docs pages cleanly", async ({ page }) => {
    await page.goto("/bilibili/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("留住 B 站搜索与收藏");
    await expect(page.getByTestId("denoise-sandbox")).toHaveAttribute("data-site", "bilibili");

    await page.goto("/en/instagram/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Keep Instagram DMs/i);
    await expect(page.getByTestId("platform-split-preview")).toHaveAttribute("data-site", "instagram");

    await page.goto("/en/compare/unhook/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Exscind Focus vs\. Unhook/i);

    await page.goto("/en/docs/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Exscind Focus Guide/i);
  });
});
