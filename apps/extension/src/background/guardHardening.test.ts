import { describe, expect, it } from "vitest";
import { ACTIVE_FOCUS_COOLDOWN_MS, FREE_COUNTDOWN_MS, TEMP_RELEASE_MS, isFocusLocked, reduceFocus } from "@aegis/core";
import { handleCommand } from "./commands";
import type { CommandContext } from "./commands";
import { tamperRedirect } from "./tamper";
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
    expect(outcome.error).toBe("扩展管理页不能用紧急通行证，请写 50 字说明并等待 60 秒。");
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

describe("focus lock enforcement against bypass commands", () => {
  function lockedPersisted(nowMs: number = NOW): Persisted {
    const state = createPersisted(nowMs, "UTC");
    const lockedFocus = reduceFocus(
      { ...state.focus, tier: "pro" },
      { type: "start_ad_hoc", nowMs, durationMs: 25 * 60_000 },
    ).state;
    return {
      ...state,
      license: { ...state.license, tier: "pro" },
      focus: {
        ...lockedFocus,
        lock: {
          ...lockedFocus.lock,
          passesRemaining: 2,
        },
      },
    };
  }

  it("blocks disabling purification, removing sites/scenes, and pausing pages while locked", async () => {
    const locked = lockedPersisted();

    const offPurify = await handleCommand(
      locked,
      { type: "set-purification", enabled: false },
      ctx(NOW),
    );
    expect(offPurify.error).toContain("专注锁");
    expect(offPurify.state.settings.purificationEnabled).toBe(true);

    const dropSite = await handleCommand(
      locked,
      { type: "save-sites", sites: ["bilibili"] },
      ctx(NOW),
    );
    expect(dropSite.error).toContain("专注锁");
    expect(dropSite.state.settings.enabledSites).toEqual(locked.settings.enabledSites);

    const dropScene = await handleCommand(
      locked,
      { type: "save-site-categories", site: "zhihu", categories: ["search"] },
      ctx(NOW),
    );
    expect(dropScene.error).toContain("专注锁");
    expect(dropScene.state.settings.siteCategories.zhihu).toEqual(
      locked.settings.siteCategories.zhihu,
    );

    const pause = await handleCommand(
      locked,
      { type: "pause-page", feedback: false, url: "https://www.zhihu.com/", tabId: 1 },
      ctx(NOW),
    );
    expect(pause.error).toContain("专注锁");
    expect(pause.state.pauses).toEqual([]);
  });

  it("allows strengthening protection while locked and restores controls during temporary release", async () => {
    const base = lockedPersisted();
    const partial: Persisted = {
      ...base,
      settings: {
        ...base.settings,
        purificationEnabled: false,
        enabledSites: ["bilibili"],
        siteCategories: { ...base.settings.siteCategories, zhihu: ["home"] },
      },
    };

    const enablePurify = await handleCommand(
      partial,
      { type: "set-purification", enabled: true },
      ctx(NOW),
    );
    expect(enablePurify.error).toBe("");
    expect(enablePurify.state.settings.purificationEnabled).toBe(true);

    const addSite = await handleCommand(
      enablePurify.state,
      { type: "save-sites", sites: ["bilibili", "zhihu"] },
      ctx(NOW),
    );
    expect(addSite.error).toBe("");
    expect(addSite.state.settings.enabledSites).toEqual(["bilibili", "zhihu"]);

    const addScene = await handleCommand(
      addSite.state,
      { type: "save-site-categories", site: "zhihu", categories: ["home", "sidebar"] },
      ctx(NOW),
    );
    expect(addScene.error).toBe("");
    expect(addScene.state.settings.siteCategories.zhihu).toEqual(["home", "sidebar"]);

    const released: Persisted = {
      ...base,
      focus: {
        ...base.focus,
        lock: { ...base.focus.lock, releaseUntilMs: NOW + 60_000 },
      },
    };
    const pauseDuringRelease = await handleCommand(
      released,
      { type: "pause-page", feedback: false, url: "https://www.zhihu.com/", tabId: 1 },
      ctx(NOW),
    );
    expect(pauseDuringRelease.error).toBe("");
    expect(pauseDuringRelease.state.pauses).toHaveLength(1);
  });

  it("redirects strict intent drift to guard and blocks ending strict intent while locked", async () => {
    const started = await handleCommand(
      lockedPersisted(),
      { type: "start-intent", goal: "数据库", exclude: "八卦", mode: "strict" },
      ctx(NOW),
    );
    expect(started.error).toBe("");
    expect(started.state.intentSession?.mode).toBe("strict");

    const onTask = await handleCommand(
      started.state,
      {
        type: "intent-check",
        url: "https://zhuanlan.zhihu.com/p/1",
        title: "MySQL B+树索引与 InnoDB 事务隔离",
        metaDescription: "",
        firstScreenText: "索引与事务调优",
      },
      ctx(NOW),
    );
    expect(onTask.redirectUrl).toBe("");
    expect(onTask.banner).toBeNull();

    const drifted = await handleCommand(
      started.state,
      {
        type: "intent-check",
        url: "https://www.weibo.com/hot",
        title: "娱乐圈明星热搜八卦",
        metaDescription: "",
        firstScreenText: "吃瓜热榜",
      },
      ctx(NOW),
    );
    expect(drifted.banner).toBeNull();
    expect(drifted.redirectUrl).toContain("guard.html?reason=intent_drift");
    expect(drifted.redirectUrl).toContain("from=www.weibo.com");

    const blockedEnd = await handleCommand(
      started.state,
      { type: "intent-action", action: "end", host: "www.weibo.com" },
      ctx(NOW),
    );
    expect(blockedEnd.error).toContain("临时解锁");
    expect(blockedEnd.state.intentSession).not.toBeNull();

    const gentleState = await handleCommand(
      createPersisted(NOW, "UTC"),
      { type: "start-intent", goal: "数据库", mode: "gentle" },
      ctx(NOW),
    );
    const gentleDrift = await handleCommand(
      gentleState.state,
      {
        type: "intent-check",
        url: "https://www.weibo.com/hot",
        title: "娱乐圈热搜",
        metaDescription: "",
        firstScreenText: "八卦",
      },
      ctx(NOW),
    );
    expect(gentleDrift.redirectUrl).toBe("");
    expect(gentleDrift.banner).not.toBeNull();
  });

  it("initializes lastCooldownTickAtMs on guard-submit, rejects early guard-confirm cleanly, and releases lock + tamper after 60s", async () => {
    const startRes = await handleCommand(
      lockedPersisted(NOW),
      { type: "guard-open", tamper: true },
      ctx(NOW),
    );
    expect(startRes.state.focus.phase).toMatchObject({ kind: "writing", essayTier: 50 });

    const submitRes = await handleCommand(
      startRes.state,
      {
        type: "guard-submit",
        text: "一二三四五六七八九十甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥金木水火土东西南北中上下左右前后内外",
      },
      ctx(NOW),
    );
    expect(submitRes.error).toBe("");
    expect(submitRes.state.focus.phase).toEqual({ kind: "cooldown", elapsedMs: 0 });
    expect(submitRes.state.lastCooldownTickAtMs).toBe(NOW);

    const earlyConfirm = await handleCommand(submitRes.state, { type: "guard-confirm" }, ctx(NOW + 5_000));
    expect(earlyConfirm.error).toBe("60 秒冷静期还差几秒完成，请保持在当前页面稍等片刻再确认。");

    let cur = submitRes.state;
    const attention = { tabVisible: true, windowFocused: true };
    for (let sec = 1; sec <= 60; sec += 1) {
      const tickRes = await handleCommand(
        cur,
        { type: "guard-tick", deltaMs: 1_000, tabVisible: true, windowFocused: true },
        ctx(NOW + sec * 1_000, attention),
      );
      cur = tickRes.state;
    }
    expect(cur.focus.phase.kind).toBe("confirm");

    const releaseNow = NOW + ACTIVE_FOCUS_COOLDOWN_MS;
    const confirmed = await handleCommand(cur, { type: "guard-confirm" }, ctx(releaseNow));
    expect(confirmed.error).toBe("");
    expect(confirmed.state.focus.lock.releaseUntilMs).toBe(releaseNow + TEMP_RELEASE_MS);
    expect(isFocusLocked(confirmed.state.focus.lock, releaseNow)).toBe(false);
    expect(
      tamperRedirect({
        url: "chrome://extensions/",
        lock: confirmed.state.focus.lock,
        nowMs: releaseNow,
        guardUrl: "chrome-extension://id/guard.html?reason=extensions_tamper",
        tier: confirmed.state.focus.tier,
      }),
    ).toBeNull();
  });
});
