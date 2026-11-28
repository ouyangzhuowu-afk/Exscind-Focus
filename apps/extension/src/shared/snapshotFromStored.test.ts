import { describe, expect, it } from "vitest";
import { createPersisted, snapshotFromStored, toSnapshot } from "./model";

const NOW = 1_700_000_000_000;

describe("snapshotFromStored", () => {
  it("rebuilds the popup snapshot from a saved record", () => {
    const stored = createPersisted(NOW, "Asia/Shanghai");
    expect(snapshotFromStored(stored, NOW)).toEqual(toSnapshot(stored, NOW));
  });

  it("normalizes legacy 10-year intent sessions to manual-end snapshots", () => {
    const stored = createPersisted(NOW, "Asia/Shanghai");
    stored.intentSession = {
      id: "intent-1",
      goal: "数据库",
      startedAtMs: NOW - 60_000,
      endsAtMs: NOW - 60_000 + 10 * 365 * 24 * 60 * 60 * 1000,
      engine: "l1",
    };
    const snap = snapshotFromStored(stored, NOW);
    expect(snap?.intentActive).toBe(true);
    expect(snap?.intentStartedAtMs).toBe(NOW - 60_000);
    expect(snap?.intentEndsAtMs).toBeNull();
  });

  it("returns null when storage is empty or unreadable", () => {
    expect(snapshotFromStored(null, NOW)).toBeNull();
    expect(snapshotFromStored({ version: 2 }, NOW)).toBeNull();
    expect(snapshotFromStored({ version: 1 }, NOW)).toBeNull();
  });
});
