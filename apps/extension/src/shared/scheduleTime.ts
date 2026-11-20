import type { FocusSchedule, Weekday } from "@aegis/core";
import { parseHm, zonedParts, zonedToEpoch } from "@aegis/core";

export function localTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

export function nextClockMs(
  nowMs: number,
  timeZone: string,
  hour: number,
  minute: number,
): number {
  const parts = zonedParts(nowMs, timeZone);
  const today = zonedToEpoch(
    {
      year: parts.year,
      month: parts.month,
      day: parts.day,
      hour,
      minute,
      second: 0,
    },
    timeZone,
  );
  if (today > nowMs) return today;
  const ahead = zonedParts(today + 26 * 60 * 60 * 1000, timeZone);
  return zonedToEpoch(
    {
      year: ahead.year,
      month: ahead.month,
      day: ahead.day,
      hour,
      minute,
      second: 0,
    },
    timeZone,
  );
}

export function nextScheduleEdgeMs(
  schedules: readonly FocusSchedule[],
  nowMs: number,
  timeZone: string,
): number | null {
  let best: number | null = null;
  for (let offset = 0; offset <= 8; offset += 1) {
    const parts = zonedParts(nowMs + offset * 86_400_000, timeZone);
    for (const schedule of schedules) {
      if (!schedule.enabled) continue;
      if (!schedule.weekdays.includes(parts.weekday)) continue;
      const start = parseHm(schedule.start);
      const end = parseHm(schedule.end);
      if (start === null || end === null) continue;
      const startMs = zonedToEpoch(
        {
          year: parts.year,
          month: parts.month,
          day: parts.day,
          hour: Math.floor(start / 60),
          minute: start % 60,
          second: 0,
        },
        timeZone,
      );
      const endMs = zonedToEpoch(
        {
          year: parts.year,
          month: parts.month,
          day: parts.day,
          hour: Math.floor(end / 60),
          minute: end % 60,
          second: 0,
        },
        timeZone,
      );
      for (const candidate of [startMs, endMs]) {
        if (candidate > nowMs && (best === null || candidate < best)) best = candidate;
      }
    }
  }
  return best;
}

export function tonightSchedule(id: string): FocusSchedule {
  const weekdays: Weekday[] = [0, 1, 2, 3, 4, 5, 6];
  return {
    id,
    weekdays,
    start: "23:00",
    end: "06:00",
    enabled: true,
  };
}

export const TONIGHT_SCHEDULE_ID = "tonight-2300";
