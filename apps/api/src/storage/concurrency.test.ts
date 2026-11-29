import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import type { D1Database, KVNamespace } from "@cloudflare/workers-types";
import {
  YOUTUBE_HOME_RULE_ID,
  YOUTUBE_HOME_RULE_V1,
  YOUTUBE_HOME_RULE_V2,
} from "../domain/manifest";
import { DAY_MS, FEEDBACK_BURST_WINDOW_MS } from "../domain/time";
import type { Env } from "../env";
import { KEYS, T0, dayBucket, deviceHash } from "../test/harness";
import { createCloudflareStorage } from "./cloudflare";
import { MemoryStorage } from "./memory";
import type { Storage } from "./types";

type SqlValue = null | number | bigint | string | Uint8Array;

function sqlValue(value: unknown): SqlValue {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "bigint" ||
    value instanceof Uint8Array
  ) {
    return value;
  }
  throw new Error("Unsupported SQL value");
}

class SqliteStatement {
  constructor(
    private readonly sqlite: DatabaseSync,
    private readonly sql: string,
    private readonly params: readonly SqlValue[] = [],
  ) {}

  bind(...params: unknown[]): SqliteStatement {
    return new SqliteStatement(this.sqlite, this.sql, params.map(sqlValue));
  }

  async first<T>(): Promise<T | null> {
    const row = this.sqlite.prepare(this.sql).get(...this.params);
    if (row === undefined || row === null) return null;
    return row as T;
  }

  runSync(): { meta: { changes: number } } {
    const result = this.sqlite.prepare(this.sql).run(...this.params);
    return { meta: { changes: Number(result.changes) } };
  }

  async run(): Promise<{ meta: { changes: number } }> {
    return this.runSync();
  }

  async all<T>(): Promise<{ results: T[] }> {
    return { results: this.sqlite.prepare(this.sql).all(...this.params) as T[] };
  }
}

function loadSchema(sqlite: DatabaseSync): void {
  const dir = new URL("../../migrations/", import.meta.url);
  sqlite.exec(readFileSync(new URL("0001_init.sql", dir), "utf8"));
  sqlite.exec(readFileSync(new URL("0002_feedback_guard.sql", dir), "utf8"));
  sqlite.exec(readFileSync(new URL("0003_user_feedback.sql", dir), "utf8"));
  sqlite.exec(readFileSync(new URL("0004_mianbaoduo_orders.sql", dir), "utf8"));
  sqlite.exec(readFileSync(new URL("0005_creem_and_license_lifecycle.sql", dir), "utf8"));
  sqlite.exec(readFileSync(new URL("0006_zpay_orders.sql", dir), "utf8"));
}

function createSqliteApi(): { storage: Storage; sqlite: DatabaseSync; dump: () => string } {
  const sqlite = new DatabaseSync(":memory:");
  loadSchema(sqlite);
  const database = {
    prepare(sql: string) {
      return new SqliteStatement(sqlite, sql);
    },
    async batch(statements: SqliteStatement[]) {
      const results = [];
      sqlite.exec("BEGIN");
      try {
        for (const stmt of statements) {
          results.push(stmt.runSync());
        }
        sqlite.exec("COMMIT");
      } catch (err) {
        sqlite.exec("ROLLBACK");
        throw err;
      }
      return results;
    },
  } as unknown as D1Database;
  const kv = {
    async get() {
      return null;
    },
    async put() {
      return undefined;
    },
  } as unknown as KVNamespace;
  const env = { DB: database, RULES_KV: kv } as Env;
  return {
    storage: createCloudflareStorage(env),
    sqlite,
    dump() {
      const tables = sqlite
        .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
        .all() as { name: string }[];
      return tables
        .map((table) => {
          const rows = sqlite.prepare(`SELECT * FROM "${table.name}"`).all();
          return `${table.name}:${JSON.stringify(rows)}`;
        })
        .join("\n");
    },
  };
}

async function seedTwoOpenSlots(storage: Storage): Promise<{
  inactiveHashes: readonly string[];
  activeIds: readonly string[];
}> {
  await storage.putLicense({
    licenseKey: KEYS.cnPro,
    tier: "pro",
    region: "cn",
    offer: "regular",
    activatedAtMs: null,
  });
  const ids: string[] = [];
  for (let index = 1; index <= 3; index += 1) {
    const created = await storage.activateDevice({
      licenseKey: KEYS.cnPro,
      anonymousDeviceHash: deviceHash(index),
      label: `D${index}`,
      nowMs: T0 + index,
    });
    if (!created.ok) throw new Error(created.errorCode);
    ids.push(created.device.deviceId);
  }
  const first = ids[0];
  const second = ids[1];
  const third = ids[2];
  if (!first || !second || !third) throw new Error("missing device");
  const unboundFirst = await storage.unbindDevice({
    licenseKey: KEYS.cnPro,
    deviceId: first,
    nowMs: T0 + 10,
  });
  const unboundSecond = await storage.unbindDevice({
    licenseKey: KEYS.cnPro,
    deviceId: second,
    nowMs: T0 + 11,
  });
  expect(unboundFirst).toEqual({ ok: true, unbindsRemaining: 2 });
  expect(unboundSecond).toEqual({ ok: true, unbindsRemaining: 1 });
  const fourth = await storage.activateDevice({
    licenseKey: KEYS.cnPro,
    anonymousDeviceHash: deviceHash(4),
    label: "D4",
    nowMs: T0 + 12,
  });
  if (!fourth.ok) throw new Error(fourth.errorCode);
  return {
    inactiveHashes: [deviceHash(1), deviceHash(2)],
    activeIds: [third, fourth.device.deviceId],
  };
}

describe("device limit and unbind quota under concurrent writes", () => {
  it.each(["memory", "d1"] as const)(
    "%s re-activation of two unbound devices stops at 3 active",
    async (kind) => {
      const backing = kind === "d1" ? createSqliteApi() : null;
      const storage = backing?.storage ?? new MemoryStorage();
      const seeded = await seedTwoOpenSlots(storage);
      const [left, right] = await Promise.all(
        seeded.inactiveHashes.map((hash, index) =>
          storage.activateDevice({
            licenseKey: KEYS.cnPro,
            anonymousDeviceHash: hash,
            label: `R${index}`,
            nowMs: T0 + 20,
          }),
        ),
      );
      if (!left || !right) throw new Error("missing result");
      const results = [left, right];
      expect(results.filter((result) => result.ok)).toHaveLength(1);
      const denied = results.find((result) => !result.ok);
      expect(denied).toMatchObject({ ok: false, errorCode: "DEVICE_LIMIT_REACHED" });
      if (denied && !denied.ok && denied.errorCode === "DEVICE_LIMIT_REACHED") {
        expect(denied.devices).toHaveLength(3);
      }
      if (storage instanceof MemoryStorage) {
        expect(storage.inspect().devices.filter((device) => device.active)).toHaveLength(3);
      }
      if (backing) {
        const active = backing.sqlite
          .prepare("SELECT COUNT(*) AS c FROM devices WHERE active = 1")
          .get() as { c: number };
        expect(Number(active.c)).toBe(3);
      }
    },
  );

  it.each(["memory", "d1"] as const)(
    "%s concurrent unbind stops at 3 events inside 30 days",
    async (kind) => {
      const backing = kind === "d1" ? createSqliteApi() : null;
      const storage = backing?.storage ?? new MemoryStorage();
      const seeded = await seedTwoOpenSlots(storage);
      const [left, right] = await Promise.all(
        seeded.activeIds.map((deviceId) =>
          storage.unbindDevice({
            licenseKey: KEYS.cnPro,
            deviceId,
            nowMs: T0 + 30,
          }),
        ),
      );
      if (!left || !right) throw new Error("missing result");
      const results = [left, right];
      expect(results.filter((result) => result.ok)).toHaveLength(1);
      expect(results.find((result) => result.ok)).toMatchObject({
        ok: true,
        unbindsRemaining: 0,
      });
      expect(results.find((result) => !result.ok)).toEqual({
        ok: false,
        errorCode: "UNBIND_QUOTA_EXCEEDED",
        unbindsRemaining: 0,
      });
      if (storage instanceof MemoryStorage) {
        expect(storage.inspect().unbindCount).toBe(3);
        expect(storage.inspect().devices.filter((device) => device.active)).toHaveLength(1);
      }
      if (backing) {
        const events = backing.sqlite
          .prepare("SELECT COUNT(*) AS c FROM unbind_events")
          .get() as { c: number };
        const active = backing.sqlite
          .prepare("SELECT COUNT(*) AS c FROM devices WHERE active = 1")
          .get() as { c: number };
        expect(Number(events.c)).toBe(3);
        expect(Number(active.c)).toBe(1);
      }
    },
  );
});

describe("D1 anonymous feedback guard", () => {
  it("lets one voter hash open only one day bucket", async () => {
    const { storage, dump } = createSqliteApi();
    const voterHash = "ab".repeat(32);
    let accepted = 0;
    for (let index = 1; index <= 10; index += 1) {
      const result = await storage.recordTempPause({
        ruleId: YOUTUBE_HOME_RULE_ID,
        ruleVersion: YOUTUBE_HOME_RULE_V1,
        dayBucket: dayBucket(index),
        nowMs: T0 + index * FEEDBACK_BURST_WINDOW_MS,
        voterHash,
        ipHash: "cd".repeat(32),
      });
      if (result.ok) accepted += 1;
      else expect(result.errorCode).toBe("RATE_LIMITED");
    }
    expect(accepted).toBe(1);
    expect(await storage.listPauseRecords()).toHaveLength(1);
    expect(await storage.listDegraded()).toEqual([]);
    const stored = dump();
    expect(stored).toContain(voterHash);
    expect(stored).not.toContain("203.0.113.9");
    expect(stored).not.toContain("client_ip");
  });

  it("trips the breaker only after ten distinct voter hashes", async () => {
    const { storage } = createSqliteApi();
    for (let index = 1; index <= 10; index += 1) {
      const result = await storage.recordTempPause({
        ruleId: YOUTUBE_HOME_RULE_ID,
        ruleVersion: YOUTUBE_HOME_RULE_V2,
        dayBucket: dayBucket(index),
        nowMs: T0 + index * FEEDBACK_BURST_WINDOW_MS,
        voterHash: index.toString(16).padStart(64, "e"),
        ipHash: index.toString(16).padStart(64, "f"),
      });
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.uniqueCount).toBe(index);
        expect(result.degraded).toBe(index === 10);
      }
    }
  });

  it("blocks a second rule from the same IP hash inside the short window", async () => {
    const { storage } = createSqliteApi();
    const ipHash = "12".repeat(32);
    const first = await storage.recordTempPause({
      ruleId: YOUTUBE_HOME_RULE_ID,
      ruleVersion: YOUTUBE_HOME_RULE_V1,
      dayBucket: dayBucket(1),
      nowMs: T0,
      voterHash: "34".repeat(32),
      ipHash,
    });
    const blocked = await storage.recordTempPause({
      ruleId: "bilibili.home",
      ruleVersion: "1.0.0",
      dayBucket: dayBucket(2),
      nowMs: T0,
      voterHash: "56".repeat(32),
      ipHash,
    });
    expect(first).toMatchObject({ ok: true, degraded: false });
    expect(blocked).toEqual({ ok: false, errorCode: "RATE_LIMITED" });
    expect((await storage.listPauseRecords()).map((row) => row.ruleId)).toEqual([
      YOUTUBE_HOME_RULE_ID,
    ]);

    const later = await storage.recordTempPause({
      ruleId: "bilibili.home",
      ruleVersion: "1.0.0",
      dayBucket: dayBucket(2),
      nowMs: T0 + FEEDBACK_BURST_WINDOW_MS,
      voterHash: "56".repeat(32),
      ipHash,
    });
    expect(later).toMatchObject({ ok: true, uniqueCount: 1, degraded: false });
  });

  it("issues exactly one license key under concurrent ZPAY fulfillment on D1", async () => {
    const { storage, sqlite } = createSqliteApi();
    const created = await storage.createZpayOrder({
      outTradeNo: "20261129120000123456789012",
      channel: "alipay",
      planCode: "pro_annual",
      amountFen: 5900,
      money: "59.00",
      productName: "Exscind 剔刃 Pro 年付（365天软件授权）",
      ipHash: "aa".repeat(32),
      nowMs: T0,
      expiresAtMs: T0 + 30 * 60 * 1000,
    });
    expect(created.ok).toBe(true);

    const [left, right] = await Promise.all([
      storage.fulfillZpayOrder({
        outTradeNo: "20261129120000123456789012",
        tradeNo: "zpay_001",
        licenseKey: "EXSCIND-CN-AAAA-BBBB-CCCC-DDDD",
        offer: "regular",
        expiresAtMs: T0 + 365 * DAY_MS,
        nowMs: T0 + 1000,
      }),
      storage.fulfillZpayOrder({
        outTradeNo: "20261129120000123456789012",
        tradeNo: "zpay_001",
        licenseKey: "EXSCIND-CN-EEEE-FFFF-GGGG-HHHH",
        offer: "regular",
        expiresAtMs: T0 + 365 * DAY_MS,
        nowMs: T0 + 1000,
      }),
    ]);

    expect(left.ok && right.ok).toBe(true);
    if (left.ok && right.ok) {
      expect(left.licenseKey).toBe(right.licenseKey);
      expect([left.idempotent, right.idempotent].sort()).toEqual([false, true]);
    }
    const licCount = sqlite.prepare("SELECT COUNT(*) AS c FROM licenses").get() as { c: number };
    expect(Number(licCount.c)).toBe(1);
  });
});
