import type {
  EssayTier,
  FocusLockState,
  FocusSchedule,
  FocusUnlockMode,
  LicenseTier,
  Weekday,
} from "../contracts";

export const FREE_MAX_LOCK_MS = 60 * 60 * 1000;
export const FREE_COUNTDOWN_MS = 15 * 1000;
export const ACTIVE_FOCUS_COOLDOWN_MS = 60 * 1000;
export const TEMP_RELEASE_MS = 10 * 60 * 1000;
export const PAGE_PAUSE_MS = 15 * 60 * 1000;
export const PRO_MONTHLY_PASSES = 2;

const NIGHT_START_MINUTES = 23 * 60;
const NIGHT_END_MINUTES = 6 * 60;

const WEEKDAY_INDEX: Readonly<Record<string, Weekday>> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

const PREVIOUS_WEEKDAY: readonly Weekday[] = [6, 0, 1, 2, 3, 4, 5];

export interface ZonedParts {
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly weekday: Weekday;
  readonly hour: number;
  readonly minute: number;
  readonly second: number;
}

export type UnlockTierReason =
  | "standard"
  | "night"
  | "repeat_day"
  | "repeat_schedule"
  | "extensions_tamper"
  | "pro_plus_offline";

export interface UnlockTierDecision {
  readonly essayTier: EssayTier;
  readonly reasons: readonly UnlockTierReason[];
}

export interface UnlockTierInput {
  readonly nowMs: number;
  readonly timeZone: string;
  readonly unlocksToday: number;
  readonly unlocksThisSchedule: number;
  readonly extensionsTamper: boolean;
  readonly proPlusSyncEnabled: boolean;
  readonly offline: boolean;
  readonly mode: FocusUnlockMode;
}

export type PassBlockReason = "offline_synced" | "none_remaining" | "free_tier";

export interface PassAvailability {
  readonly available: boolean;
  readonly reason?: PassBlockReason;
}

export interface ScheduleWindow {
  readonly scheduleId: string;
  readonly startMs: number;
  readonly endMs: number;
}

export interface OfflineUnlockEvent {
  readonly id: string;
  readonly date: string;
  readonly scheduleIds: readonly string[];
  readonly atMs: number;
  readonly essayTier: EssayTier;
  readonly mode: "regular";
}

export type FocusPhase =
  | { readonly kind: "idle" }
  | { readonly kind: "free_countdown"; readonly elapsedMs: number }
  | {
      readonly kind: "writing";
      readonly essayTier: EssayTier;
      readonly reasons: readonly UnlockTierReason[];
    }
  | { readonly kind: "cooldown"; readonly elapsedMs: number }
  | { readonly kind: "confirm" };

export interface FocusMachineState {
  readonly tier: LicenseTier;
  readonly timeZone: string;
  readonly proPlusSyncEnabled: boolean;
  readonly offline: boolean;
  /** Absolute lock that is not derived from a local schedule. Includes catch-up. */
  readonly absoluteUntilMs: number | null;
  readonly lock: FocusLockState;
  readonly phase: FocusPhase;
  readonly unlockMode: FocusUnlockMode | null;
  readonly extensionsTamper: boolean;
  readonly passMonth: string;
  readonly countedDay: string;
  /** Schedule ids active on the previous projection. Used to reset the period counter. */
  readonly trackedScheduleIds: readonly string[];
  readonly offlineQueue: readonly OfflineUnlockEvent[];
  readonly offlineSeq: number;
}

export type FocusRejection =
  | { readonly code: "pro_required" }
  | { readonly code: "schedule_active"; readonly scheduleId: string }
  | { readonly code: "invalid_schedule" }
  | { readonly code: "invalid_duration" }
  | { readonly code: "not_found" }
  | { readonly code: "duplicate_schedule"; readonly scheduleId: string }
  | { readonly code: "pass_unavailable"; readonly reason: PassBlockReason }
  | { readonly code: "not_ready" }
  | { readonly code: "essay_rejected" };

export type FocusEffect =
  | { readonly type: "impulse_resisted" }
  | { readonly type: "temp_release" }
  | { readonly type: "pass_redeemed" }
  | { readonly type: "queue_unlock"; readonly event: OfflineUnlockEvent };

export type FocusCommand =
  | { readonly type: "tick"; readonly nowMs: number }
  | { readonly type: "start_ad_hoc"; readonly nowMs: number; readonly durationMs: number }
  | { readonly type: "add_schedule"; readonly nowMs: number; readonly schedule: FocusSchedule }
  | { readonly type: "update_schedule"; readonly nowMs: number; readonly schedule: FocusSchedule }
  | { readonly type: "delete_schedule"; readonly nowMs: number; readonly scheduleId: string }
  | { readonly type: "begin_unlock"; readonly nowMs: number; readonly extensionsTamper?: boolean }
  | { readonly type: "submit_essay"; readonly nowMs: number; readonly accepted: boolean }
  | {
      readonly type: "focus_tick";
      readonly nowMs: number;
      readonly deltaMs: number;
      readonly tabVisible: boolean;
      readonly windowFocused: boolean;
    }
  | { readonly type: "confirm_release"; readonly nowMs: number }
  | { readonly type: "return_to_focus"; readonly nowMs: number }
  | { readonly type: "use_pass"; readonly nowMs: number }
  | { readonly type: "catch_up"; readonly nowMs: number; readonly remoteLockUntilMs: number | null }
  | { readonly type: "set_connectivity"; readonly offline: boolean }
  | { readonly type: "drain_offline_queue" }
  | {
      readonly type: "sync_unlock_counts";
      readonly unlocksToday: number;
      readonly unlocksThisSchedule: number;
    };

export interface ReduceResult {
  readonly state: FocusMachineState;
  readonly effects: readonly FocusEffect[];
  readonly error?: FocusRejection;
}

export interface ActiveFocusClock {
  readonly elapsedMs: number;
  readonly requiredMs: number;
}

function pad(value: number, width: number): string {
  return String(value).padStart(width, "0");
}

export function formatLocalDate(parts: Pick<ZonedParts, "year" | "month" | "day">): string {
  return `${pad(parts.year, 4)}-${pad(parts.month, 2)}-${pad(parts.day, 2)}`;
}

export function formatMonth(parts: Pick<ZonedParts, "year" | "month">): string {
  return `${pad(parts.year, 4)}-${pad(parts.month, 2)}`;
}

export function isProTier(tier: LicenseTier): boolean {
  return tier === "pro" || tier === "pro_ai";
}

export function monthlyPassAllowance(tier: LicenseTier): number {
  return isProTier(tier) ? PRO_MONTHLY_PASSES : 0;
}

export function zonedParts(epochMs: number, timeZone: string): ZonedParts {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const parts = formatter.formatToParts(new Date(epochMs));
  const pick = (type: Intl.DateTimeFormatPartTypes): string => {
    const found = parts.find((part) => part.type === type);
    if (!found) throw new Error(`Missing date part ${type}`);
    return found.value;
  };
  const weekday = WEEKDAY_INDEX[pick("weekday")];
  if (weekday === undefined) throw new Error(`Unknown weekday ${pick("weekday")}`);
  let hour = Number(pick("hour"));
  if (hour === 24) hour = 0;
  return {
    year: Number(pick("year")),
    month: Number(pick("month")),
    day: Number(pick("day")),
    weekday,
    hour,
    minute: Number(pick("minute")),
    second: Number(pick("second")),
  };
}

function zoneOffsetMs(epochMs: number, timeZone: string): number {
  const parts = zonedParts(epochMs, timeZone);
  const asUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  );
  return asUtc - epochMs;
}

export function zonedToEpoch(
  parts: {
    readonly year: number;
    readonly month: number;
    readonly day: number;
    readonly hour: number;
    readonly minute: number;
    readonly second?: number;
  },
  timeZone: string,
): number {
  const desired = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second ?? 0,
  );
  let epoch = desired;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    epoch = desired - zoneOffsetMs(epoch, timeZone);
  }
  return epoch;
}

function shiftLocalDays(parts: ZonedParts, days: number, timeZone: string): ZonedParts {
  const noon = zonedToEpoch(
    {
      year: parts.year,
      month: parts.month,
      day: parts.day,
      hour: 12,
      minute: 0,
      second: 0,
    },
    timeZone,
  );
  return zonedParts(noon + days * 86_400_000, timeZone);
}

export function parseHm(value: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

function epochAtMinutes(
  day: Pick<ZonedParts, "year" | "month" | "day">,
  minutes: number,
  timeZone: string,
): number {
  return zonedToEpoch(
    {
      year: day.year,
      month: day.month,
      day: day.day,
      hour: Math.floor(minutes / 60),
      minute: minutes % 60,
      second: 0,
    },
    timeZone,
  );
}

export function isNightProtection(parts: Pick<ZonedParts, "hour" | "minute">): boolean {
  const minutes = parts.hour * 60 + parts.minute;
  return minutes >= NIGHT_START_MINUTES || minutes < NIGHT_END_MINUTES;
}

export function previousWeekday(day: Weekday): Weekday {
  const previous = PREVIOUS_WEEKDAY[day];
  if (previous === undefined) throw new Error(`Unknown weekday ${day}`);
  return previous;
}

function weekdaySelected(weekdays: readonly Weekday[], day: Weekday): boolean {
  return weekdays.includes(day);
}

export function activeWindows(
  schedules: readonly FocusSchedule[],
  nowMs: number,
  timeZone: string,
): ScheduleWindow[] {
  const local = zonedParts(nowMs, timeZone);
  const nowMinutes = local.hour * 60 + local.minute;
  const yesterday = previousWeekday(local.weekday);
  const yesterdayParts = shiftLocalDays(local, -1, timeZone);
  const tomorrowParts = shiftLocalDays(local, 1, timeZone);
  const windows: ScheduleWindow[] = [];

  for (const schedule of schedules) {
    if (!schedule.enabled) continue;
    const start = parseHm(schedule.start);
    const end = parseHm(schedule.end);
    if (start === null || end === null || start === end) continue;

    if (start < end) {
      const inside =
        weekdaySelected(schedule.weekdays, local.weekday) &&
        nowMinutes >= start &&
        nowMinutes < end;
      if (!inside) continue;
      windows.push({
        scheduleId: schedule.id,
        startMs: epochAtMinutes(local, start, timeZone),
        endMs: epochAtMinutes(local, end, timeZone),
      });
      continue;
    }

    const evening =
      weekdaySelected(schedule.weekdays, local.weekday) && nowMinutes >= start;
    const morning =
      weekdaySelected(schedule.weekdays, yesterday) && nowMinutes < end;
    if (!evening && !morning) continue;
    if (evening) {
      windows.push({
        scheduleId: schedule.id,
        startMs: epochAtMinutes(local, start, timeZone),
        endMs: epochAtMinutes(tomorrowParts, end, timeZone),
      });
      continue;
    }
    windows.push({
      scheduleId: schedule.id,
      startMs: epochAtMinutes(yesterdayParts, start, timeZone),
      endMs: epochAtMinutes(local, end, timeZone),
    });
  }

  return windows;
}

export function isFocusLocked(lock: FocusLockState, nowMs: number): boolean {
  if (lock.releaseUntilMs !== null && lock.releaseUntilMs > nowMs) return false;
  return lock.lockUntilMs !== null && lock.lockUntilMs > nowMs;
}

export function resolveUnlockTier(input: UnlockTierInput): UnlockTierDecision {
  const reasons: UnlockTierReason[] = [];
  if (input.extensionsTamper || input.mode === "extensions_tamper") {
    reasons.push("extensions_tamper");
  }
  if (input.proPlusSyncEnabled && input.offline && input.mode === "regular") {
    reasons.push("pro_plus_offline");
  }
  if (isNightProtection(zonedParts(input.nowMs, input.timeZone))) {
    reasons.push("night");
  }
  if (input.unlocksToday >= 1) reasons.push("repeat_day");
  if (input.unlocksThisSchedule >= 1) reasons.push("repeat_schedule");
  if (reasons.length === 0) {
    return { essayTier: 50, reasons: ["standard"] };
  }
  return { essayTier: 50, reasons };
}

export function emergencyPassAvailability(input: {
  readonly tier: LicenseTier;
  readonly passesRemaining: number;
  readonly proPlusSyncEnabled: boolean;
  readonly offline: boolean;
}): PassAvailability {
  if (!isProTier(input.tier)) return { available: false, reason: "free_tier" };
  if (input.proPlusSyncEnabled && input.offline) {
    return { available: false, reason: "offline_synced" };
  }
  if (input.passesRemaining <= 0) return { available: false, reason: "none_remaining" };
  return { available: true };
}

export function advanceActiveFocus(
  clock: ActiveFocusClock,
  deltaMs: number,
  attention: { readonly tabVisible: boolean; readonly windowFocused: boolean },
): ActiveFocusClock {
  if (deltaMs <= 0 || !attention.tabVisible || !attention.windowFocused) return clock;
  return {
    elapsedMs: Math.min(clock.requiredMs, clock.elapsedMs + deltaMs),
    requiredMs: clock.requiredMs,
  };
}

export function cooldownRemainingMs(clock: ActiveFocusClock): number {
  return Math.max(0, clock.requiredMs - clock.elapsedMs);
}

function maxFuture(values: readonly (number | null)[], nowMs: number): number | null {
  let best: number | null = null;
  for (const value of values) {
    if (value === null || value <= nowMs) continue;
    if (best === null || value > best) best = value;
  }
  return best;
}

function validateSchedule(schedule: FocusSchedule): boolean {
  if (!schedule.id.trim()) return false;
  if (schedule.weekdays.length === 0) return false;
  const seen = new Set<number>();
  for (const day of schedule.weekdays) {
    if (!Number.isInteger(day) || day < 0 || day > 6 || seen.has(day)) return false;
    seen.add(day);
  }
  const start = parseHm(schedule.start);
  const end = parseHm(schedule.end);
  return start !== null && end !== null && start !== end;
}

function withLock(state: FocusMachineState, lock: FocusLockState): FocusMachineState {
  return { ...state, lock };
}

function projectMachine(state: FocusMachineState, nowMs: number): FocusMachineState {
  const parts = zonedParts(nowMs, state.timeZone);
  const day = formatLocalDate(parts);
  const month = formatMonth(parts);
  let next = state;
  if (day !== state.countedDay) {
    next = withLock(next, { ...next.lock, unlocksToday: 0 });
    next = { ...next, countedDay: day };
  }
  if (month !== next.passMonth) {
    next = withLock(next, {
      ...next.lock,
      passesRemaining: monthlyPassAllowance(next.tier),
    });
    next = { ...next, passMonth: month };
  }

  const windows = activeWindows(next.lock.schedules, nowMs, next.timeZone);
  const activeIds = [...new Set(windows.map((window) => window.scheduleId))].sort();
  const continued =
    next.trackedScheduleIds.length > 0 &&
    next.trackedScheduleIds.some((id) => activeIds.includes(id));
  if (next.trackedScheduleIds.length > 0 && !continued) {
    next = withLock(next, { ...next.lock, unlocksThisSchedule: 0 });
  }

  const absolute =
    next.absoluteUntilMs !== null && next.absoluteUntilMs > nowMs
      ? next.absoluteUntilMs
      : null;
  const scheduleUntil = maxFuture(
    windows.map((window) => window.endMs),
    nowMs,
  );
  const lockUntilMs = maxFuture([absolute, scheduleUntil], nowMs);
  const releaseUntilMs =
    next.lock.releaseUntilMs !== null && next.lock.releaseUntilMs > nowMs
      ? next.lock.releaseUntilMs
      : null;

  return {
    ...next,
    absoluteUntilMs: absolute,
    trackedScheduleIds: activeIds,
    lock: {
      ...next.lock,
      lockUntilMs,
      releaseUntilMs,
      activeScheduleIds: activeIds,
    },
  };
}

function ok(state: FocusMachineState, effects: readonly FocusEffect[] = []): ReduceResult {
  return { state, effects };
}

function reject(state: FocusMachineState, error: FocusRejection): ReduceResult {
  return { state, effects: [], error };
}

function cloneSchedule(schedule: FocusSchedule): FocusSchedule {
  return {
    id: schedule.id,
    weekdays: [...schedule.weekdays],
    start: schedule.start,
    end: schedule.end,
    enabled: schedule.enabled,
  };
}

export function createFocusMachine(input: {
  readonly tier: LicenseTier;
  readonly timeZone: string;
  readonly nowMs: number;
  readonly proPlusSyncEnabled?: boolean;
  readonly offline?: boolean;
  readonly absoluteUntilMs?: number | null;
  readonly lock?: Partial<FocusLockState>;
}): FocusMachineState {
  const parts = zonedParts(input.nowMs, input.timeZone);
  const seeded: FocusMachineState = {
    tier: input.tier,
    timeZone: input.timeZone,
    proPlusSyncEnabled: input.proPlusSyncEnabled ?? false,
    offline: input.offline ?? false,
    absoluteUntilMs: input.absoluteUntilMs ?? null,
    lock: {
      lockUntilMs: input.lock?.lockUntilMs ?? null,
      releaseUntilMs: input.lock?.releaseUntilMs ?? null,
      schedules: (input.lock?.schedules ?? []).map(cloneSchedule),
      activeScheduleIds: [],
      passesRemaining:
        input.lock?.passesRemaining ?? monthlyPassAllowance(input.tier),
      unlocksToday: input.lock?.unlocksToday ?? 0,
      unlocksThisSchedule: input.lock?.unlocksThisSchedule ?? 0,
    },
    phase: { kind: "idle" },
    unlockMode: null,
    extensionsTamper: false,
    passMonth: formatMonth(parts),
    countedDay: formatLocalDate(parts),
    trackedScheduleIds: [],
    offlineQueue: [],
    offlineSeq: 0,
  };
  return projectMachine(seeded, input.nowMs);
}

export function activeFocusRemainingMs(state: FocusMachineState): number {
  if (state.phase.kind === "cooldown") {
    return Math.max(0, ACTIVE_FOCUS_COOLDOWN_MS - state.phase.elapsedMs);
  }
  if (state.phase.kind === "free_countdown") {
    return Math.max(0, FREE_COUNTDOWN_MS - state.phase.elapsedMs);
  }
  return 0;
}

function queueOfflineUnlock(state: FocusMachineState, nowMs: number): {
  readonly state: FocusMachineState;
  readonly event: OfflineUnlockEvent;
} {
  const parts = zonedParts(nowMs, state.timeZone);
  const event: OfflineUnlockEvent = {
    id: `offline-${nowMs}-${state.offlineSeq}`,
    date: formatLocalDate(parts),
    scheduleIds: [...state.lock.activeScheduleIds],
    atMs: nowMs,
    essayTier: 50,
    mode: "regular",
  };
  return {
    state: {
      ...state,
      offlineSeq: state.offlineSeq + 1,
      offlineQueue: [...state.offlineQueue, event],
    },
    event,
  };
}

export function reduceFocus(
  state: FocusMachineState,
  command: FocusCommand,
): ReduceResult {
  switch (command.type) {
    case "set_connectivity":
      return ok({ ...state, offline: command.offline });
    case "drain_offline_queue": {
      const effects: FocusEffect[] = state.offlineQueue.map((event) => ({
        type: "queue_unlock",
        event,
      }));
      return ok({ ...state, offlineQueue: [] }, effects);
    }
    case "sync_unlock_counts":
      return ok(
        withLock(state, {
          ...state.lock,
          unlocksToday: command.unlocksToday,
          unlocksThisSchedule: command.unlocksThisSchedule,
        }),
      );
    case "tick":
      return ok(projectMachine(state, command.nowMs));
    case "start_ad_hoc": {
      const projected = projectMachine(state, command.nowMs);
      if (!Number.isFinite(command.durationMs) || command.durationMs <= 0) {
        return reject(projected, { code: "invalid_duration" });
      }
      const duration = isProTier(projected.tier)
        ? command.durationMs
        : Math.min(command.durationMs, FREE_MAX_LOCK_MS);
      const until = command.nowMs + duration;
      const absolute =
        projected.absoluteUntilMs !== null && projected.absoluteUntilMs > until
          ? projected.absoluteUntilMs
          : until;
      return ok(projectMachine({ ...projected, absoluteUntilMs: absolute }, command.nowMs));
    }
    case "add_schedule": {
      const projected = projectMachine(state, command.nowMs);
      if (!isProTier(projected.tier)) return reject(projected, { code: "pro_required" });
      if (!validateSchedule(command.schedule)) {
        return reject(projected, { code: "invalid_schedule" });
      }
      if (projected.lock.schedules.some((item) => item.id === command.schedule.id)) {
        return reject(projected, {
          code: "duplicate_schedule",
          scheduleId: command.schedule.id,
        });
      }
      return ok(
        projectMachine(
          withLock(projected, {
            ...projected.lock,
            schedules: [...projected.lock.schedules, cloneSchedule(command.schedule)],
          }),
          command.nowMs,
        ),
      );
    }
    case "update_schedule": {
      const projected = projectMachine(state, command.nowMs);
      if (!isProTier(projected.tier)) return reject(projected, { code: "pro_required" });
      const index = projected.lock.schedules.findIndex(
        (item) => item.id === command.schedule.id,
      );
      if (index < 0) return reject(projected, { code: "not_found" });
      if (projected.lock.activeScheduleIds.includes(command.schedule.id)) {
        return reject(projected, {
          code: "schedule_active",
          scheduleId: command.schedule.id,
        });
      }
      if (!validateSchedule(command.schedule)) {
        return reject(projected, { code: "invalid_schedule" });
      }
      const schedules = projected.lock.schedules.map((item, itemIndex) =>
        itemIndex === index ? cloneSchedule(command.schedule) : item,
      );
      return ok(
        projectMachine(withLock(projected, { ...projected.lock, schedules }), command.nowMs),
      );
    }
    case "delete_schedule": {
      const projected = projectMachine(state, command.nowMs);
      if (!isProTier(projected.tier)) return reject(projected, { code: "pro_required" });
      if (!projected.lock.schedules.some((item) => item.id === command.scheduleId)) {
        return reject(projected, { code: "not_found" });
      }
      if (projected.lock.activeScheduleIds.includes(command.scheduleId)) {
        return reject(projected, {
          code: "schedule_active",
          scheduleId: command.scheduleId,
        });
      }
      return ok(
        projectMachine(
          withLock(projected, {
            ...projected.lock,
            schedules: projected.lock.schedules.filter(
              (item) => item.id !== command.scheduleId,
            ),
          }),
          command.nowMs,
        ),
      );
    }
    case "begin_unlock": {
      const projected = projectMachine(state, command.nowMs);
      const tamper = command.extensionsTamper === true;
      if (!isFocusLocked(projected.lock, command.nowMs) && !tamper) {
        return reject(projected, { code: "not_ready" });
      }
      const mode: FocusUnlockMode = tamper
        ? "extensions_tamper"
        : projected.tier === "free"
          ? "free_countdown"
          : "regular";
      if (mode === "free_countdown") {
        return ok({
          ...projected,
          unlockMode: mode,
          extensionsTamper: false,
          phase: { kind: "free_countdown", elapsedMs: 0 },
        });
      }
      const decision = resolveUnlockTier({
        nowMs: command.nowMs,
        timeZone: projected.timeZone,
        unlocksToday: projected.lock.unlocksToday,
        unlocksThisSchedule: projected.lock.unlocksThisSchedule,
        extensionsTamper: tamper,
        proPlusSyncEnabled: projected.proPlusSyncEnabled,
        offline: projected.offline,
        mode,
      });
      return ok({
        ...projected,
        unlockMode: mode,
        extensionsTamper: tamper,
        phase: {
          kind: "writing",
          essayTier: decision.essayTier,
          reasons: decision.reasons,
        },
      });
    }
    case "submit_essay": {
      const projected = projectMachine(state, command.nowMs);
      if (projected.phase.kind !== "writing") return reject(projected, { code: "not_ready" });
      if (!command.accepted) return reject(projected, { code: "essay_rejected" });
      return ok({ ...projected, phase: { kind: "cooldown", elapsedMs: 0 } });
    }
    case "focus_tick": {
      const projected = projectMachine(state, command.nowMs);
      if (projected.phase.kind === "free_countdown") {
        const elapsed = projected.phase.elapsedMs + Math.max(0, command.deltaMs);
        if (elapsed < FREE_COUNTDOWN_MS) {
          return ok({ ...projected, phase: { kind: "free_countdown", elapsedMs: elapsed } });
        }
        return ok(projectMachine({ ...projected, absoluteUntilMs: null, phase: { kind: "idle" } }, command.nowMs));
      }
      if (projected.phase.kind !== "cooldown") return ok(projected);
      const clock = advanceActiveFocus(
        { elapsedMs: projected.phase.elapsedMs, requiredMs: ACTIVE_FOCUS_COOLDOWN_MS },
        command.deltaMs,
        { tabVisible: command.tabVisible, windowFocused: command.windowFocused },
      );
      if (clock.elapsedMs >= ACTIVE_FOCUS_COOLDOWN_MS) {
        return ok({ ...projected, phase: { kind: "confirm" } });
      }
      return ok({ ...projected, phase: { kind: "cooldown", elapsedMs: clock.elapsedMs } });
    }
    case "confirm_release": {
      const projected = projectMachine(state, command.nowMs);
      if (projected.phase.kind !== "confirm") return reject(projected, { code: "not_ready" });
      const countsEssay =
        projected.unlockMode === "regular" || projected.unlockMode === "extensions_tamper";
      let next = withLock(projected, {
        ...projected.lock,
        releaseUntilMs: command.nowMs + TEMP_RELEASE_MS,
        unlocksToday: projected.lock.unlocksToday + (countsEssay ? 1 : 0),
        unlocksThisSchedule:
          projected.lock.unlocksThisSchedule +
          (countsEssay && projected.lock.activeScheduleIds.length > 0 ? 1 : 0),
      });
      next = { ...next, phase: { kind: "idle" }, extensionsTamper: false };
      const effects: FocusEffect[] = [{ type: "temp_release" }];
      if (
        projected.unlockMode === "regular" &&
        projected.proPlusSyncEnabled &&
        projected.offline
      ) {
        const queued = queueOfflineUnlock(next, command.nowMs);
        next = queued.state;
        effects.push({ type: "queue_unlock", event: queued.event });
      }
      return ok(next, effects);
    }
    case "return_to_focus": {
      const projected = projectMachine(state, command.nowMs);
      if (projected.phase.kind === "idle") return reject(projected, { code: "not_ready" });
      return ok(
        { ...projected, phase: { kind: "idle" }, extensionsTamper: false },
        [{ type: "impulse_resisted" }],
      );
    }
    case "use_pass": {
      const projected = projectMachine(state, command.nowMs);
      const availability = emergencyPassAvailability({
        tier: projected.tier,
        passesRemaining: projected.lock.passesRemaining,
        proPlusSyncEnabled: projected.proPlusSyncEnabled,
        offline: projected.offline,
      });
      if (!availability.available) {
        const reason = availability.reason ?? "none_remaining";
        return reject(projected, { code: "pass_unavailable", reason });
      }
      return ok(
        {
          ...withLock(projected, {
            ...projected.lock,
            passesRemaining: projected.lock.passesRemaining - 1,
            releaseUntilMs: command.nowMs + TEMP_RELEASE_MS,
          }),
          phase: { kind: "idle" },
        },
        [{ type: "pass_redeemed" }, { type: "temp_release" }],
      );
    }
    case "catch_up": {
      const projected = projectMachine(state, command.nowMs);
      const remote = command.remoteLockUntilMs;
      if (remote === null || remote <= command.nowMs) return ok(projected);
      const absolute =
        projected.absoluteUntilMs !== null && projected.absoluteUntilMs > remote
          ? projected.absoluteUntilMs
          : remote;
      return ok(projectMachine({ ...projected, absoluteUntilMs: absolute }, command.nowMs));
    }
    default: {
      const unexpected: never = command;
      throw new Error(`Unknown focus command: ${JSON.stringify(unexpected)}`);
    }
  }
}

export function applyOfflineCatchUp(
  state: FocusMachineState,
  input: { readonly nowMs: number; readonly remoteLockUntilMs: number | null },
): { readonly state: FocusMachineState; readonly caughtUp: boolean } {
  if (input.remoteLockUntilMs === null || input.remoteLockUntilMs <= input.nowMs) {
    return { state: projectMachine(state, input.nowMs), caughtUp: false };
  }
  const reduced = reduceFocus(state, {
    type: "catch_up",
    nowMs: input.nowMs,
    remoteLockUntilMs: input.remoteLockUntilMs,
  });
  return { state: reduced.state, caughtUp: true };
}
