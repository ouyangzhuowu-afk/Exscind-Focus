import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { repeatedEssay, uniqueEssay } from "./support/essay";
import { extensionUrl, launchExtension, waitForExtension } from "./support/launch";
import { productionApiBase } from "./support/release-env";

const EXTENSION_DIR = path.resolve("apps/extension/dist");

test.describe("focus lock, essay gate, and tamper redirect", () => {
  let context: BrowserContext;
  let extensionId: string;

  test.beforeAll(async () => {
    context = await launchExtension();
    await context.route(`${productionApiBase()}/**`, (route) => route.fulfill({ status: 204, body: "" }));
    await context.route("https://api.exscind.app/**", (route) => route.fulfill({ status: 204, body: "" }));
    extensionId = (await waitForExtension(context)).id;
  });

  test.afterAll(async () => {
    await context.close();
  });

  test("requires a real 50-word reflection, pauses the 60s ring, and rejects weak input", async () => {
    const popup = await context.newPage();
    await popup.goto(extensionUrl(extensionId, "popup.html"), { waitUntil: "domcontentloaded" });
    await expect(popup.getByRole("button", { name: "开启专注锁" })).toBeVisible();
    await promoteToPro(popup);
    await popup.reload({ waitUntil: "domcontentloaded" });
    await promoteToPro(popup);
    await popup.getByRole("button", { name: "开启专注锁" }).click();
    await expect(popup.getByRole("button", { name: "临时解锁" })).toBeVisible();
    await popup.close();

    await expectTamperRedirect(context);

    const guard = await context.newPage();
    await guard.goto(extensionUrl(extensionId, "guard.html"), { waitUntil: "domcontentloaded" });
    const essay = guard.getByRole("textbox", { name: "解锁原因" });
    await expect(essay).toBeVisible();
    await expect(guard.getByText(/请用 50 字向(?:明早的)?自己说明原因/)).toBeVisible();

    await essay.fill("已经写了一点");
    await guard.evaluate(() => {
      const field = document.querySelector("textarea");
      if (!field) throw new Error("missing essay field");
      const data = new DataTransfer();
      data.setData("text/plain", "这段文字不该被贴进来");
      field.dispatchEvent(new ClipboardEvent("paste", { bubbles: true, cancelable: true, clipboardData: data }));
    });
    await expect(essay).toHaveValue("已经写了一点");
    await expect(guard.getByText("已禁用复制粘贴，请亲手输入思考过程")).toBeVisible();

    await essay.fill("啊啊啊啊");
    await expect(guard.getByText("2 / 50")).toBeVisible();
    await expect(guard.getByRole("button", { name: "进入 60 秒冷静期" })).toBeDisabled();

    await essay.fill(repeatedEssay(25));
    await expect(guard.getByText("50 / 50")).toBeVisible();
    await expect(guard.getByText("检测到较多重复内容，请补充具体的解锁原因。")).toBeVisible();
    await expect(guard.getByRole("button", { name: "进入 60 秒冷静期" })).toBeDisabled();

    await essay.fill(uniqueEssay(50));
    await expect(guard.getByText("50 / 50")).toBeVisible();
    const enter = guard.getByRole("button", { name: "进入 60 秒冷静期" });
    await expect(enter).toBeEnabled();
    await installGuardClock(guard);
    await enter.click();
    await expect(guard.locator(".ring-time")).toBeVisible();
    const started = await ringSeconds(guard);
    expect(started).toBeGreaterThanOrEqual(59);

    await advance(guard, 20_000);
    await expect.poll(() => ringSeconds(guard)).toBeLessThanOrEqual(43);
    const afterFocus = await ringSeconds(guard);
    expect(afterFocus).toBeGreaterThanOrEqual(37);

    await guard.evaluate(() => {
      (window as unknown as { __aegisSetHidden: (value: boolean) => void }).__aegisSetHidden(true);
    });
    await expect(guard.getByText("窗口失焦，计时已暂停")).toBeVisible();
    await advance(guard, 30_000);
    await guard.waitForTimeout(200);
    const paused = await ringSeconds(guard);
    expect(Math.abs(paused - afterFocus)).toBeLessThanOrEqual(1);

    await guard.evaluate(() => {
      (window as unknown as { __aegisSetHidden: (value: boolean) => void }).__aegisSetHidden(false);
    });
    await expect(guard.getByText("窗口失焦，计时已暂停")).toBeHidden();
    await advance(guard, 5_000);
    await expect.poll(() => ringSeconds(guard)).toBeLessThanOrEqual(paused - 4);
    await guard.close();
  });

  test("opens the 150-word tamper gate and reaches the cooldown step", async () => {
    const guard = await context.newPage();
    await guard.goto(extensionUrl(extensionId, "guard.html?reason=extensions_tamper"), { waitUntil: "domcontentloaded" });
    await expect(guard.getByText("高危管理路径保护 · 扩展管理页")).toBeVisible();
    await expect(guard.getByText(/请用 150 字向(?:明早的)?自己说明原因/)).toBeVisible();
    const essay = guard.getByRole("textbox", { name: "解锁原因" });
    await essay.fill("测试测试测试");
    await expect(guard.getByText("2 / 150")).toBeVisible();
    await expect(guard.getByRole("button", { name: "进入 60 秒冷静期" })).toBeDisabled();
    await essay.fill(uniqueEssay(150));
    await expect(guard.getByText("150 / 150")).toBeVisible();
    await guard.getByRole("button", { name: "进入 60 秒冷静期" }).click();
    await expect(guard.locator(".ring-time")).toBeVisible();
    await expect(guard.locator(".ring-time")).toHaveText(/00:5\d|01:00/);
    await guard.close();
  });
});

function pickDaytimeTimeZone(): string {
  for (const timeZone of ["UTC", "Asia/Tokyo", "America/New_York", "Pacific/Auckland"]) {
    const hour = Number(
      new Intl.DateTimeFormat("en-US", {
        timeZone,
        hour: "2-digit",
        hourCycle: "h23",
      }).format(new Date()),
    );
    if (hour >= 9 && hour <= 19) return timeZone;
  }
  return "UTC";
}

async function promoteToPro(page: Page): Promise<void> {
  const daytimeZone = pickDaytimeTimeZone();
  await expect.poll(async () => page.evaluate(async (tz) => {
    const key = "aegis.persisted";
    const bag = await chrome.storage.local.get(key);
    const state = bag[key] as {
      license: { tier: string };
      focus: { tier: string; timeZone: string };
    };
    state.license.tier = "pro";
    state.focus.tier = "pro";
    state.focus.timeZone = tz;
    await chrome.storage.local.set({ [key]: state });
    await chrome.runtime.sendMessage({ type: "get-snapshot" });
    await new Promise((resolve) => setTimeout(resolve, 200));
    const again = await chrome.storage.local.get(key);
    const saved = again[key] as { focus?: { tier?: string } };
    return saved.focus?.tier ?? "";
  }, daytimeZone)).toBe("pro");
}

async function installGuardClock(page: Page): Promise<void> {
  await page.evaluate(() => {
    let extra = 0;
    const base = performance.now.bind(performance);
    performance.now = () => base() + extra;
    const realFrame = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (callback) => realFrame(() => callback(performance.now()));
    let hidden = false;
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      get: () => (hidden ? "hidden" : "visible"),
    });
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => hidden,
    });
    const focused = document.hasFocus.bind(document);
    document.hasFocus = () => !hidden && focused();
    (window as unknown as { __aegisAdvance: (ms: number) => void }).__aegisAdvance = (ms) => {
      extra += ms;
    };
    (window as unknown as { __aegisSetHidden: (value: boolean) => void }).__aegisSetHidden = (value) => {
      hidden = value;
      document.dispatchEvent(new Event("visibilitychange"));
      window.dispatchEvent(new Event(value ? "blur" : "focus"));
    };
  });
}

async function advance(page: Page, ms: number): Promise<void> {
  await page.evaluate((delta) => {
    (window as unknown as { __aegisAdvance: (value: number) => void }).__aegisAdvance(delta);
  }, ms);
}

async function ringSeconds(page: Page): Promise<number> {
  const text = await page.locator(".ring-time").innerText();
  const [minutes, seconds] = text.split(":");
  return Number(minutes) * 60 + Number(seconds);
}

async function expectTamperRedirect(context: BrowserContext): Promise<void> {
  const background = readFileSync(path.join(EXTENSION_DIR, "background.js"), "utf8");
  expect(background).toContain("chrome://extensions");
  expect(background).toContain("edge://extensions");
  expect(background).toContain('getURL("guard.html")');
  expect(background).toContain("?reason=extensions_tamper");

  const chromePage = await context.newPage();
  await chromePage.goto("chrome://extensions/");
  await chromePage.waitForURL(/guard\.html\?reason=extensions_tamper/);
  await expect(chromePage.getByText("高危管理路径保护 · 扩展管理页")).toBeVisible();
  await chromePage.close();

  const edgePage = await context.newPage();
  const navigated = await edgePage.goto("edge://extensions/").then(() => true).catch(() => false);
  if (navigated) {
    await edgePage.waitForURL(/guard\.html\?reason=extensions_tamper|edge:\/\/extensions/);
  }
  const landed = edgePage.url();
  expect(landed.includes("guard.html?reason=extensions_tamper") || !navigated || landed.startsWith("edge://extensions")).toBe(true);
  await edgePage.close();
}
