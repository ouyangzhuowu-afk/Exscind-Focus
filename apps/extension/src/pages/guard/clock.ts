import { advanceActiveFocus } from "@aegis/core";

export interface GuardClock {
  elapsedMs: number;
  requiredMs: number;
  paused: boolean;
}

export interface GuardRunner {
  clock: GuardClock;
  lastMs: number;
  latch: boolean;
}

export function stepGuardClock(
  clock: GuardClock,
  deltaMs: number,
  visible: boolean,
  focused: boolean,
): GuardClock {
  const next = advanceActiveFocus(
    { elapsedMs: clock.elapsedMs, requiredMs: clock.requiredMs },
    deltaMs,
    { tabVisible: visible, windowFocused: focused },
  );
  return {
    elapsedMs: next.elapsedMs,
    requiredMs: next.requiredMs,
    paused: !visible || !focused,
  };
}

export function createGuardRunner(requiredMs: number, nowMs: number, elapsedMs = 0): GuardRunner {
  return {
    clock: { elapsedMs, requiredMs, paused: false },
    lastMs: nowMs,
    latch: false,
  };
}

/**
 * Inattentive frames set a latch so the first frame after a hidden gap
 * does not add the time spent away. 20s visible + 30s away leaves 40s.
 */
export function runGuardFrame(runner: GuardRunner, nowMs: number, attentive: boolean): GuardRunner {
  if (!attentive) {
    return {
      ...runner,
      lastMs: nowMs,
      latch: true,
      clock: { ...runner.clock, paused: true },
    };
  }
  if (runner.latch || runner.clock.paused) {
    return {
      ...runner,
      lastMs: nowMs,
      latch: false,
      clock: { ...runner.clock, paused: false },
    };
  }
  const delta = Math.max(0, nowMs - runner.lastMs);
  return {
    lastMs: nowMs,
    latch: false,
    clock: stepGuardClock(runner.clock, delta, true, true),
  };
}
