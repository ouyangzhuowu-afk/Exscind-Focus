import type { RulesManifest } from "@aegis/core";
import type { Env } from "../env";
import {
  CIRCUIT_UNIQUE_LIMIT,
  CIRCUIT_WINDOW_MS,
  DAY_MS,
  DEVICE_LIMIT,
  FEEDBACK_BURST_WINDOW_MS,
  UNBIND_LIMIT,
  UNBIND_WINDOW_MS,
  isUtcDate,
  utcDate,
} from "../domain/time";
import { newDeviceId, newFeedbackId } from "../domain/ids";
import { cloneManifest, seedManifest } from "../domain/manifest";
import { decideCnUpgrade, decideGlobalUpgrade } from "../domain/upgrade";
import type {
  ActivateDeviceResult,
  CircuitRecord,
  CnUpgradeResult,
  GlobalUpgradeResult,
  LicenseOffer,
  LicenseRecord,
  MaskedDeviceRecord,
  PauseRecord,
  RecordTempPauseResult,
  RecordUserFeedbackResult,
  RedeemMianbaoduoResult,
  Storage,
  TopUpRecord,
  UnbindDeviceResult,
} from "./types";

const MANIFEST_KEY = "rules:manifest";

interface LicenseRow {
  license_key: string;
  tier: LicenseRecord["tier"];
  region: LicenseRecord["region"];
  offer: LicenseOffer;
  activated_at_ms: number | null;
}

interface TopUpRow {
  code: string;
  region: "cn";
  redeemed: number;
  redeemed_by_license_key: string | null;
  redeemed_at_ms: number | null;
}

interface DeviceSqlRow {
  device_id: string;
  license_key: string;
  label: string;
  anonymous_device_hash: string;
  last_active_date: string;
  activated_at_ms: number;
  active: number;
}

function maskRow(row: DeviceSqlRow): MaskedDeviceRecord {
  const lastActiveDate = row.last_active_date;
  if (!isUtcDate(lastActiveDate)) {
    throw new Error("Device lastActiveDate must be YYYY-MM-DD");
  }
  return {
    deviceId: row.device_id,
    label: row.label,
    lastActiveDate,
  };
}

function licenseFromRow(row: LicenseRow): LicenseRecord {
  return {
    licenseKey: row.license_key,
    tier: row.tier,
    region: row.region,
    offer: row.offer,
    activatedAtMs: row.activated_at_ms,
  };
}

function topUpFromRow(row: TopUpRow): TopUpRecord {
  return {
    code: row.code,
    region: "cn",
    redeemed: row.redeemed === 1,
    redeemedByLicenseKey: row.redeemed_by_license_key,
    redeemedAtMs: row.redeemed_at_ms,
  };
}

function isManifest(value: unknown): value is RulesManifest {
  if (typeof value !== "object" || value === null) return false;
  const record = value as { schemaVersion?: unknown; version?: unknown; sites?: unknown };
  return record.schemaVersion === 1 && typeof record.version === "string" && Array.isArray(record.sites);
}

/**
 * KV holds the rules manifest. D1 holds licenses, devices, top-up codes,
 * pause buckets, and circuit breakers. Hashes never leave this adapter.
 */
export function createCloudflareStorage(env: Env): Storage {
  const db = env.DB;
  const kv = env.RULES_KV;

  return {
    async getManifest() {
      const stored = await kv.get(MANIFEST_KEY, "json");
      if (!isManifest(stored)) return cloneManifest(seedManifest);
      return cloneManifest(stored);
    },

    async putManifest(manifest) {
      await kv.put(MANIFEST_KEY, JSON.stringify(manifest));
    },

    async recordTempPause(input): Promise<RecordTempPauseResult> {
      const burst = await claimFeedbackBurst(db, input.ipHash, input.nowMs);
      if (!burst) return { ok: false, errorCode: "RATE_LIMITED" };
      const voted = await claimFeedbackVote(db, input.voterHash, input.nowMs);
      if (!voted) return { ok: false, errorCode: "RATE_LIMITED" };

      const since = input.nowMs - CIRCUIT_WINDOW_MS;
      const bucket = input.dayBucket.toLowerCase();
      await db
        .prepare(
          `INSERT INTO pause_buckets (rule_id, rule_version, day_bucket, recorded_at_ms)
           VALUES (?, ?, ?, ?)
           ON CONFLICT(rule_id, rule_version, day_bucket) DO UPDATE SET
             recorded_at_ms = CASE
               WHEN pause_buckets.recorded_at_ms < ? THEN excluded.recorded_at_ms
               ELSE pause_buckets.recorded_at_ms
             END`,
        )
        .bind(input.ruleId, input.ruleVersion, bucket, input.nowMs, since)
        .run();

      const counted = await db
        .prepare(
          `SELECT COUNT(DISTINCT day_bucket) AS unique_count
           FROM pause_buckets
           WHERE rule_id = ? AND rule_version = ? AND recorded_at_ms >= ?`,
        )
        .bind(input.ruleId, input.ruleVersion, since)
        .first<{ unique_count: number }>();
      const uniqueCount = Number(counted?.unique_count ?? 0);

      const existing = await db
        .prepare(
          `SELECT rule_id FROM circuit_breakers WHERE rule_id = ? AND rule_version = ?`,
        )
        .bind(input.ruleId, input.ruleVersion)
        .first<{ rule_id: string }>();

      let degraded = existing !== null;
      if (!degraded && uniqueCount >= CIRCUIT_UNIQUE_LIMIT) {
        await db
          .prepare(
            `INSERT INTO circuit_breakers (rule_id, rule_version, tripped_at_ms)
             VALUES (?, ?, ?)
             ON CONFLICT(rule_id, rule_version) DO NOTHING`,
          )
          .bind(input.ruleId, input.ruleVersion, input.nowMs)
          .run();
        degraded = true;
      }
      return { ok: true, uniqueCount, degraded };
    },

    async listDegraded() {
      const result = await db
        .prepare(
          `SELECT rule_id, rule_version, tripped_at_ms FROM circuit_breakers`,
        )
        .all<{ rule_id: string; rule_version: string; tripped_at_ms: number }>();
      const records: CircuitRecord[] = [];
      for (const row of result.results) {
        records.push({
          ruleId: row.rule_id,
          ruleVersion: row.rule_version,
          trippedAtMs: row.tripped_at_ms,
        });
      }
      return records;
    },

    async listPauseRecords() {
      const result = await db
        .prepare(
          `SELECT rule_id, rule_version, day_bucket, recorded_at_ms FROM pause_buckets`,
        )
        .all<{
          rule_id: string;
          rule_version: string;
          day_bucket: string;
          recorded_at_ms: number;
        }>();
      const records: PauseRecord[] = [];
      for (const row of result.results) {
        records.push({
          ruleId: row.rule_id,
          ruleVersion: row.rule_version,
          dayBucket: row.day_bucket,
          recordedAtMs: row.recorded_at_ms,
        });
      }
      return records;
    },

    async getLicense(licenseKey) {
      const row = await db
        .prepare(
          `SELECT license_key, tier, region, offer, activated_at_ms
           FROM licenses WHERE license_key = ?`,
        )
        .bind(licenseKey)
        .first<LicenseRow>();
      return row ? licenseFromRow(row) : null;
    },

    async putLicense(record) {
      await db
        .prepare(
          `INSERT INTO licenses (license_key, tier, region, offer, activated_at_ms)
           VALUES (?, ?, ?, ?, ?)
           ON CONFLICT(license_key) DO UPDATE SET
             tier = excluded.tier,
             region = excluded.region,
             offer = excluded.offer,
             activated_at_ms = excluded.activated_at_ms`,
        )
        .bind(
          record.licenseKey,
          record.tier,
          record.region,
          record.offer,
          record.activatedAtMs,
        )
        .run();
    },

    async getTopUp(code) {
      const row = await db
        .prepare(
          `SELECT code, region, redeemed, redeemed_by_license_key, redeemed_at_ms
           FROM top_up_codes WHERE code = ?`,
        )
        .bind(code)
        .first<TopUpRow>();
      return row ? topUpFromRow(row) : null;
    },

    async putTopUp(record) {
      await db
        .prepare(
          `INSERT INTO top_up_codes
             (code, region, redeemed, redeemed_by_license_key, redeemed_at_ms)
           VALUES (?, 'cn', ?, ?, ?)
           ON CONFLICT(code) DO UPDATE SET
             redeemed = excluded.redeemed,
             redeemed_by_license_key = excluded.redeemed_by_license_key,
             redeemed_at_ms = excluded.redeemed_at_ms`,
        )
        .bind(
          record.code,
          record.redeemed ? 1 : 0,
          record.redeemedByLicenseKey,
          record.redeemedAtMs,
        )
        .run();
    },

    async activateDevice(input) {
      const license = await db
        .prepare(
          `SELECT license_key, tier, region, offer, activated_at_ms
           FROM licenses WHERE license_key = ?`,
        )
        .bind(input.licenseKey)
        .first<LicenseRow>();
      if (!license || license.tier === "free") {
        return { ok: false, errorCode: "INVALID_LICENSE" };
      }
      const hash = input.anonymousDeviceHash.toLowerCase();
      const date = utcDate(input.nowMs);
      const existing = await db
        .prepare(
          `SELECT device_id, license_key, label, anonymous_device_hash,
                  last_active_date, activated_at_ms, active
           FROM devices
           WHERE license_key = ? AND anonymous_device_hash = ?`,
        )
        .bind(input.licenseKey, hash)
        .first<DeviceSqlRow>();

      if (existing && existing.active === 1) {
        await db
          .prepare(
            `UPDATE devices SET label = ?, last_active_date = ?
             WHERE device_id = ?`,
          )
          .bind(input.label, date, existing.device_id)
          .run();
        return {
          ok: true,
          device: maskRow({ ...existing, label: input.label, last_active_date: date }),
        };
      }

      const counted = await db
        .prepare(
          `SELECT COUNT(*) AS active_count FROM devices
           WHERE license_key = ? AND active = 1`,
        )
        .bind(input.licenseKey)
        .first<{ active_count: number }>();
      const activeCount = Number(counted?.active_count ?? 0);
      if (activeCount >= DEVICE_LIMIT) {
        return {
          ok: false,
          errorCode: "DEVICE_LIMIT_REACHED",
          devices: await listActiveDevices(db, input.licenseKey),
        };
      }

      if (existing) {
        const updated = await db
          .prepare(
            `UPDATE devices
             SET active = 1, label = ?, last_active_date = ?, activated_at_ms = ?
             WHERE device_id = ? AND active = 0
               AND (SELECT COUNT(*) FROM devices WHERE license_key = ? AND active = 1) < ?`,
          )
          .bind(
            input.label,
            date,
            input.nowMs,
            existing.device_id,
            input.licenseKey,
            DEVICE_LIMIT,
          )
          .run();
        if ((updated.meta.changes ?? 0) !== 1) {
          const limited: ActivateDeviceResult = {
            ok: false,
            errorCode: "DEVICE_LIMIT_REACHED",
            devices: await listActiveDevices(db, input.licenseKey),
          };
          return limited;
        }
        await db
          .prepare(
            `UPDATE licenses SET activated_at_ms = ?
             WHERE license_key = ? AND activated_at_ms IS NULL`,
          )
          .bind(input.nowMs, input.licenseKey)
          .run();
        return {
          ok: true,
          device: maskRow({
            ...existing,
            label: input.label,
            last_active_date: date,
            active: 1,
          }),
        };
      }

      const deviceId = newDeviceId();
      const inserted = await db
        .prepare(
          `INSERT INTO devices
             (device_id, license_key, region, label, anonymous_device_hash,
              last_active_date, activated_at_ms, active)
           SELECT ?, ?, ?, ?, ?, ?, ?, 1
           WHERE (
             SELECT COUNT(*) FROM devices WHERE license_key = ? AND active = 1
           ) < ?`,
        )
        .bind(
          deviceId,
          input.licenseKey,
          license.region,
          input.label,
          hash,
          date,
          input.nowMs,
          input.licenseKey,
          DEVICE_LIMIT,
        )
        .run();
      if ((inserted.meta.changes ?? 0) !== 1) {
        return {
          ok: false,
          errorCode: "DEVICE_LIMIT_REACHED",
          devices: await listActiveDevices(db, input.licenseKey),
        };
      }
      await db
        .prepare(
          `UPDATE licenses SET activated_at_ms = ?
           WHERE license_key = ? AND activated_at_ms IS NULL`,
        )
        .bind(input.nowMs, input.licenseKey)
        .run();
      return {
        ok: true,
        device: { deviceId, label: input.label, lastActiveDate: date },
      };
    },

    async unbindDevice(input) {
      const since = input.nowMs - UNBIND_WINDOW_MS;
      // The trigger devices_record_unbind inserts the quota row in this same
      // statement, so the next writer sees it before its own conditional update.
      const updated = await db
        .prepare(
          `UPDATE devices SET active = 0, unbound_at_ms = ?
           WHERE license_key = ? AND device_id = ? AND active = 1
             AND (SELECT COUNT(*) FROM unbind_events WHERE license_key = ? AND at_ms >= ?) < ?`,
        )
        .bind(
          input.nowMs,
          input.licenseKey,
          input.deviceId,
          input.licenseKey,
          since,
          UNBIND_LIMIT,
        )
        .run();
      // The quota trigger writes the event in this same statement. SQLite's
      // changes() counts the device row; a positive count means this unbind won.
      if ((updated.meta.changes ?? 0) > 0) {
        const after = await db
          .prepare(
            `SELECT COUNT(*) AS unbind_count FROM unbind_events
             WHERE license_key = ? AND at_ms >= ?`,
          )
          .bind(input.licenseKey, since)
          .first<{ unbind_count: number }>();
        const used = Number(after?.unbind_count ?? UNBIND_LIMIT);
        const remaining = Math.max(0, UNBIND_LIMIT - used);
        const result: UnbindDeviceResult = { ok: true, unbindsRemaining: remaining };
        return result;
      }
      const row = await db
        .prepare(
          `SELECT active FROM devices WHERE license_key = ? AND device_id = ?`,
        )
        .bind(input.licenseKey, input.deviceId)
        .first<{ active: number }>();
      if (!row || row.active !== 1) return { ok: false, errorCode: "UNKNOWN_DEVICE" };
      return { ok: false, errorCode: "UNBIND_QUOTA_EXCEEDED", unbindsRemaining: 0 };
    },

    async redeemCnTopUp(input) {
      const license = await thisLicense(db, input.licenseKey);
      const topUp = await thisTopUp(db, input.topUpCode);
      const decision = decideCnUpgrade(license, topUp);
      if (!decision.ok) return { ok: false, errorCode: decision.errorCode };

      const [spent, elevated] = await db.batch([
        db
          .prepare(
            `UPDATE top_up_codes
             SET redeemed = 1, redeemed_by_license_key = ?1, redeemed_at_ms = ?2
             WHERE code = ?3 AND redeemed = 0 AND region = 'cn'
               AND EXISTS (
                 SELECT 1 FROM licenses
                 WHERE license_key = ?1 AND tier = 'pro' AND region = 'cn'
                   AND activated_at_ms IS NOT NULL
               )`,
          )
          .bind(input.licenseKey, input.nowMs, input.topUpCode),
        db
          .prepare(
            `UPDATE licenses SET tier = 'pro_ai'
             WHERE license_key = ?1 AND tier = 'pro' AND region = 'cn'
               AND activated_at_ms IS NOT NULL
               AND EXISTS (
                 SELECT 1 FROM top_up_codes
                 WHERE code = ?2 AND redeemed = 1 AND redeemed_by_license_key = ?1
               )`,
          )
          .bind(input.licenseKey, input.topUpCode),
      ]);
      if ((spent?.meta.changes ?? 0) === 1 && (elevated?.meta.changes ?? 0) === 1) {
        const upgraded: CnUpgradeResult = { ok: true, tier: "pro_ai" };
        return upgraded;
      }
      const again = decideCnUpgrade(
        await thisLicense(db, input.licenseKey),
        await thisTopUp(db, input.topUpCode),
      );
      if (!again.ok) return { ok: false, errorCode: again.errorCode };
      return { ok: false, errorCode: "TOP_UP_ALREADY_REDEEMED" };
    },

    async upgradeGlobalLicense(licenseKey) {
      const current = await thisLicense(db, licenseKey);
      const decision = decideGlobalUpgrade(current);
      if (!decision.ok) return { ok: false, errorCode: decision.errorCode };
      if (decision.kind === "idempotent") {
        return { ok: true, tier: "pro_ai", idempotent: true };
      }
      const updated = await db
        .prepare(
          `UPDATE licenses SET tier = 'pro_ai'
           WHERE license_key = ? AND region = 'global' AND tier = 'pro'
             AND activated_at_ms IS NOT NULL`,
        )
        .bind(licenseKey)
        .run();
      if ((updated.meta.changes ?? 0) === 1) {
        const upgraded: GlobalUpgradeResult = {
          ok: true,
          tier: "pro_ai",
          idempotent: false,
        };
        return upgraded;
      }
      const again = decideGlobalUpgrade(await thisLicense(db, licenseKey));
      if (!again.ok) return again;
      if (again.kind === "idempotent") {
        return { ok: true, tier: "pro_ai", idempotent: true };
      }
      return { ok: false, errorCode: "LICENSE_NOT_ACTIVATED" };
    },

    async recordUserFeedback(input): Promise<RecordUserFeedbackResult> {
      const since = input.nowMs - 3_600_000;
      const counted = await db
        .prepare(
          `SELECT COUNT(*) AS cnt FROM user_feedback_reports
           WHERE ip_hash = ? AND created_at_ms > ?`,
        )
        .bind(input.ipHash, since)
        .first<{ cnt: number }>();
      if (Number(counted?.cnt ?? 0) >= 5) {
        return { ok: false, errorCode: "RATE_LIMITED" };
      }
      const id = newFeedbackId();
      await db
        .prepare(
          `INSERT INTO user_feedback_reports
             (id, kind, site, route, message, extension_version, client_surface, ip_hash, created_at_ms)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          id,
          input.kind,
          input.site,
          input.route,
          input.message,
          input.extensionVersion,
          input.clientSurface,
          input.ipHash,
          input.nowMs,
        )
        .run();
      return { ok: true, id };
    },

    async redeemMianbaoduoOrder(input): Promise<RedeemMianbaoduoResult> {
      const existing = await findMianbaoduoLicense(db, input.orderId);
      if (existing !== null) {
        return { ok: true, licenseKey: existing, idempotent: true };
      }

      for (let attempt = 0; attempt < 5; attempt += 1) {
        const candidate = await db
          .prepare(
            `SELECT license_key FROM licenses
             WHERE region = 'cn' AND tier = 'pro' AND activated_at_ms IS NULL
               AND NOT EXISTS (
                 SELECT 1 FROM mianbaoduo_orders
                 WHERE mianbaoduo_orders.license_key = licenses.license_key
               )
             ORDER BY rowid ASC
             LIMIT 1`,
          )
          .first<{ license_key: string }>();
        if (!candidate) {
          return { ok: false, errorCode: "OUT_OF_STOCK" };
        }
        try {
          const inserted = await db
            .prepare(
              `INSERT INTO mianbaoduo_orders
                 (order_id, license_key, amount_fen, product_name, redeemed_at_ms)
               VALUES (?, ?, ?, ?, ?)`,
            )
            .bind(
              input.orderId,
              candidate.license_key,
              input.amountFen,
              input.productName,
              input.nowMs,
            )
            .run();
          if ((inserted.meta.changes ?? 0) === 1) {
            return { ok: true, licenseKey: candidate.license_key, idempotent: false };
          }
        } catch {
          const raced = await findMianbaoduoLicense(db, input.orderId);
          if (raced !== null) {
            return { ok: true, licenseKey: raced, idempotent: true };
          }
        }
      }
      return { ok: false, errorCode: "OUT_OF_STOCK" };
    },
  };
}

async function findMianbaoduoLicense(db: D1Database, orderId: string): Promise<string | null> {
  const row = await db
    .prepare(`SELECT license_key FROM mianbaoduo_orders WHERE order_id = ?`)
    .bind(orderId)
    .first<{ license_key: string }>();
  return row?.license_key ?? null;
}

async function listActiveDevices(
  db: D1Database,
  licenseKey: string,
): Promise<MaskedDeviceRecord[]> {
  const listed = await db
    .prepare(
      `SELECT device_id, license_key, label, anonymous_device_hash,
              last_active_date, activated_at_ms, active
       FROM devices
       WHERE license_key = ? AND active = 1
       ORDER BY activated_at_ms ASC, device_id ASC`,
    )
    .bind(licenseKey)
    .all<DeviceSqlRow>();
  const devices: MaskedDeviceRecord[] = [];
  for (const row of listed.results) devices.push(maskRow(row));
  return devices;
}

/** True when this request owns the current 1-second window for the IP hash. */
async function claimFeedbackBurst(
  db: D1Database,
  ipHash: string,
  nowMs: number,
): Promise<boolean> {
  await db
    .prepare(`DELETE FROM feedback_ip_windows WHERE window_started_at_ms <= ?`)
    .bind(nowMs - DAY_MS)
    .run();
  const claimed = await db
    .prepare(
      `INSERT INTO feedback_ip_windows (ip_hash, window_started_at_ms)
       VALUES (?1, ?2)
       ON CONFLICT(ip_hash) DO UPDATE SET
         window_started_at_ms = excluded.window_started_at_ms
       WHERE ?2 - feedback_ip_windows.window_started_at_ms >= ?3`,
    )
    .bind(ipHash, nowMs, FEEDBACK_BURST_WINDOW_MS)
    .run();
  return (claimed.meta.changes ?? 0) === 1;
}

/** True when this daily voter hash has not already been counted. */
async function claimFeedbackVote(
  db: D1Database,
  voterHash: string,
  nowMs: number,
): Promise<boolean> {
  await db
    .prepare(`DELETE FROM feedback_votes WHERE recorded_at_ms <= ?`)
    .bind(nowMs - DAY_MS)
    .run();
  const claimed = await db
    .prepare(
      `INSERT INTO feedback_votes (voter_hash, recorded_at_ms)
       VALUES (?, ?)
       ON CONFLICT(voter_hash) DO NOTHING`,
    )
    .bind(voterHash, nowMs)
    .run();
  return (claimed.meta.changes ?? 0) === 1;
}

async function thisLicense(db: D1Database, licenseKey: string): Promise<LicenseRecord | null> {
  const row = await db
    .prepare(
      `SELECT license_key, tier, region, offer, activated_at_ms
       FROM licenses WHERE license_key = ?`,
    )
    .bind(licenseKey)
    .first<LicenseRow>();
  return row ? licenseFromRow(row) : null;
}

async function thisTopUp(db: D1Database, code: string): Promise<TopUpRecord | null> {
  const row = await db
    .prepare(
      `SELECT code, region, redeemed, redeemed_by_license_key, redeemed_at_ms
       FROM top_up_codes WHERE code = ?`,
    )
    .bind(code)
    .first<TopUpRow>();
  return row ? topUpFromRow(row) : null;
}
