import { effectiveTierForState, type Persisted } from "../shared/model";
import { isProTier } from "@aegis/core";
import { nextClockMs, nextScheduleEdgeMs } from "../shared/scheduleTime";

async function at(name: string, when: number | null, nowMs: number): Promise<void> {
  await chrome.alarms.clear(name);
  if (when !== null && when > nowMs) {
    await chrome.alarms.create(name, { when });
  }
}

/** Absolute chrome.alarms only. Repeating timers are not used in the service worker. */
export async function scheduleAlarms(state: Persisted, nowMs: number): Promise<void> {
  const zone = state.focus.timeZone;
  let nextPause: number | null = null;
  for (const pause of state.pauses) {
    if (pause.untilMs > nowMs && (nextPause === null || pause.untilMs < nextPause)) {
      nextPause = pause.untilMs;
    }
  }
  const tonight =
    state.settings.tonightLock && !isProTier(effectiveTierForState(state, nowMs))
      ? nextClockMs(nowMs, zone, 23, 0)
      : null;
  const paidRefreshMs =
    state.license.tier !== "free" && state.license.licenseKey.trim().length > 0
      ? nowMs +
        (state.license.expiresAtMs !== null && state.license.expiresAtMs !== undefined
          ? 24 * 60 * 60 * 1000
          : 14 * 24 * 60 * 60 * 1000)
      : null;
  await at("lock-until", state.focus.lock.lockUntilMs, nowMs);
  await at("release-until", state.focus.lock.releaseUntilMs, nowMs);
  await at("schedule-edge", nextScheduleEdgeMs(state.focus.lock.schedules, nowMs, zone), nowMs);
  await at("tonight", tonight, nowMs);
  await at("pause", nextPause, nowMs);
  await at("rules-refresh", nowMs + 6 * 60 * 60 * 1000, nowMs);
  await at("license-refresh", paidRefreshMs, nowMs);
}
