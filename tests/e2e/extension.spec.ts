import { expect, test, type BrowserContext, type Worker } from "@playwright/test";
import { launchExtension, waitForExtension } from "./support/launch";

test.describe("MV3 extension load", () => {
  let context: BrowserContext;
  let worker: Worker;

  test.beforeAll(async () => {
    context = await launchExtension();
    worker = (await waitForExtension(context)).worker;
  });

  test.afterAll(async () => {
    await context.close();
  });

  test("boots the service worker and names the extension Exscind Focus 剔刃", async () => {
    const errors: string[] = [];
    worker.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    const manifest = await worker.evaluate(() => {
      const current = chrome.runtime.getManifest();
      return {
        manifest_version: current.manifest_version,
        name: current.name,
        short_name: current.short_name,
        serviceWorker: current.background?.service_worker ?? "",
        type: current.background?.type ?? "",
      };
    });
    expect(manifest).toEqual({
      manifest_version: 3,
      name: "Exscind Focus 剔刃",
      short_name: "Exscind Focus",
      serviceWorker: "background.js",
      type: "module",
    });
    expect(worker.url()).toContain("/background.js");
    const fatal = errors.filter((line) => !/net::|Failed to fetch|ERR_/i.test(line));
    expect(fatal).toEqual([]);
  });

  test("toggles all six site pills, then five scene switches on options.html#sites", async () => {
    test.setTimeout(180_000);
    const extensionId = new URL(worker.url()).host;
    const popup = await context.newPage();
    try {
      await popup.goto(`chrome-extension://${extensionId}/popup.html`, { waitUntil: "domcontentloaded" });
      await expect(popup.getByRole("heading", { name: "剔刃净化" })).toBeVisible();
      const sites = ["B站", "YouTube", "知乎", "X", "小红书", "抖音"] as const;
      for (const name of sites) {
        const pill = popup.getByRole("switch", { name, exact: true });
        await expect(pill).toHaveAttribute("aria-checked", "true");
        await pill.click();
        await expect(pill).toHaveAttribute("aria-checked", "false");
        await pill.click();
        await expect(pill).toHaveAttribute("aria-checked", "true");
      }

      const opened = context.waitForEvent("page");
      await popup.getByRole("button", { name: /场景细调/ }).click();
      const options = await opened;
      try {
        await options.waitForLoadState("domcontentloaded");
        await expect(options).toHaveURL(/options\.html#sites$/);
        await expect(options.getByRole("heading", { name: "站点与场景净化" })).toBeVisible();
        const scenes = ["首页信息流", "专题与频道页", "侧边栏推荐", "搜索结果净化", "导航栏诱饵"] as const;
        for (const site of sites) {
          const tab = options.getByRole("tab", { name: site, exact: true });
          await tab.click();
          await expect(tab).toHaveAttribute("aria-selected", "true");
          for (const scene of scenes) {
            const toggle = options.getByRole("switch", { name: `${site}${scene}`, exact: true });
            await expect(toggle).toHaveAttribute("aria-checked", "true");
            await toggle.click();
            await expect(toggle).toHaveAttribute("aria-checked", "false");
            await toggle.click();
            await expect(toggle).toHaveAttribute("aria-checked", "true");
          }
        }
      } finally {
        await options.close();
      }
    } finally {
      await popup.close();
    }
  });

  test("switches popup copy cleanly between ZH and EN with zero Han characters in EN", async () => {
    const extensionId = new URL(worker.url()).host;
    const popup = await context.newPage();
    try {
      await popup.goto(`chrome-extension://${extensionId}/popup.html`, { waitUntil: "domcontentloaded" });
      await expect(popup.getByRole("heading", { name: "剔刃净化" })).toBeVisible();

      await popup.locator('button[data-locale-control="true"]').click();
      await expect(popup.getByRole("heading", { name: "Exscind Shield" })).toBeVisible();
      const nonControlText = await popup.evaluate(() => {
        const clone = document.body.cloneNode(true) as HTMLElement;
        clone.querySelectorAll('[data-locale-control="true"]').forEach((el) => el.remove());
        return clone.textContent ?? "";
      });
      expect(nonControlText).not.toMatch(/[\u4e00-\u9fff]/);

      await popup.locator('button[data-locale-control="true"]').click();
      await expect(popup.getByRole("heading", { name: "剔刃净化" })).toBeVisible();
    } finally {
      await popup.close();
    }
  });
});
