import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium, type BrowserContext, type Page, type Worker } from "@playwright/test";
import { productionApiBase } from "./release-env";

export const extensionDir = path.resolve("apps/extension/dist");

export async function launchExtension(): Promise<BrowserContext> {
  const userDataDir = mkdtempSync(path.join(tmpdir(), "exscind-e2e-"));
  const context = await chromium.launchPersistentContext(userDataDir, {
    headless: false,
    locale: "zh-CN",
    viewport: { width: 1280, height: 800 },
    args: [
      `--disable-extensions-except=${extensionDir}`,
      `--load-extension=${extensionDir}`,
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--disable-background-networking",
      "--disable-component-update",
      "--disable-default-apps",
      "--disable-sync",
      "--no-first-run",
      "--lang=zh-CN",
      "--disable-features=Translate,MediaRouter",
      "--extensions-on-chrome-urls",
    ],
  });
  await context.route(`${productionApiBase()}/**`, (route) => route.fulfill({ status: 204, body: "" }));
  await context.route("https://api.exscind.app/**", (route) => route.fulfill({ status: 204, body: "" }));
  context.on("page", (page) => {
    page.once("domcontentloaded", () => {
      if (page.url().includes("onboarding.html")) void page.close().catch(() => undefined);
    });
  });
  return context;
}

export async function waitForExtension(context: BrowserContext): Promise<{ id: string; worker: Worker }> {
  const worker = await waitForWorker(context);
  const id = new URL(worker.url()).host;
  await worker.evaluate(async () => {
    await chrome.storage.local.get(null);
    return chrome.runtime.getManifest().name;
  });
  return { id, worker };
}

async function waitForWorker(context: BrowserContext): Promise<Worker> {
  const ready = () => context.serviceWorkers().find((worker) => worker.url().includes("/background.js"));
  const existing = ready();
  if (existing) return existing;
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    const worker = await context.waitForEvent("serviceworker", { timeout: deadline - Date.now() }).catch(() => null);
    if (worker?.url().includes("/background.js")) return worker;
    const found = ready();
    if (found) return found;
  }
  throw new Error("Manifest V3 service worker did not boot");
}

export function extensionUrl(id: string, file: string): string {
  return `chrome-extension://${id}/${file}`;
}

export async function openExtensionPage(context: BrowserContext, id: string, file: string): Promise<Page> {
  const page = await context.newPage();
  await page.goto(extensionUrl(id, file), { waitUntil: "domcontentloaded" });
  return page;
}

export interface TrafficHit {
  url: string;
  method: string;
  postData: string;
  fromWorker: boolean;
}

export function recordTraffic(context: BrowserContext): TrafficHit[] {
  const hits: TrafficHit[] = [];
  context.on("request", (request) => {
    const url = request.url();
    if (url.startsWith("chrome-extension:") || url.startsWith("chrome:") || url.startsWith("data:") || url.startsWith("blob:")) {
      return;
    }
    hits.push({
      url,
      method: request.method(),
      postData: request.postData() ?? "",
      fromWorker: request.serviceWorker() !== null,
    });
  });
  return hits;
}
