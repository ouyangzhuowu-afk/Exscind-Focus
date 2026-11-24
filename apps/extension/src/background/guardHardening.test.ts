import { describe, expect, it } from "vitest";
import { FREE_COUNTDOWN_MS, TEMP_RELEASE_MS } from "@aegis/core";
import { handleCommand } from "./commands";
import type { CommandContext } from "./commands";
import { createPersisted, type Persisted } from "../shared/model";

const NOW = Date.parse("2026-11-25T03:00:00.000Z");

const fetchImpl: typeof fetch = async () => new Response(null, { status: 204 });

function ctx(nowMs: number, attention?: CommandContext["guardAttention"]): CommandContext {
  return {
    nowMs,
    online: true,
    fetchImpl,
    ...(attention ? { guardAttention: attention } : {}),
  };
}

function cooldownState(elapsedMs: number, lastTickAtMs: number | null): Persisted {
  const state = createPersisted(NOW, "UTC");
  return {
    ...state,
    lastCooldownTickAtMs: lastTickAtMs,
    focus: {
      ...state.focus,
      tier: "pro",
      phase: { kind: "cooldown", elapsedMs },
      lock: {
        ...state.focus.lock,
        lockUntilMs: NOW + 3_600_000,
        passesRemaining: 2,
      },
    },
  };
}

describe("cooldown guard-tick", () => {
  it("clamps a forged 60000ms tick to 2500ms and then to the real wall gap", async () => {
    const focused = { tabVisible: true, windowFocused: true };
    const first = await handleCommand(
      cooldownState(0, null),
      { type: "guard-tick", deltaMs: 60_000, tabVisible: true, windowFocused: true },
      ctx(NOW, focused),
    );
    expect(first.state.focus.phase).toEqual({ kind: "cooldown", elapsedMs: 2_500 });
    expect(first.state.lastCooldownTickAtMs).toBe(NOW);

    const second = await handleCommand(
      first.state,
      { type: "guard-tick", deltaMs: 60_000, tabVisible: true, windowFocused: true },
      ctx(NOW + 400, focused),
    );
    expect(second.state.focus.phase).toEqual({ kind: "cooldown", elapsedMs: 2_900 });
    expect(second.state.lastCooldownTickAtMs).toBe(NOW + 400);
  });

  it("drops negative, NaN, and unfocused ticks, and caps Infinity at 2500ms", async () => {
    const focused = { tabVisible: true, windowFocused: true };
    const negative = await handleCommand(
      cooldownState(1_000, NOW - 2_000),
      { type: "guard-tick", deltaMs: -50, tabVisible: true, windowFocused: true },
      ctx(NOW, focused),
    );
    expect(negative.state.focus.phase).toEqual({ kind: "cooldown", elapsedMs: 1_000 });

    const nan = await handleCommand(
      cooldownState(1_000, NOW - 2_000),
      { type: "guard-tick", deltaMs: Number.NaN, tabVisible: true, windowFocused: true },
      ctx(NOW, focused),
    );
    expect(nan.state.focus.phase).toEqual({ kind: "cooldown", elapsedMs: 1_000 });

    const infinite = await handleCommand(
      cooldownState(0, null),
      { type: "guard-tick", deltaMs: Number.POSITIVE_INFINITY, tabVisible: true, windowFocused: true },
      ctx(NOW, focused),
    );
    expect(infinite.state.focus.phase).toEqual({ kind: "cooldown", elapsedMs: 2_500 });

    const away = await handleCommand(
      cooldownState(1_000, null),
      { type: "guard-tick", deltaMs: 60_000, tabVisible: true, windowFocused: true },
      ctx(NOW, { tabVisible: false, windowFocused: true }),
    );
    expect(away.state.focus.phase).toEqual({ kind: "cooldown", elapsedMs: 1_000 });
    expect(away.state.lastCooldownTickAtMs).toBe(NOW);

    const unverified = await handleCommand(
      cooldownState(1_000, null),
      { type: "guard-tick", deltaMs: 60_000, tabVisible: true, windowFocused: true },
      ctx(NOW),
    );
    expect(unverified.state.focus.phase).toEqual({ kind: "cooldown", elapsedMs: 1_000 });
  });

  it("still completes the free 15 second countdown from one honest tick", async () => {
    const state = createPersisted(NOW, "UTC");
    state.focus = {
      ...state.focus,
      phase: { kind: "free_countdown", elapsedMs: 0 },
      absoluteUntilMs: NOW + 60_000,
      lock: { ...state.focus.lock, lockUntilMs: NOW + 60_000 },
    };
    const outcome = await handleCommand(
      state,
      {
        type: "guard-tick",
        deltaMs: FREE_COUNTDOWN_MS,
        tabVisible: true,
        windowFocused: true,
      },
      ctx(NOW, { tabVisible: true, windowFocused: true }),
    );
    expect(outcome.state.focus.phase.kind).toBe("idle");
  });
});

describe("extensions tamper pass", () => {
  function proState(tamper: boolean): Persisted {
    const state = createPersisted(NOW, "UTC");
    return {
      ...state,
      license: { ...state.license, tier: "pro" },
      focus: {
        ...state.focus,
        tier: "pro",
        extensionsTamper: tamper,
        lock: {
          ...state.focus.lock,
          lockUntilMs: NOW + 3_600_000,
          passesRemaining: 2,
        },
      },
    };
  }

  it("rejects an emergency pass while the extensions tamper flow is active", async () => {
    const outcome = await handleCommand(proState(true), { type: "guard-pass" }, ctx(NOW));
    expect(outcome.error).toBe("防篡改保护页不支持使用通行证，请完成 150 字说明与 60 秒冷静期");
    expect(outcome.state.focus.lock.passesRemaining).toBe(2);
    expect(outcome.state.focus.lock.releaseUntilMs).toBeNull();
    expect(outcome.state.focus.extensionsTamper).toBe(true);
  });

  it("still spends a pass on an ordinary lock", async () => {
    const outcome = await handleCommand(proState(false), { type: "guard-pass" }, ctx(NOW));
    expect(outcome.error).toBe("");
    expect(outcome.state.focus.lock.passesRemaining).toBe(1);
    expect(outcome.state.focus.lock.releaseUntilMs).toBe(NOW + TEMP_RELEASE_MS);
  });
});
