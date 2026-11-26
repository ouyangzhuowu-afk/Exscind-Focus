import { describe, expect, it } from "vitest";
import { createPersisted, snapshotFromStored, toSnapshot } from "./model";

const NOW = 1_700_000_000_000;

describe("snapshotFromStored", () => {
  it("rebuilds the popup snapshot from a saved record", () => {
    const stored = createPersisted(NOW, "Asia/Shanghai");
    expect(snapshotFromStored(stored, NOW)).toEqual(toSnapshot(stored, NOW));
  });

  it("returns null when storage is empty or unreadable", () => {
    expect(snapshotFromStored(null, NOW)).toBeNull();
    expect(snapshotFromStored({ version: 2 }, NOW)).toBeNull();
    expect(snapshotFromStored({ version: 1 }, NOW)).toBeNull();
  });
});
