import { describe, expect, it } from "vitest";
import type { FocusLockState } from "@aegis/core";
import { createFocusMachine, reduceFocus, zonedParts } from "@aegis/core";
import { handleCommand } from "./commands";
import { extensionTabsToGuard, focusLockEngaged, registerTamperGuards, tamperRedirect } from "./tamper";
import { createPersisted } from "../shared/model";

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
      tamperRedirect({ url: "CHROME://EXTENSIONS/", lock: locked, nowMs: 1_000, guardUrl }),
    ).toBe(guardUrl);
    expect(
      tamperRedirect({ url: "Edge://Extensions/?id=abc", lock: locked, nowMs: 1_000, guardUrl }),
    ).toBe(guardUrl);
    expect(
      tamperRedirect({
        url: "chrome://extensions/",
        lock: { ...locked, lockUntilMs: 500 },
        nowMs: 1_000,
        guardUrl,
      }),
    ).toBeNull();
  });

  it("redirects chrome and edge extension pages from tabs.onUpdated", async () => {
    const updates: { tabId: number; url: string }[] = [];
    let onUpdated: (tabId: number, info: { url?: string }, tab: { url?: string }) => void = () => undefined;
    registerTamperGuards(
      {
        tabs: {
          onUpdated: { addListener: (listener) => { onUpdated = listener; } },
          update: (tabId, props) => {
            updates.push({ tabId, url: props.url });
          },
        },
        runtime: { getURL: (path) => `chrome-extension://id/${path}` },
      },
      async () => locked,
      () => 1_000,
    );

    onUpdated(7, { url: "chrome://extensions/" }, { url: "chrome://extensions/" });
    onUpdated(8, {}, { url: "edge://extensions/?id=abc" });
    onUpdated(9, { url: "https://x.com/home" }, { url: "https://x.com/home" });
    await Promise.resolve();
    await Promise.resolve();
    expect(updates).toEqual([
      { tabId: 7, url: "chrome-extension://id/guard.html?reason=extensions_tamper" },
      { tabId: 8, url: "chrome-extension://id/guard.html?reason=extensions_tamper" },
    ]);
  });

  it("lists already-open extension tabs, ignoring letter case", () => {
    const guardUrl = "chrome-extension://id/guard.html?reason=extensions_tamper";
    expect(
      extensionTabsToGuard({
        tabs: [
          { id: 1, url: "CHROME://EXTENSIONS/" },
          { id: 2, url: "Edge://Extensions/?id=abc" },
          { id: 3, url: "https://example.com/" },
          { url: "chrome://extensions/" },
        ],
        lock: locked,
        nowMs: 1_000,
        guardUrl,
      }),
    ).toEqual([
      { tabId: 1, url: guardUrl },
      { tabId: 2, url: guardUrl },
    ]);
  });
});

describe("focus lock engagement", () => {
  const base: FocusLockState = {
    lockUntilMs: null,
    releaseUntilMs: null,
    schedules: [],
    activeScheduleIds: [],
    passesRemaining: 2,
    unlocksToday: 0,
    unlocksThisSchedule: 0,
  };

  it("engages when an ad-hoc or schedule lock appears", () => {
    const after = { ...base, lockUntilMs: 50_000 };
    expect(focusLockEngaged(base, after, 1_000)).toBe(true);
    expect(focusLockEngaged(after, after, 1_000)).toBe(false);
  });

  it("engages once when a stored release window expires and the lock remains", () => {
    const before = { ...base, lockUntilMs: 50_000, releaseUntilMs: 10_000 };
    const after = { ...before, releaseUntilMs: null };
    expect(focusLockEngaged(before, after, 10_000)).toBe(true);
    expect(focusLockEngaged(after, after, 10_000)).toBe(false);
  });

  it("stays quiet while a release window is still open", () => {
    const released = { ...base, lockUntilMs: 50_000, releaseUntilMs: 20_000 };
    expect(focusLockEngaged(released, released, 10_000)).toBe(false);
  });

  it("treats a schedule projection as the moment the lock engages", async () => {
    const outside = Date.UTC(2026, 10, 19, 8, 0, 0);
    const inside = Date.UTC(2026, 10, 19, 10, 0, 0);
    const weekday = zonedParts(inside, "UTC").weekday;
    let focus = createFocusMachine({ tier: "pro", timeZone: "UTC", nowMs: outside });
    const added = reduceFocus(focus, {
      type: "add_schedule",
      nowMs: outside,
      schedule: {
        id: "morning",
        weekdays: [weekday],
        start: "09:00",
        end: "12:00",
        enabled: true,
      },
    });
    focus = added.state;
    const persisted = { ...createPersisted(outside, "UTC"), focus };
    const outcome = await handleCommand(persisted, { type: "get-snapshot" }, {
      nowMs: inside,
      online: true,
      fetchImpl: async () => new Response(null, { status: 204 }),
    });
    expect(focusLockEngaged(persisted.focus.lock, outcome.state.focus.lock, inside)).toBe(true);
    const again = await handleCommand(outcome.state, { type: "get-snapshot" }, {
      nowMs: inside + 1_000,
      online: true,
      fetchImpl: async () => new Response(null, { status: 204 }),
    });
    expect(focusLockEngaged(outcome.state.focus.lock, again.state.focus.lock, inside + 1_000)).toBe(false);
  });
});
