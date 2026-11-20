import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { ACCEPTANCE_PAGES, htmlForUrl, wrapDocument, type AcceptancePage } from "./support/fixtures";
import { extensionUrl, launchExtension, recordTraffic, waitForExtension, type TrafficHit } from "./support/launch";
import { productionApiBase } from "./support/release-env";

const RULES_URL = `${productionApiBase()}/v1/rules/manifest.json`;
const BROWSER_NOISE = new Set([
  "clients2.google.com",
  "update.googleapis.com",
  "optimizationguide-pa.googleapis.com",
  "accounts.google.com",
  "android.clients.google.com",
  "redirector.gvt1.com",
]);

let context: BrowserContext;
let extensionId: string;
let traffic: TrafficHit[];

test.beforeAll(async () => {
  context = await launchExtension();
  traffic = recordTraffic(context);
  await context.route("**/*", async (route) => {
    const raw = route.request().url();
    if (raw.startsWith("chrome-extension:") || raw.startsWith("chrome:") || raw.startsWith("devtools:")) {
      await route.continue();
      return;
    }
    let url: URL;
    try {
      url = new URL(raw);
    } catch {
      await route.abort();
      return;
    }
    if (url.hostname === "127.0.0.1" || url.hostname === "localhost") {
      await route.continue();
      return;
    }
    const body = htmlForUrl(url);
    if (body !== null && route.request().resourceType() === "document") {
      await route.fulfill({
        status: 200,
        contentType: "text/html; charset=utf-8",
        body: wrapDocument(body),
      });
      return;
    }
    await route.fulfill({ status: 204, body: "" });
  });
  extensionId = (await waitForExtension(context)).id;
});

test.afterAll(async () => {
  await context.close();
});

for (const pageCase of ACCEPTANCE_PAGES) {
  test(`${pageCase.id} hides distractions at document_start and keeps the primary surface`, async () => {
    const page = await context.newPage();
    try {
      if (pageCase.extra === "youtube-shorts") {
        await assertShorts(page, pageCase);
        return;
      }
      for (const url of pageCase.urls) {
        await openPurified(page, url, pageCase);
      }
      if (pageCase.extra === "x-home") await assertXHomeRoundTrip(page);
    } finally {
      await page.close();
    }
  });
}

test("leaves a non-preset domain silent", async () => {
  const page = await context.newPage();
  try {
    await page.goto("https://example.com/", { waitUntil: "domcontentloaded" });
    const boot = await readBoot(page);
    expect(boot.active).toBeNull();
    expect(boot.site).toBeNull();
    expect(boot.route).toBeNull();
    await expect(page.locator("html")).not.toHaveAttribute("data-aegis-active", /.+/);
    const noise = page.locator(".recommended-container_floor-aside");
    await expect(noise).toBeVisible();
    expect(await display(noise)).not.toBe("none");
    await expect(page.locator("#plain")).toHaveText("Example Domain");
  } finally {
    await page.close();
  }
});

test("purifies, records the ledger, and blocks telemetry while offline", async () => {
  await context.setOffline(true);
  const page = await context.newPage();
  try {
    const home = ACCEPTANCE_PAGES.find((item) => item.id === "bilibili.home");
    if (!home) throw new Error("missing bilibili home fixture");
    await openPurified(page, "https://www.bilibili.com/", home);
    const ledger = await context.newPage();
    await ledger.goto(extensionUrl(extensionId, "options.html#ledger"), { waitUntil: "domcontentloaded" });
    await expect(ledger.getByRole("heading", { name: "注意力账本" })).toBeVisible();
    await expect.poll(async () => ledger.evaluate(readPurifiedVisits)).toBeGreaterThan(0);
    const before = traffic.filter((hit) => hit.url.includes("/v1/feedback")).length;
    await ledger.evaluate(async () => {
      await chrome.runtime.sendMessage({
        type: "pause-page",
        feedback: false,
        url: "https://www.bilibili.com/",
        tabId: 1,
      });
    });
    await expect.poll(() => traffic.filter((hit) => hit.url.includes("/v1/feedback")).length).toBe(before);
    await ledger.close();
  } finally {
    await context.setOffline(false);
    await page.close();
  }
});

test("records no unapproved upload across purified pages and extension pages", async () => {
  const popup = await context.newPage();
  await popup.goto(extensionUrl(extensionId, "popup.html"), { waitUntil: "domcontentloaded" });
  await expect(popup.getByText("V1.0 公开测试版 · 全部本地能力免费体验")).toBeVisible();
  await expect(popup.getByText("V1.0 public beta · All local capabilities are free to try")).toBeVisible();
  await expect(popup.getByRole("button", { name: "开启专注锁" }).or(popup.getByRole("button", { name: "临时解锁" }))).toBeVisible();
  const checkbox = popup.getByRole("checkbox");
  if (await checkbox.count()) {
    await expect(checkbox).not.toBeChecked();
  }
  await popup.close();

  const uploads = traffic.filter((hit) => hit.method !== "GET" && hit.method !== "HEAD");
  expect(uploads).toEqual([]);
  expect(traffic.filter((hit) => hit.postData.length > 0)).toEqual([]);
  expect(traffic.filter((hit) => hit.url.includes("/v1/feedback") || hit.url.includes("/v1/license"))).toEqual([]);
  for (const hit of traffic) {
    const host = new URL(hit.url).hostname;
    if (BROWSER_NOISE.has(host)) {
      expect(hit.fromWorker).toBe(false);
      continue;
    }
    const approved = hit.url.startsWith(RULES_URL) || host === "example.com" || isFixtureHost(host);
    expect(approved, `${hit.method} ${hit.url}`).toBe(true);
  }
});

async function assertShorts(page: Page, pageCase: AcceptancePage): Promise<void> {
  await page.goto("https://www.youtube.com/shorts/dQw4w9WgXcQ", { waitUntil: "domcontentloaded" });
  await page.waitForURL(/\/watch\?v=dQw4w9WgXcQ/);
  await assertPurified(page, pageCase, "https://www.youtube.com/watch?v=dQw4w9WgXcQ");
  await expect(page.locator("a[href='/shorts']").first()).toBeHidden();

  await page.goto("https://www.youtube.com/", { waitUntil: "domcontentloaded" });
  await page.evaluate(() => {
    history.pushState({}, "", "/shorts/abcdefghijk");
  });
  await expect.poll(() => page.url(), { timeout: 5_000 }).toContain("/watch?v=abcdefghijk");
  expect(new URL(page.url()).searchParams.get("v")).toBe("abcdefghijk");
  const boot = await readBoot(page);
  expect(boot.active).toBe("1");
  expect(boot.route).toBe("youtube.watch");
  await expect(page.locator("#movie_player")).toBeVisible();
}

async function assertXHomeRoundTrip(page: Page): Promise<void> {
  await page.reload({ waitUntil: "domcontentloaded" });
  await assertPurified(page, ACCEPTANCE_PAGES.find((item) => item.id === "x.home")!, "https://x.com/home");

  await page.evaluate(() => {
    history.pushState({}, "", "/alice/status/42");
  });
  await expect.poll(() => page.locator("html").getAttribute("data-aegis-route")).toBe("x.status");
  await expect(page.locator("html")).toHaveAttribute("data-aegis-active", "1");

  await page.evaluate(() => {
    history.back();
  });
  await expect.poll(() => page.locator("html").getAttribute("data-aegis-route")).toBe("x.home");
  await expect(page.locator("html")).toHaveAttribute("data-aegis-active", "1");

  await page.locator("#to-status").click();
  await page.waitForURL(/\/alice\/status\/1$/);
  await assertPurified(page, ACCEPTANCE_PAGES.find((item) => item.id === "x.status")!, "https://x.com/alice/status/1");
  await page.goBack({ waitUntil: "domcontentloaded" });
  await page.waitForURL(/\/home$/);
  await assertPurified(page, ACCEPTANCE_PAGES.find((item) => item.id === "x.home")!, "https://x.com/home");
}

async function openPurified(page: Page, url: string, pageCase: AcceptancePage): Promise<void> {
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await assertPurified(page, pageCase, url);
}

async function assertPurified(page: Page, pageCase: AcceptancePage, url: string): Promise<void> {
  const boot = await readBoot(page);
  expect(boot.active, `${pageCase.id} document_start`).toBe("1");
  expect(boot.site).toBe(pageCase.site);
  expect(boot.route).toBe(pageCase.route);
  await expect(page.locator("html")).toHaveAttribute("data-aegis-active", "1");
  await expect(page.locator("html")).toHaveAttribute("data-aegis-site", pageCase.site);
  await expect(page.locator("html")).toHaveAttribute("data-aegis-route", pageCase.route);
  const hidden = await page.evaluate(() => {
    const concealed = (element: Element) => {
      let current: Element | null = element;
      while (current !== null && current !== document.documentElement) {
        if (getComputedStyle(current).display === "none") return true;
        current = current.parentElement;
      }
      return false;
    };
    const misses: string[] = [];
    const nodes = [...document.querySelectorAll("[data-fixture='hide']")];
    for (const node of nodes) {
      if (!concealed(node)) misses.push(node.outerHTML.slice(0, 120));
    }
    return { count: nodes.length, misses };
  });
  expect(hidden.count, url).toBeGreaterThan(0);
  expect(hidden.misses, url).toEqual([]);
  const kept = page.locator(pageCase.keep).first();
  await expect(kept).toBeVisible();
  await expect(page.getByText(pageCase.primary).first()).toBeVisible();
}

async function readBoot(page: Page): Promise<{ active: string | null; site: string | null; route: string | null }> {
  return page.evaluate(() => {
    const boot = (window as unknown as { __aegisBoot?: { active: string | null; site: string | null; route: string | null } }).__aegisBoot;
    return boot ?? { active: null, site: null, route: null };
  });
}

async function display(locator: ReturnType<Page["locator"]>): Promise<string> {
  return locator.evaluate((node) => getComputedStyle(node).display);
}

function isFixtureHost(host: string): boolean {
  return (
    host === "bilibili.com" ||
    host.endsWith(".bilibili.com") ||
    host === "youtube.com" ||
    host.endsWith(".youtube.com") ||
    host === "zhihu.com" ||
    host.endsWith(".zhihu.com") ||
    host === "x.com" ||
    host.endsWith(".x.com") ||
    host === "xiaohongshu.com" ||
    host.endsWith(".xiaohongshu.com") ||
    host === "creator.xiaohongshu.com"
  );
}

async function readPurifiedVisits(): Promise<number> {
  const bag = await chrome.storage.local.get("aegis.persisted");
  const state = bag["aegis.persisted"] as { ledger?: { days?: { purifiedVisits?: number }[] } } | undefined;
  const days = state?.ledger?.days ?? [];
  return days.reduce((sum, day) => sum + (day.purifiedVisits ?? 0), 0);
}
