import { describe, expect, it } from "vitest";
import type { FocusLockState } from "@aegis/core";
import {
  applySerializedCommand,
  enqueueStateOp,
  refreshRemoteRulesInBackground,
  sweepOpenExtensionPages,
  verifyGuardFocus,
} from "./index";
import type { StateIo } from "./index";
import { createPersisted, type Persisted } from "../shared/model";

const NOW = Date.parse("2026-11-25T03:00:00.000Z");
const fetchImpl: typeof fetch = async () => new Response(null, { status: 204 });

function memoryStore(initial: Persisted): { store: StateIo; current: () => Persisted; sweeps: Persisted[] } {
  let value = initial;
  const sweeps: Persisted[] = [];
  const store: StateIo = {
    read: async () => {
      const snapshot = structuredClone(value);
      await new Promise((resolve) => setTimeout(resolve, 5));
      return snapshot;
    },
    write: async (state) => {
      value = state;
    },
    sweep: async (state) => {
      sweeps.push(state);
    },
  };
  return { store, current: () => value, sweeps };
}

describe("serial state queue", () => {
  it("runs overlapping writes one at a time so neither increment is lost", async () => {
    const { store, current } = memoryStore(createPersisted(NOW, "UTC"));
    await Promise.all([
      applySerializedCommand(store, { type: "purified-view", route: "x.home" }, {
        nowMs: NOW,
        online: true,
        fetchImpl,
      }),
      applySerializedCommand(store, { type: "purified-view", route: "x.home" }, {
        nowMs: NOW,
        online: true,
        fetchImpl,
      }),
    ]);
    const today = current().ledger.days.find((day) => day.date === "2026-11-25");
    expect(today?.purifiedVisits).toBe(2);
  });

  it("continues the queue after an operation fails", async () => {
    const seen: string[] = [];
    await expect(
      enqueueStateOp(async () => {
        throw new Error("boom");
      }),
    ).rejects.toThrow("boom");
    await enqueueStateOp(async () => {
      seen.push("next");
    });
    expect(seen).toEqual(["next"]);
  });

  it("sweeps extension tabs when a lock engages and not on the next commit", async () => {
    const { store, sweeps } = memoryStore(createPersisted(NOW, "UTC"));
    await applySerializedCommand(store, { type: "start-lock", minutes: 25 }, {
      nowMs: NOW,
      online: true,
      fetchImpl,
    });
    expect(sweeps).toHaveLength(1);
    expect(sweeps[0]?.focus.lock.lockUntilMs).toBeGreaterThan(NOW);
    await applySerializedCommand(store, { type: "get-snapshot" }, {
      nowMs: NOW + 1_000,
      online: true,
      fetchImpl,
    });
    expect(sweeps).toHaveLength(1);
  });

  it("ignores the page focus flags and uses the service worker check", async () => {
    const state = createPersisted(NOW, "UTC");
    state.focus = {
      ...state.focus,
      tier: "pro",
      phase: { kind: "cooldown", elapsedMs: 0 },
      lock: { ...state.focus.lock, lockUntilMs: NOW + 3_600_000, passesRemaining: 2 },
    };
    const { store, current } = memoryStore(state);
    await applySerializedCommand(
      store,
      { type: "guard-tick", deltaMs: 60_000, tabVisible: true, windowFocused: true },
      { nowMs: NOW, online: true, fetchImpl },
      { attention: async () => ({ tabVisible: true, windowFocused: false }) },
    );
    expect(current().focus.phase).toEqual({ kind: "cooldown", elapsedMs: 0 });
  });

  it("does not block get-snapshot while background remote rules fetch is pending", async () => {
    const { store } = memoryStore(createPersisted(NOW, "UTC"));
    let releaseFetch!: () => void;
    const hangingFetch: typeof fetch = () =>
      new Promise<Response>((resolve) => {
        releaseFetch = () => resolve(new Response("no", { status: 503 }));
      });
    const pendingRefresh = refreshRemoteRulesInBackground(store, hangingFetch);
    const snap = await applySerializedCommand(store, { type: "get-snapshot" }, {
      nowMs: NOW,
      online: true,
      fetchImpl,
    });
    expect(snap.error).toBe("");
    releaseFetch();
    expect(await pendingRefresh).toBe(false);
  });
});

describe("guard focus and open extension sweep", () => {
  it("requires the sender tab to be active and its window focused", async () => {
    expect(await verifyGuardFocus({
      tabs: { get: async () => ({ active: true, windowId: 3 }) },
      windows: { get: async () => ({ focused: true }) },
    }, 9)).toEqual({ tabVisible: true, windowFocused: true });

    expect(await verifyGuardFocus({
      tabs: { get: async () => ({ active: false, windowId: 3 }) },
      windows: { get: async () => ({ focused: true }) },
    }, 9)).toEqual({ tabVisible: false, windowFocused: false });

    expect(await verifyGuardFocus({
      tabs: { get: async () => ({ active: true, windowId: 3 }) },
      windows: { get: async () => ({ focused: false }) },
    }, 9)).toEqual({ tabVisible: false, windowFocused: false });

    expect(await verifyGuardFocus({
      tabs: { get: async () => { throw new Error("missing"); } },
      windows: { get: async () => ({ focused: true }) },
    }, 9)).toEqual({ tabVisible: false, windowFocused: false });

    expect(await verifyGuardFocus({
      tabs: { get: async () => ({ active: true, windowId: 3 }) },
      windows: { get: async () => ({ focused: true }) },
    }, undefined)).toEqual({ tabVisible: false, windowFocused: false });
  });

  it("redirects open chrome and edge extension tabs without matching letter case", async () => {
    const updates: { tabId: number; url: string }[] = [];
    const lock: FocusLockState = {
      lockUntilMs: NOW + 60_000,
      releaseUntilMs: null,
      schedules: [],
      activeScheduleIds: [],
      passesRemaining: 2,
      unlocksToday: 0,
      unlocksThisSchedule: 0,
    };
    await sweepOpenExtensionPages(
      {
        runtime: { getURL: (path) => `chrome-extension://id/${path}` },
        tabs: {
          query: async () => [
            { id: 4, url: "CHROME://EXTENSIONS/" },
            { id: 5, url: "edge://EXTENSIONS/?id=abc" },
            { id: 6, url: "https://example.com/" },
          ],
          update: (tabId, props) => {
            updates.push({ tabId, url: props.url });
          },
        },
      },
      lock,
      NOW,
    );
    expect(updates).toEqual([
      { tabId: 4, url: "chrome-extension://id/guard.html?reason=extensions_tamper" },
      { tabId: 5, url: "chrome-extension://id/guard.html?reason=extensions_tamper" },
    ]);
  });
});
