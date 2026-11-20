import { describe, expect, it } from "vitest";
import type { FocusLockState } from "@aegis/core";
import { registerTamperGuards, tamperRedirect } from "./tamper";

const locked: FocusLockState = {
  lockUntilMs: 10_000,
  releaseUntilMs: null,
  schedules: [],
  activeScheduleIds: [],
  passesRemaining: 2,
  unlocksToday: 0,
  unlocksThisSchedule: 0,
};

describe("extensions tamper redirect", () => {
  it("redirects chrome and edge extension pages only while the lock has no release window", () => {
    const guardUrl = "chrome-extension://id/guard.html?reason=extensions_tamper";
    expect(
      tamperRedirect({ url: "chrome://extensions/", lock: locked, nowMs: 1_000, guardUrl }),
    ).toBe(guardUrl);
    expect(
      tamperRedirect({ url: "edge://extensions/?id=abc", lock: locked, nowMs: 1_000, guardUrl }),
    ).toBe(guardUrl);
    expect(
      tamperRedirect({
        url: "chrome://extensions/",
        lock: { ...locked, releaseUntilMs: 5_000 },
        nowMs: 1_000,
        guardUrl,
      }),
    ).toBeNull();
    expect(
      tamperRedirect({ url: "https://x.com/home", lock: locked, nowMs: 1_000, guardUrl }),
    ).toBeNull();
    expect(
      tamperRedirect({
        url: "chrome://extensions/",
        lock: { ...locked, lockUntilMs: 500 },
        nowMs: 1_000,
        guardUrl,
      }),
    ).toBeNull();
  });

  it("listens on tabs.onUpdated and webNavigation.onBeforeNavigate", async () => {
    const updates: { tabId: number; url: string }[] = [];
    let onUpdated: (tabId: number, info: { url?: string }, tab: { url?: string }) => void = () => undefined;
    let onBefore: (details: { tabId: number; url: string; frameId: number }) => void = () => undefined;
    registerTamperGuards(
      {
        tabs: {
          onUpdated: { addListener: (listener) => { onUpdated = listener; } },
          update: (tabId, props) => {
            updates.push({ tabId, url: props.url });
          },
        },
        webNavigation: {
          onBeforeNavigate: { addListener: (listener) => { onBefore = listener; } },
        },
        runtime: { getURL: (path) => `chrome-extension://id/${path}` },
      },
      async () => locked,
      () => 1_000,
    );

    onUpdated(7, { url: "chrome://extensions/" }, { url: "chrome://extensions/" });
    onBefore({ tabId: 8, url: "edge://extensions/", frameId: 0 });
    onBefore({ tabId: 9, url: "edge://extensions/", frameId: 1 });
    await Promise.resolve();
    await Promise.resolve();
    expect(updates).toEqual([
      { tabId: 7, url: "chrome-extension://id/guard.html?reason=extensions_tamper" },
      { tabId: 8, url: "chrome-extension://id/guard.html?reason=extensions_tamper" },
    ]);
  });
});
