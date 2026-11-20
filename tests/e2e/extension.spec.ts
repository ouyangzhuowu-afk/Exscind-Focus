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

  test("boots the service worker and names the extension Exscind 剔刃", async () => {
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
      name: "Exscind 剔刃",
      short_name: "Exscind",
      serviceWorker: "background.js",
      type: "module",
    });
    expect(worker.url()).toContain("/background.js");
    const fatal = errors.filter((line) => !/net::|Failed to fetch|ERR_/i.test(line));
    expect(fatal).toEqual([]);
  });
});
