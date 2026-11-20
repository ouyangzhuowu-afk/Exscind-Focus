import type {
  AttentionLedgerSnapshot,
  DailyLedgerEntry,
  LedgerRetention,
  LicenseTier,
} from "../contracts";

export interface AttentionLedger {
  readonly days: readonly DailyLedgerEntry[];
}

export interface LedgerDelta {
  readonly purifiedVisits?: number;
  readonly elementsHidden?: number;
  readonly focusMinutes?: number;
  readonly impulseResistedCount?: number;
  readonly tempReleases?: number;
}

export interface LedgerTotals {
  readonly purifiedVisits: number;
  readonly elementsHidden: number;
  readonly focusMinutes: number;
  readonly impulseResistedCount: number;
  readonly tempReleases: number;
  readonly streakDays: number;
  readonly days: number;
}

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const COUNTERS = [
  "purifiedVisits",
  "elementsHidden",
  "focusMinutes",
  "impulseResistedCount",
  "tempReleases",
] as const;

export function createLedger(
  days: readonly DailyLedgerEntry[] = [],
): AttentionLedger {
  const byDate = new Map<string, DailyLedgerEntry>();
  for (const day of days) {
    assertLedgerDate(day.date);
    byDate.set(day.date, { ...day });
  }
  return { days: [...byDate.values()].sort(compareDate) };
}

export function retentionForTier(tier: LicenseTier): LedgerRetention {
  return tier === "free" ? "7d" : "lifetime";
}

export function assertLedgerDate(date: string): void {
  const match = DATE_RE.exec(date);
  if (!match) throw new Error(`Invalid ledger date: ${date}`);
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = new Date(Date.UTC(year, month - 1, day));
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() !== month - 1 ||
    utc.getUTCDate() !== day
  ) {
    throw new Error(`Invalid ledger date: ${date}`);
  }
}

function compareDate(left: DailyLedgerEntry, right: DailyLedgerEntry): number {
  return left.date < right.date ? -1 : left.date > right.date ? 1 : 0;
}

function assertDelta(delta: LedgerDelta): void {
  for (const key of COUNTERS) {
    const value = delta[key];
    if (value === undefined) continue;
    if (!Number.isInteger(value) || value < 0) {
      throw new Error(`Ledger delta ${key} must be a non-negative integer`);
    }
  }
}

function emptyDay(date: string): DailyLedgerEntry {
  return {
    date,
    purifiedVisits: 0,
    elementsHidden: 0,
    focusMinutes: 0,
    impulseResistedCount: 0,
    tempReleases: 0,
  };
}

export function recordLedger(
  ledger: AttentionLedger,
  date: string,
  delta: LedgerDelta,
): AttentionLedger {
  assertLedgerDate(date);
  assertDelta(delta);
  const days = ledger.days.map((day) => ({ ...day }));
  const index = days.findIndex((day) => day.date === date);
  const base = index >= 0 ? days[index] : undefined;
  const current = base ?? emptyDay(date);
  const next: DailyLedgerEntry = {
    date,
    purifiedVisits: current.purifiedVisits + (delta.purifiedVisits ?? 0),
    elementsHidden: current.elementsHidden + (delta.elementsHidden ?? 0),
    focusMinutes: current.focusMinutes + (delta.focusMinutes ?? 0),
    impulseResistedCount:
      current.impulseResistedCount + (delta.impulseResistedCount ?? 0),
    tempReleases: current.tempReleases + (delta.tempReleases ?? 0),
  };
  if (index >= 0) days[index] = next;
  else days.push(next);
  days.sort(compareDate);
  return { days };
}

/** A day counts toward the streak when focus time or a resisted impulse was recorded. */
export function isStreakDay(day: DailyLedgerEntry): boolean {
  return day.focusMinutes > 0 || day.impulseResistedCount > 0;
}

function daysBetween(earlier: string, later: string): number {
  const toUtc = (iso: string) => {
    const [year, month, day] = iso.split("-").map(Number);
    return Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1);
  };
  return Math.round((toUtc(later) - toUtc(earlier)) / 86_400_000);
}

export function shiftLedgerDate(date: string, days: number): string {
  assertLedgerDate(date);
  const [year, month, day] = date.split("-").map(Number);
  const utc = new Date(Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1));
  utc.setUTCDate(utc.getUTCDate() + days);
  return utc.toISOString().slice(0, 10);
}

/**
 * Streak ending at `today`. One missed day per calendar month can be bridged.
 * The exemption is spent on the return date's month. A gap of more than one
 * day, or a second miss in the same month, starts the streak over. If the
 * latest active day is already more than one day behind `today`, the displayed
 * streak is 0.
 */
export function projectStreak(
  days: readonly DailyLedgerEntry[],
  today: string,
): { streakDays: number; monthlyStreakExemptUsed: number } {
  assertLedgerDate(today);
  const active = days
    .filter((day) => day.date <= today && isStreakDay(day))
    .map((day) => day.date)
    .sort();
  const usedByMonth = new Map<string, number>();
  let streak = 0;
  let last: string | null = null;

  for (const date of active) {
    const month = date.slice(0, 7);
    if (last === null) {
      streak = 1;
    } else {
      const gap = daysBetween(last, date);
      const used = usedByMonth.get(month) ?? 0;
      if (gap === 1) {
        streak += 1;
      } else if (gap === 2 && used < 1) {
        usedByMonth.set(month, 1);
        streak += 1;
      } else if (gap > 1) {
        streak = 1;
      }
    }
    last = date;
  }

  const todayMonth = today.slice(0, 7);
  const monthlyStreakExemptUsed = (usedByMonth.get(todayMonth) ?? 0) > 0 ? 1 : 0;
  if (last === null || daysBetween(last, today) > 1) {
    return { streakDays: 0, monthlyStreakExemptUsed };
  }
  return { streakDays: streak, monthlyStreakExemptUsed };
}

export function snapshotLedger(
  ledger: AttentionLedger,
  options: { readonly retention: LedgerRetention; readonly today: string },
): AttentionLedgerSnapshot {
  assertLedgerDate(options.today);
  const streak = projectStreak(ledger.days, options.today);
  const visible =
    options.retention === "lifetime"
      ? ledger.days
      : ledger.days.filter((day) => {
          const start = shiftLedgerDate(options.today, -6);
          return day.date >= start && day.date <= options.today;
        });
  return {
    days: visible.map((day) => ({ ...day })),
    streakDays: streak.streakDays,
    monthlyStreakExemptUsed: streak.monthlyStreakExemptUsed,
    retention: options.retention,
  };
}

export function summarizeLedger(snapshot: AttentionLedgerSnapshot): LedgerTotals {
  let purifiedVisits = 0;
  let elementsHidden = 0;
  let focusMinutes = 0;
  let impulseResistedCount = 0;
  let tempReleases = 0;
  for (const day of snapshot.days) {
    purifiedVisits += day.purifiedVisits;
    elementsHidden += day.elementsHidden;
    focusMinutes += day.focusMinutes;
    impulseResistedCount += day.impulseResistedCount;
    tempReleases += day.tempReleases;
  }
  return {
    purifiedVisits,
    elementsHidden,
    focusMinutes,
    impulseResistedCount,
    tempReleases,
    streakDays: snapshot.streakDays,
    days: snapshot.days.length,
  };
}

function exportDay(day: DailyLedgerEntry): DailyLedgerEntry {
  return {
    date: day.date,
    purifiedVisits: day.purifiedVisits,
    elementsHidden: day.elementsHidden,
    focusMinutes: day.focusMinutes,
    impulseResistedCount: day.impulseResistedCount,
    tempReleases: day.tempReleases,
  };
}

export function exportLedgerJson(snapshot: AttentionLedgerSnapshot): string {
  return JSON.stringify({
    days: snapshot.days.map(exportDay),
    streakDays: snapshot.streakDays,
    monthlyStreakExemptUsed: snapshot.monthlyStreakExemptUsed,
    retention: snapshot.retention,
  });
}

export function exportLedgerCsv(snapshot: AttentionLedgerSnapshot): string {
  const header =
    "date,purifiedVisits,elementsHidden,focusMinutes,impulseResistedCount,tempReleases";
  const lines = snapshot.days.map((day) =>
    [
      day.date,
      day.purifiedVisits,
      day.elementsHidden,
      day.focusMinutes,
      day.impulseResistedCount,
      day.tempReleases,
    ].join(","),
  );
  return [header, ...lines].join("\n");
}
