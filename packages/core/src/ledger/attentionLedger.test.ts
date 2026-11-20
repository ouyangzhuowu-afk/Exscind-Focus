import { describe, expect, it } from "vitest";
import {
  createLedger,
  exportLedgerCsv,
  exportLedgerJson,
  recordLedger,
  retentionForTier,
  snapshotLedger,
  summarizeLedger,
} from "./attentionLedger";

function withFocus(date: string, minutes = 10) {
  return recordLedger(createLedger(), date, { focusMinutes: minutes });
}

describe("attention ledger", () => {
  it("keeps a running streak and spends one monthly exemption on a single missed day", () => {
    let ledger = createLedger();
    ledger = recordLedger(ledger, "2026-11-01", { focusMinutes: 10 });
    ledger = recordLedger(ledger, "2026-11-02", { focusMinutes: 10 });
    ledger = recordLedger(ledger, "2026-11-04", { focusMinutes: 12 });
    const onReturn = snapshotLedger(ledger, { retention: "lifetime", today: "2026-11-04" });
    expect(onReturn.streakDays).toBe(3);
    expect(onReturn.monthlyStreakExemptUsed).toBe(1);

    const stillAlive = snapshotLedger(ledger, { retention: "7d", today: "2026-11-05" });
    expect(stillAlive.streakDays).toBe(3);

    const lapsed = snapshotLedger(ledger, { retention: "lifetime", today: "2026-11-06" });
    expect(lapsed.streakDays).toBe(0);
    expect(lapsed.monthlyStreakExemptUsed).toBe(1);

    ledger = recordLedger(ledger, "2026-11-06", { focusMinutes: 5 });
    const reset = snapshotLedger(ledger, { retention: "lifetime", today: "2026-11-06" });
    expect(reset.streakDays).toBe(1);
  });

  it("does not spend the exemption on a larger gap, and starts fresh next month", () => {
    let ledger = createLedger();
    ledger = recordLedger(ledger, "2026-11-01", { focusMinutes: 10 });
    ledger = recordLedger(ledger, "2026-11-04", { focusMinutes: 10 });
    expect(snapshotLedger(ledger, { retention: "lifetime", today: "2026-11-04" })).toMatchObject({
      streakDays: 1,
      monthlyStreakExemptUsed: 0,
    });

    ledger = recordLedger(createLedger(), "2026-11-30", { focusMinutes: 10 });
    ledger = recordLedger(ledger, "2026-12-01", { focusMinutes: 10 });
    expect(snapshotLedger(ledger, { retention: "lifetime", today: "2026-12-01" })).toMatchObject({
      streakDays: 2,
      monthlyStreakExemptUsed: 0,
    });

    ledger = recordLedger(createLedger(), "2026-11-30", { focusMinutes: 10 });
    ledger = recordLedger(ledger, "2026-12-02", { focusMinutes: 10 });
    expect(snapshotLedger(ledger, { retention: "lifetime", today: "2026-12-02" })).toMatchObject({
      streakDays: 2,
      monthlyStreakExemptUsed: 1,
    });
  });

  it("counts a resisted impulse as a streak day and ignores visits alone", () => {
    const resisted = recordLedger(createLedger(), "2026-11-19", { impulseResistedCount: 1 });
    expect(snapshotLedger(resisted, { retention: "7d", today: "2026-11-19" }).streakDays).toBe(1);

    const visits = recordLedger(createLedger(), "2026-11-19", {
      purifiedVisits: 4,
      elementsHidden: 9,
      tempReleases: 1,
    });
    expect(snapshotLedger(visits, { retention: "7d", today: "2026-11-19" }).streakDays).toBe(0);
  });

  it("shows a rolling 7-day view on free and the full history on pro", () => {
    let ledger = createLedger();
    for (let day = 10; day <= 19; day += 1) {
      ledger = recordLedger(ledger, `2026-11-${String(day).padStart(2, "0")}`, {
        focusMinutes: day,
        purifiedVisits: 1,
      });
    }
    const free = snapshotLedger(ledger, {
      retention: retentionForTier("free"),
      today: "2026-11-19",
    });
    const pro = snapshotLedger(ledger, {
      retention: retentionForTier("pro_ai"),
      today: "2026-11-19",
    });
    expect(free.retention).toBe("7d");
    expect(free.days.map((day) => day.date)).toEqual([
      "2026-11-13",
      "2026-11-14",
      "2026-11-15",
      "2026-11-16",
      "2026-11-17",
      "2026-11-18",
      "2026-11-19",
    ]);
    expect(summarizeLedger(free).focusMinutes).toBe(13 + 14 + 15 + 16 + 17 + 18 + 19);
    expect(pro.retention).toBe("lifetime");
    expect(pro.days).toHaveLength(10);
    expect(free.streakDays).toBe(pro.streakDays);
    expect(retentionForTier("pro")).toBe("lifetime");
  });

  it("exports stable JSON and CSV", () => {
    const ledger = recordLedger(withFocus("2026-11-18", 30), "2026-11-19", {
      purifiedVisits: 2,
      elementsHidden: 5,
      focusMinutes: 40,
      impulseResistedCount: 1,
      tempReleases: 0,
    });
    const snapshot = snapshotLedger(ledger, { retention: "lifetime", today: "2026-11-19" });
    const json = exportLedgerJson(snapshot);
    const csv = exportLedgerCsv(snapshot);
    expect(json).toBe(exportLedgerJson(snapshot));
    expect(csv).toBe(exportLedgerCsv(snapshot));
    expect(json).toBe(
      JSON.stringify({
        days: [
          {
            date: "2026-11-18",
            purifiedVisits: 0,
            elementsHidden: 0,
            focusMinutes: 30,
            impulseResistedCount: 0,
            tempReleases: 0,
          },
          {
            date: "2026-11-19",
            purifiedVisits: 2,
            elementsHidden: 5,
            focusMinutes: 40,
            impulseResistedCount: 1,
            tempReleases: 0,
          },
        ],
        streakDays: 2,
        monthlyStreakExemptUsed: 0,
        retention: "lifetime",
      }),
    );
    expect(csv).toBe(
      [
        "date,purifiedVisits,elementsHidden,focusMinutes,impulseResistedCount,tempReleases",
        "2026-11-18,0,0,30,0,0",
        "2026-11-19,2,5,40,1,0",
      ].join("\n"),
    );
  });

  it("rejects an impossible calendar day", () => {
    expect(() => recordLedger(createLedger(), "2026-11-31", { focusMinutes: 1 })).toThrow(
      /Invalid ledger date/,
    );
  });
});
