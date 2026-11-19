import { describe, expect, it } from "vitest";
import type { FocusSchedule, Weekday } from "../contracts";
import {
  ACTIVE_FOCUS_COOLDOWN_MS,
  FREE_COUNTDOWN_MS,
  FREE_MAX_LOCK_MS,
  TEMP_RELEASE_MS,
  activeFocusRemainingMs,
  advanceActiveFocus,
  applyOfflineCatchUp,
  createFocusMachine,
  emergencyPassAvailability,
  isFocusLocked,
  isNightProtection,
  reduceFocus,
  resolveUnlockTier,
  zonedParts,
  zonedToEpoch,
} from "./lockStateMachine";

const UTC = "UTC";
const SHANGHAI = "Asia/Shanghai";

function schedule(input: {
  id: string;
  weekday: Weekday;
  start: string;
  end: string;
  weekdays?: readonly Weekday[];
}): FocusSchedule {
  return {
    id: input.id,
    weekdays: input.weekdays ?? [input.weekday],
    start: input.start,
    end: input.end,
    enabled: true,
  };
}

describe("focus lock state machine", () => {
  it("caps a free ad-hoc lock at 60 minutes and clears it after the 15 second countdown", () => {
    const now = Date.UTC(2026, 10, 19, 10, 0, 0);
    const started = reduceFocus(
      createFocusMachine({ tier: "free", timeZone: UTC, nowMs: now }),
      { type: "start_ad_hoc", nowMs: now, durationMs: 90 * 60 * 1000 },
    );
    expect(started.state.absoluteUntilMs).toBe(now + FREE_MAX_LOCK_MS);
    expect(isFocusLocked(started.state.lock, now)).toBe(true);

    const opening = reduceFocus(started.state, { type: "begin_unlock", nowMs: now });
    expect(opening.state.phase.kind).toBe("free_countdown");
    const done = reduceFocus(opening.state, {
      type: "focus_tick",
      nowMs: now + FREE_COUNTDOWN_MS,
      deltaMs: FREE_COUNTDOWN_MS,
      tabVisible: true,
      windowFocused: true,
    });
    expect(done.state.phase.kind).toBe("idle");
    expect(isFocusLocked(done.state.lock, now + FREE_COUNTDOWN_MS)).toBe(false);

    const pro = reduceFocus(
      createFocusMachine({ tier: "pro", timeZone: UTC, nowMs: now }),
      { type: "start_ad_hoc", nowMs: now, durationMs: 90 * 60 * 1000 },
    );
    expect(pro.state.lock.lockUntilMs).toBe(now + 90 * 60 * 1000);
  });

  it("merges overlapping schedules to the later lock end and freezes an active row", () => {
    const now = Date.UTC(2026, 10, 19, 10, 0, 0);
    const weekday = zonedParts(now, UTC).weekday;
    let state = createFocusMachine({ tier: "pro", timeZone: UTC, nowMs: now });
    state = reduceFocus(state, {
      type: "add_schedule",
      nowMs: now,
      schedule: schedule({ id: "morning", weekday, start: "09:00", end: "12:00" }),
    }).state;
    state = reduceFocus(state, {
      type: "add_schedule",
      nowMs: now,
      schedule: schedule({ id: "late", weekday, start: "10:00", end: "13:00" }),
    }).state;
    state = reduceFocus(state, {
      type: "add_schedule",
      nowMs: now,
      schedule: schedule({ id: "evening", weekday, start: "18:00", end: "19:00" }),
    }).state;
    state = reduceFocus(state, {
      type: "start_ad_hoc",
      nowMs: now,
      durationMs: 30 * 60 * 1000,
    }).state;

    expect(state.lock.lockUntilMs).toBe(Date.UTC(2026, 10, 19, 13, 0, 0));
    expect(state.lock.activeScheduleIds).toEqual(["late", "morning"]);
    expect(
      reduceFocus(state, {
        type: "update_schedule",
        nowMs: now,
        schedule: schedule({ id: "late", weekday, start: "10:00", end: "14:00" }),
      }).error,
    ).toEqual({ code: "schedule_active", scheduleId: "late" });
    expect(
      reduceFocus(state, { type: "delete_schedule", nowMs: now, scheduleId: "morning" }).error,
    ).toEqual({ code: "schedule_active", scheduleId: "morning" });

    const edited = reduceFocus(state, {
      type: "update_schedule",
      nowMs: now,
      schedule: schedule({ id: "evening", weekday, start: "18:30", end: "19:30" }),
    });
    expect(edited.error).toBeUndefined();
    expect(edited.state.lock.schedules.find((item) => item.id === "evening")?.start).toBe(
      "18:30",
    );

    const free = createFocusMachine({ tier: "free", timeZone: UTC, nowMs: now });
    expect(
      reduceFocus(free, {
        type: "add_schedule",
        nowMs: now,
        schedule: schedule({ id: "x", weekday, start: "09:00", end: "10:00" }),
      }).error,
    ).toEqual({ code: "pro_required" });
  });

  it("keeps an overnight 23:00-06:00 window across midnight in local time", () => {
    const evening = Date.UTC(2026, 10, 19, 15, 0, 0);
    const local = zonedParts(evening, SHANGHAI);
    expect(local.hour).toBe(23);
    expect(isNightProtection(local)).toBe(true);
    const state = reduceFocus(
      createFocusMachine({ tier: "pro", timeZone: SHANGHAI, nowMs: evening }),
      {
        type: "add_schedule",
        nowMs: evening,
        schedule: schedule({
          id: "night",
          weekday: local.weekday,
          start: "23:00",
          end: "06:00",
        }),
      },
    ).state;
    expect(state.lock.lockUntilMs).toBe(Date.UTC(2026, 10, 19, 22, 0, 0));

    const afterMidnight = Date.UTC(2026, 10, 19, 16, 30, 0);
    const continued = reduceFocus(state, { type: "tick", nowMs: afterMidnight }).state;
    expect(zonedParts(afterMidnight, SHANGHAI).hour).toBe(0);
    expect(isFocusLocked(continued.lock, afterMidnight)).toBe(true);
    expect(continued.lock.activeScheduleIds).toEqual(["night"]);

    const ended = reduceFocus(state, {
      type: "tick",
      nowMs: Date.UTC(2026, 10, 19, 22, 0, 0),
    }).state;
    expect(isFocusLocked(ended.lock, Date.UTC(2026, 10, 19, 22, 0, 0))).toBe(false);
  });

  it("chooses 150 words for night, repeats, tamper, and synced offline unlocks", () => {
    const day = Date.UTC(2026, 10, 19, 10, 0, 0);
    const night = Date.UTC(2026, 10, 19, 23, 30, 0);
    expect(isNightProtection(zonedParts(Date.UTC(2026, 10, 19, 6, 0, 0), UTC))).toBe(false);
    expect(isNightProtection(zonedParts(night, UTC))).toBe(true);

    const base = {
      timeZone: UTC,
      unlocksToday: 0,
      unlocksThisSchedule: 0,
      extensionsTamper: false,
      proPlusSyncEnabled: false,
      offline: false,
      mode: "regular" as const,
    };
    expect(resolveUnlockTier({ ...base, nowMs: day })).toEqual({
      essayTier: 50,
      reasons: ["standard"],
    });
    expect(resolveUnlockTier({ ...base, nowMs: night }).essayTier).toBe(150);
    expect(resolveUnlockTier({ ...base, nowMs: day, unlocksToday: 1 }).reasons).toContain(
      "repeat_day",
    );
    expect(
      resolveUnlockTier({ ...base, nowMs: day, unlocksThisSchedule: 1 }).reasons,
    ).toContain("repeat_schedule");
    expect(
      resolveUnlockTier({ ...base, nowMs: day, extensionsTamper: true, mode: "extensions_tamper" })
        .essayTier,
    ).toBe(150);
    expect(
      resolveUnlockTier({
        ...base,
        nowMs: day,
        proPlusSyncEnabled: true,
        offline: true,
      }).reasons,
    ).toContain("pro_plus_offline");
    expect(
      resolveUnlockTier({
        ...base,
        nowMs: day,
        proPlusSyncEnabled: false,
        offline: true,
      }).essayTier,
    ).toBe(50);
  });

  it("counts the 60 second cooldown only while the tab and window are focused", () => {
    const clock = { elapsedMs: 0, requiredMs: ACTIVE_FOCUS_COOLDOWN_MS };
    const focused = advanceActiveFocus(clock, 20_000, { tabVisible: true, windowFocused: true });
    const blurred = advanceActiveFocus(focused, 30_000, {
      tabVisible: false,
      windowFocused: false,
    });
    expect(ACTIVE_FOCUS_COOLDOWN_MS - blurred.elapsedMs).toBe(40_000);

    const now = Date.UTC(2026, 10, 19, 10, 0, 0);
    let state = reduceFocus(
      createFocusMachine({ tier: "pro", timeZone: UTC, nowMs: now }),
      { type: "start_ad_hoc", nowMs: now, durationMs: 60 * 60 * 1000 },
    ).state;
    state = reduceFocus(state, { type: "begin_unlock", nowMs: now }).state;
    expect(state.phase.kind).toBe("writing");
    if (state.phase.kind !== "writing") return;
    expect(state.phase.essayTier).toBe(50);
    state = reduceFocus(state, { type: "submit_essay", nowMs: now, accepted: false }).state;
    state = reduceFocus(state, { type: "submit_essay", nowMs: now, accepted: true }).state;
    state = reduceFocus(state, {
      type: "focus_tick",
      nowMs: now,
      deltaMs: 20_000,
      tabVisible: true,
      windowFocused: true,
    }).state;
    state = reduceFocus(state, {
      type: "focus_tick",
      nowMs: now,
      deltaMs: 30_000,
      tabVisible: true,
      windowFocused: false,
    }).state;
    expect(activeFocusRemainingMs(state)).toBe(40_000);
    expect(state.lock.releaseUntilMs).toBeNull();
    expect(
      reduceFocus(state, { type: "confirm_release", nowMs: now }).error,
    ).toEqual({ code: "not_ready" });

    state = reduceFocus(state, {
      type: "focus_tick",
      nowMs: now,
      deltaMs: 40_000,
      tabVisible: true,
      windowFocused: true,
    }).state;
    expect(state.phase.kind).toBe("confirm");
    const backedOut = reduceFocus(state, { type: "return_to_focus", nowMs: now });
    expect(backedOut.effects).toEqual([{ type: "impulse_resisted" }]);
    expect(backedOut.state.lock.releaseUntilMs).toBeNull();
  });

  it("releases for 10 minutes on confirm and escalates the next regular unlock", () => {
    const now = Date.UTC(2026, 10, 19, 10, 0, 0);
    let state = reduceFocus(
      createFocusMachine({ tier: "pro", timeZone: UTC, nowMs: now }),
      { type: "start_ad_hoc", nowMs: now, durationMs: 60 * 60 * 1000 },
    ).state;
    state = reduceFocus(state, { type: "begin_unlock", nowMs: now }).state;
    state = reduceFocus(state, { type: "submit_essay", nowMs: now, accepted: true }).state;
    state = reduceFocus(state, {
      type: "focus_tick",
      nowMs: now,
      deltaMs: ACTIVE_FOCUS_COOLDOWN_MS,
      tabVisible: true,
      windowFocused: true,
    }).state;
    const confirmed = reduceFocus(state, { type: "confirm_release", nowMs: now + 60_000 });
    expect(confirmed.state.lock.releaseUntilMs).toBe(now + 60_000 + TEMP_RELEASE_MS);
    expect(confirmed.state.lock.unlocksToday).toBe(1);
    expect(isFocusLocked(confirmed.state.lock, now + 60_000)).toBe(false);
    expect(
      isFocusLocked(confirmed.state.lock, now + 60_000 + TEMP_RELEASE_MS + 1),
    ).toBe(true);

    const later = now + 60_000 + TEMP_RELEASE_MS + 1_000;
    const again = reduceFocus(confirmed.state, { type: "begin_unlock", nowMs: later });
    expect(again.state.phase.kind).toBe("writing");
    if (again.state.phase.kind !== "writing") return;
    expect(again.state.phase.essayTier).toBe(150);
    expect(again.state.phase.reasons).toContain("repeat_day");
  });

  it("disables the synced pass offline, and still grants a local pass when sync is off", () => {
    const now = Date.UTC(2026, 10, 19, 10, 0, 0);
    const synced = createFocusMachine({
      tier: "pro",
      timeZone: UTC,
      nowMs: now,
      proPlusSyncEnabled: true,
      offline: true,
      absoluteUntilMs: now + 60 * 60 * 1000,
    });
    expect(emergencyPassAvailability({
      tier: "pro",
      passesRemaining: synced.lock.passesRemaining,
      proPlusSyncEnabled: true,
      offline: true,
    })).toEqual({ available: false, reason: "offline_synced" });
    const blocked = reduceFocus(synced, { type: "use_pass", nowMs: now });
    expect(blocked.error).toEqual({ code: "pass_unavailable", reason: "offline_synced" });
    expect(blocked.state.lock.passesRemaining).toBe(2);

    const local = createFocusMachine({
      tier: "pro",
      timeZone: UTC,
      nowMs: now,
      offline: true,
      absoluteUntilMs: now + 60 * 60 * 1000,
    });
    const used = reduceFocus(local, { type: "use_pass", nowMs: now });
    expect(used.error).toBeUndefined();
    expect(used.state.lock.passesRemaining).toBe(1);
    expect(used.state.lock.releaseUntilMs).toBe(now + TEMP_RELEASE_MS);
    expect(used.state.lock.unlocksToday).toBe(0);

    const free = createFocusMachine({ tier: "free", timeZone: UTC, nowMs: now });
    expect(reduceFocus(free, { type: "use_pass", nowMs: now }).error).toEqual({
      code: "pass_unavailable",
      reason: "free_tier",
    });
  });

  it("queues a synced offline regular unlock and catches up to a remote lock_until", () => {
    const now = Date.UTC(2026, 10, 19, 10, 0, 0);
    let state = createFocusMachine({
      tier: "pro_ai",
      timeZone: UTC,
      nowMs: now,
      proPlusSyncEnabled: true,
      offline: true,
      absoluteUntilMs: now + 60 * 60 * 1000,
    });
    state = reduceFocus(state, { type: "begin_unlock", nowMs: now }).state;
    expect(state.phase.kind).toBe("writing");
    if (state.phase.kind !== "writing") return;
    expect(state.phase.essayTier).toBe(150);
    state = reduceFocus(state, { type: "submit_essay", nowMs: now, accepted: true }).state;
    state = reduceFocus(state, {
      type: "focus_tick",
      nowMs: now,
      deltaMs: ACTIVE_FOCUS_COOLDOWN_MS,
      tabVisible: true,
      windowFocused: true,
    }).state;
    const confirmed = reduceFocus(state, { type: "confirm_release", nowMs: now });
    expect(confirmed.state.offlineQueue).toHaveLength(1);
    expect(confirmed.state.offlineQueue[0]).toMatchObject({
      date: "2026-11-19",
      essayTier: 150,
      mode: "regular",
    });
    expect(confirmed.effects.some((effect) => effect.type === "queue_unlock")).toBe(true);
    const drained = reduceFocus(
      { ...confirmed.state, offline: false },
      { type: "drain_offline_queue" },
    );
    expect(drained.state.offlineQueue).toEqual([]);
    expect(drained.effects).toHaveLength(1);

    const start = Date.UTC(2026, 10, 19, 8, 0, 0);
    const remoteUntil = start + 60 * 60 * 1000;
    const late = start + 20 * 60 * 1000;
    const caught = applyOfflineCatchUp(
      createFocusMachine({ tier: "pro", timeZone: UTC, nowMs: late }),
      { nowMs: late, remoteLockUntilMs: remoteUntil },
    );
    expect(caught.caughtUp).toBe(true);
    expect(caught.state.lock.lockUntilMs).toBe(remoteUntil);
    expect(remoteUntil - late).toBe(40 * 60 * 1000);

    const expired = applyOfflineCatchUp(
      createFocusMachine({ tier: "pro", timeZone: UTC, nowMs: start + 70 * 60 * 1000 }),
      { nowMs: start + 70 * 60 * 1000, remoteLockUntilMs: remoteUntil },
    );
    expect(expired.caughtUp).toBe(false);
    expect(expired.state.lock.lockUntilMs).toBeNull();
  });

  it("resets the daily counter at midnight, keeps the schedule counter, and refills passes each month", () => {
    const evening = Date.UTC(2026, 10, 19, 22, 10, 0);
    const weekday = zonedParts(evening, UTC).weekday;
    const next = zonedParts(Date.UTC(2026, 10, 20, 0, 10, 0), UTC).weekday;
    let state = createFocusMachine({
      tier: "pro",
      timeZone: UTC,
      nowMs: evening,
      lock: {
        schedules: [
          schedule({
            id: "late",
            weekday,
            weekdays: [weekday, next],
            start: "22:00",
            end: "08:00",
          }),
        ],
        unlocksThisSchedule: 1,
        unlocksToday: 1,
        passesRemaining: 2,
      },
    });
    expect(state.lock.unlocksThisSchedule).toBe(1);
    state = reduceFocus(state, { type: "tick", nowMs: Date.UTC(2026, 10, 20, 0, 10, 0) }).state;
    expect(state.lock.unlocksToday).toBe(0);
    expect(state.lock.unlocksThisSchedule).toBe(1);
    expect(state.lock.activeScheduleIds).toEqual(["late"]);

    const october = Date.UTC(2026, 9, 31, 12, 0, 0);
    const depleted = createFocusMachine({
      tier: "pro",
      timeZone: UTC,
      nowMs: october,
      lock: { passesRemaining: 0 },
    });
    const november = reduceFocus(depleted, {
      type: "tick",
      nowMs: Date.UTC(2026, 10, 1, 12, 0, 0),
    });
    expect(november.state.lock.passesRemaining).toBe(2);
    expect(november.state.passMonth).toBe("2026-11");
  });

  it("round-trips a zoned wall clock", () => {
    const parts = {
      year: 2026,
      month: 11,
      day: 19,
      hour: 23,
      minute: 15,
      second: 0,
    };
    const epoch = zonedToEpoch(parts, SHANGHAI);
    expect(zonedParts(epoch, SHANGHAI)).toMatchObject(parts);
  });
});
