import type { LicensePlanCode, RulesManifest } from "@aegis/core";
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
import { decideCnUpgrade } from "../domain/upgrade";
import {
  ZPAY_CHECKOUT_LIMIT_PER_WINDOW,
  ZPAY_CHECKOUT_WINDOW_MS,
} from "../domain/zpay";
import type {
  ActivateDeviceResult,
  CircuitRecord,
  CnUpgradeResult,
  CreateZpayOrderResult,
  CreemOrderRecord,
  FulfillZpayOrderResult,
  LicenseOffer,
  LicenseRecord,
  LicenseSource,
  LicenseStatusResult,
  MaskedDeviceRecord,
  PauseRecord,
  RecordTempPauseResult,
  RecordUserFeedbackResult,
  Storage,
  TopUpRecord,
  UnbindDeviceResult,
  ZpayOrderRecord,
} from "./types";

const MANIFEST_KEY = "rules:manifest";

interface LicenseRow {
  license_key: string;
  tier: LicenseRecord["tier"];
  region: LicenseRecord["region"];
  offer: LicenseOffer;
  activated_at_ms: number | null;
  plan_code: LicensePlanCode;
  expires_at_ms: number | null;
  revoked_at_ms: number | null;
  source: LicenseSource;
}

interface CreemOrderSqlRow {
  order_id: string;
  checkout_id: string;
  subscription_id: string | null;
  product_id: string;
  plan_code: LicensePlanCode;
  license_key: string;
  status: CreemOrderRecord["status"];
  created_at_ms: number;
  updated_at_ms: number;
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
    planCode: row.plan_code ?? "pro_lifetime_early",
    expiresAtMs: row.expires_at_ms ?? null,
    revokedAtMs: row.revoked_at_ms ?? null,
    source: row.source ?? "manual",
  };
}

function creemOrderFromRow(row: CreemOrderSqlRow): CreemOrderRecord {
  return {
    orderId: row.order_id,
    checkoutId: row.checkout_id,
    subscriptionId: row.subscription_id,
    productId: row.product_id,
    planCode: row.plan_code,
    licenseKey: row.license_key,
    status: row.status,
    createdAtMs: row.created_at_ms,
    updatedAtMs: row.updated_at_ms,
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

interface ZpayOrderSqlRow {
  out_trade_no: string;
  trade_no: string | null;
  channel: ZpayOrderRecord["channel"];
  plan_code: LicensePlanCode;
  amount_fen: number;
  money: string;
  product_name: string;
  status: ZpayOrderRecord["status"];
  issued_license_key: string | null;
  created_at_ms: number;
  paid_at_ms: number | null;
  expires_at_ms: number;
}

function zpayOrderFromRow(row: ZpayOrderSqlRow): ZpayOrderRecord {
  return {
    outTradeNo: row.out_trade_no,
    tradeNo: row.trade_no,
    channel: row.channel,
    planCode: row.plan_code,
    amountFen: row.amount_fen,
    money: row.money,
    productName: row.product_name,
    status: row.status,
    issuedLicenseKey: row.issued_license_key,
    createdAtMs: row.created_at_ms,
    paidAtMs: row.paid_at_ms,
    expiresAtMs: row.expires_at_ms,
  };
}

/**
 * KV holds the rules manifest. D1 holds licenses, devices, top-up codes,
 * pause buckets, circuit breakers, and Creem/ZPAY order records.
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
      return thisLicense(db, licenseKey);
    },

    async putLicense(record) {
      await db
        .prepare(
          `INSERT INTO licenses
             (license_key, tier, region, offer, activated_at_ms, plan_code, expires_at_ms, revoked_at_ms, source)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(license_key) DO UPDATE SET
             tier = excluded.tier,
             region = excluded.region,
             offer = excluded.offer,
             activated_at_ms = excluded.activated_at_ms,
             plan_code = excluded.plan_code,
             expires_at_ms = excluded.expires_at_ms,
             revoked_at_ms = excluded.revoked_at_ms,
             source = excluded.source`,
        )
        .bind(
          record.licenseKey,
          record.tier,
          record.region,
          record.offer,
          record.activatedAtMs,
          record.planCode ?? "pro_lifetime_early",
          record.expiresAtMs ?? null,
          record.revokedAtMs ?? null,
          record.source ?? "manual",
        )
        .run();
    },

    async getTopUp(code) {
      return thisTopUp(db, code);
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
          `SELECT license_key, tier, region, offer, activated_at_ms, plan_code, expires_at_ms, revoked_at_ms, source
           FROM licenses WHERE license_key = ?`,
        )
        .bind(input.licenseKey)
        .first<LicenseRow>();
      if (!license || license.tier === "free") {
        return { ok: false, errorCode: "INVALID_LICENSE" };
      }
      if (license.revoked_at_ms !== null) {
        return { ok: false, errorCode: "LICENSE_REVOKED" };
      }
      if (license.expires_at_ms !== null && input.nowMs >= license.expires_at_ms) {
        return { ok: false, errorCode: "LICENSE_EXPIRED" };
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

    async getLicenseStatus(input): Promise<LicenseStatusResult> {
      const license = await thisLicense(db, input.licenseKey);
      if (!license || license.tier === "free") {
        return { ok: false, errorCode: "INVALID_LICENSE" };
      }
      if (license.region !== input.region) {
        return { ok: false, errorCode: "REGION_MISMATCH" };
      }
      const hash = input.anonymousDeviceHash.toLowerCase();
      const activeDevice = await db
        .prepare(
          `SELECT device_id FROM devices
           WHERE license_key = ? AND anonymous_device_hash = ? AND active = 1`,
        )
        .bind(input.licenseKey, hash)
        .first<{ device_id: string }>();
      const revoked = (license.revokedAtMs ?? null) !== null;
      const expiresAtMs = license.expiresAtMs ?? null;
      const valid = !revoked && (expiresAtMs === null || input.nowMs < expiresAtMs);
      return {
        ok: true,
        valid,
        tier: license.tier,
        region: license.region,
        planCode: license.planCode ?? "pro_lifetime_early",
        expiresAtMs,
        revoked,
        deviceActive: activeDevice !== null,
      };
    },

    async unbindDevice(input) {
      const since = input.nowMs - UNBIND_WINDOW_MS;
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

    async createZpayOrder(input): Promise<CreateZpayOrderResult> {
      const allowed = await claimZpayCheckoutWindow(db, input.ipHash, input.nowMs);
      if (!allowed) return { ok: false, errorCode: "RATE_LIMITED" };

      await db
        .prepare(
          `INSERT INTO zpay_orders
             (out_trade_no, trade_no, channel, plan_code, amount_fen, money, product_name, status, issued_license_key, created_at_ms, paid_at_ms, expires_at_ms)
           VALUES (?, NULL, ?, ?, ?, ?, ?, 'pending', NULL, ?, NULL, ?)`,
        )
        .bind(
          input.outTradeNo,
          input.channel,
          input.planCode,
          input.amountFen,
          input.money,
          input.productName,
          input.nowMs,
          input.expiresAtMs,
        )
        .run();

      return {
        ok: true,
        order: {
          outTradeNo: input.outTradeNo,
          tradeNo: null,
          channel: input.channel,
          planCode: input.planCode,
          amountFen: input.amountFen,
          money: input.money,
          productName: input.productName,
          status: "pending",
          issuedLicenseKey: null,
          createdAtMs: input.nowMs,
          paidAtMs: null,
          expiresAtMs: input.expiresAtMs,
        },
      };
    },

    async getZpayOrder(orderOrTradeNo): Promise<ZpayOrderRecord | null> {
      return findZpayOrder(db, orderOrTradeNo);
    },

    async fulfillZpayOrder(input): Promise<FulfillZpayOrderResult> {
      const existing = await findZpayOrder(db, input.outTradeNo);
      if (!existing) return { ok: false, errorCode: "ORDER_NOT_FOUND" };
      if (existing.status === "refunded") return { ok: false, errorCode: "LICENSE_REVOKED" };
      if (existing.status === "paid" && existing.issuedLicenseKey) {
        const lic = await thisLicense(db, existing.issuedLicenseKey);
        if ((lic?.revokedAtMs ?? null) !== null) {
          return { ok: false, errorCode: "LICENSE_REVOKED" };
        }
        return {
          ok: true,
          licenseKey: existing.issuedLicenseKey,
          planCode: existing.planCode,
          expiresAtMs: lic?.expiresAtMs ?? null,
          outTradeNo: existing.outTradeNo,
          idempotent: true,
        };
      }

      const [updateRes] = await db.batch([
        db
          .prepare(
            `UPDATE zpay_orders
             SET status = 'paid',
                 trade_no = COALESCE(?1, trade_no),
                 issued_license_key = ?2,
                 paid_at_ms = ?3
             WHERE out_trade_no = ?4 AND status IN ('pending', 'expired')`,
          )
          .bind(input.tradeNo, input.licenseKey, input.nowMs, input.outTradeNo),
        db
          .prepare(
            `INSERT INTO licenses
               (license_key, tier, region, offer, activated_at_ms, plan_code, expires_at_ms, revoked_at_ms, source)
             SELECT ?1, 'pro', 'cn', ?2, NULL, ?3, ?4, NULL, 'zpay'
             WHERE EXISTS (
               SELECT 1 FROM zpay_orders
               WHERE out_trade_no = ?5 AND status = 'paid' AND issued_license_key = ?1
             )`,
          )
          .bind(input.licenseKey, input.offer, existing.planCode, input.expiresAtMs, input.outTradeNo),
      ]);

      if ((updateRes?.meta.changes ?? 0) === 1) {
        return {
          ok: true,
          licenseKey: input.licenseKey,
          planCode: existing.planCode,
          expiresAtMs: input.expiresAtMs,
          outTradeNo: existing.outTradeNo,
          idempotent: false,
        };
      }

      const raced = await findZpayOrder(db, input.outTradeNo);
      if (!raced) return { ok: false, errorCode: "ORDER_NOT_FOUND" };
      if (raced.status === "refunded") return { ok: false, errorCode: "LICENSE_REVOKED" };
      if (raced.status === "paid" && raced.issuedLicenseKey) {
        const lic = await thisLicense(db, raced.issuedLicenseKey);
        if ((lic?.revokedAtMs ?? null) !== null) {
          return { ok: false, errorCode: "LICENSE_REVOKED" };
        }
        return {
          ok: true,
          licenseKey: raced.issuedLicenseKey,
          planCode: raced.planCode,
          expiresAtMs: lic?.expiresAtMs ?? null,
          outTradeNo: raced.outTradeNo,
          idempotent: true,
        };
      }
      return { ok: false, errorCode: "ORDER_NOT_FOUND" };
    },

    async claimCreemWebhookEvent(input): Promise<boolean> {
      const inserted = await db
        .prepare(
          `INSERT OR IGNORE INTO creem_webhook_events (event_id, event_type, processed_at_ms)
           VALUES (?, ?, ?)`,
        )
        .bind(input.eventId, input.eventType, input.nowMs)
        .run();
      return (inserted.meta.changes ?? 0) === 1;
    },

    async upsertCreemCheckout(input): Promise<{ keysSynced: number }> {
      let keysSynced = 0;
      for (let idx = 0; idx < input.licenseKeys.length; idx += 1) {
        const licenseKey = input.licenseKeys[idx];
        if (!licenseKey) continue;
        const orderRowId = idx === 0 ? input.orderId : `${input.orderId}:${idx}`;
        await db.batch([
          db
            .prepare(
              `INSERT INTO licenses
                 (license_key, tier, region, offer, activated_at_ms, plan_code, expires_at_ms, revoked_at_ms, source)
               VALUES (?1, 'pro', 'global', ?2, NULL, ?3, ?4, NULL, 'creem')
               ON CONFLICT(license_key) DO UPDATE SET
                 tier = CASE
                   WHEN licenses.revoked_at_ms IS NOT NULL THEN licenses.tier
                   WHEN licenses.tier = 'free' THEN 'pro'
                   ELSE licenses.tier
                 END,
                 offer = CASE
                   WHEN licenses.revoked_at_ms IS NOT NULL THEN licenses.offer
                   ELSE excluded.offer
                 END,
                 plan_code = CASE
                   WHEN licenses.revoked_at_ms IS NOT NULL THEN licenses.plan_code
                   ELSE excluded.plan_code
                 END,
                 expires_at_ms = CASE
                   WHEN licenses.revoked_at_ms IS NOT NULL THEN licenses.expires_at_ms
                   WHEN excluded.expires_at_ms IS NULL THEN NULL
                   WHEN licenses.expires_at_ms IS NULL THEN excluded.expires_at_ms
                   WHEN excluded.expires_at_ms > licenses.expires_at_ms THEN excluded.expires_at_ms
                   ELSE licenses.expires_at_ms
                 END,
                 source = CASE
                   WHEN licenses.revoked_at_ms IS NOT NULL THEN licenses.source
                   ELSE 'creem'
                 END`,
            )
            .bind(licenseKey, input.offer, input.planCode, input.expiresAtMs),
          db
            .prepare(
              `INSERT INTO creem_orders
                 (order_id, checkout_id, subscription_id, product_id, plan_code, license_key, status, created_at_ms, updated_at_ms)
               VALUES (?1, ?2, ?3, ?4, ?5, ?6, 'active', ?7, ?7)
               ON CONFLICT(order_id) DO UPDATE SET
                 subscription_id = COALESCE(excluded.subscription_id, creem_orders.subscription_id),
                 updated_at_ms = excluded.updated_at_ms`,
            )
            .bind(
              orderRowId,
              input.checkoutId,
              input.subscriptionId,
              input.productId,
              input.planCode,
              licenseKey,
              input.nowMs,
            ),
        ]);
        keysSynced += 1;
      }
      return { keysSynced };
    },

    async updateCreemSubscription(input): Promise<{ updated: number }> {
      const orders = await db
        .prepare(
          `SELECT DISTINCT license_key FROM creem_orders WHERE subscription_id = ?`,
        )
        .bind(input.subscriptionId)
        .all<{ license_key: string }>();

      let updated = 0;
      for (const row of orders.results) {
        if (input.action === "paid" && input.expiresAtMs !== null) {
          const res = await db
            .prepare(
              `UPDATE licenses
               SET expires_at_ms = CASE
                 WHEN expires_at_ms IS NULL OR ?1 > expires_at_ms THEN ?1
                 ELSE expires_at_ms
               END
               WHERE license_key = ?2 AND revoked_at_ms IS NULL`,
            )
            .bind(input.expiresAtMs, row.license_key)
            .run();
          updated += res.meta.changes ?? 0;
        } else if (input.action === "canceled" && input.expiresAtMs !== null) {
          const res = await db
            .prepare(
              `UPDATE licenses SET expires_at_ms = ?1
               WHERE license_key = ?2 AND revoked_at_ms IS NULL`,
            )
            .bind(input.expiresAtMs, row.license_key)
            .run();
          updated += res.meta.changes ?? 0;
        } else if (input.action === "expired") {
          const res = await db
            .prepare(
              `UPDATE licenses
               SET expires_at_ms = CASE
                 WHEN expires_at_ms IS NULL OR expires_at_ms > ?1 THEN ?1
                 ELSE expires_at_ms
               END
               WHERE license_key = ?2 AND revoked_at_ms IS NULL`,
            )
            .bind(input.nowMs, row.license_key)
            .run();
          updated += res.meta.changes ?? 0;
        }
      }

      if (input.action === "paid") {
        await db
          .prepare(
            `UPDATE creem_orders SET status = 'active', updated_at_ms = ?1
             WHERE subscription_id = ?2 AND status != 'revoked'`,
          )
          .bind(input.nowMs, input.subscriptionId)
          .run();
      } else if (input.action === "expired") {
        await db
          .prepare(
            `UPDATE creem_orders SET status = 'expired', updated_at_ms = ?1
             WHERE subscription_id = ?2 AND status != 'revoked'`,
          )
          .bind(input.nowMs, input.subscriptionId)
          .run();
      }

      return { updated };
    },

    async revokeCreemOrder(input): Promise<{ revoked: number }> {
      const clauses: string[] = [];
      const bindings: Array<string> = [];
      if (input.orderId !== null) {
        clauses.push("(order_id = ? OR order_id LIKE ?)");
        bindings.push(input.orderId, `${input.orderId}:%`);
      }
      if (input.checkoutId !== null) {
        clauses.push("checkout_id = ?");
        bindings.push(input.checkoutId);
      }
      if (input.subscriptionId !== null) {
        clauses.push("subscription_id = ?");
        bindings.push(input.subscriptionId);
      }
      if (clauses.length === 0) return { revoked: 0 };

      const matched = await db
        .prepare(
          `SELECT order_id, license_key FROM creem_orders WHERE ${clauses.join(" OR ")}`,
        )
        .bind(...bindings)
        .all<{ order_id: string; license_key: string }>();
      if (matched.results.length === 0) return { revoked: 0 };

      const seenKeys = new Set<string>();
      for (const row of matched.results) {
        await db
          .prepare(
            `UPDATE creem_orders SET status = 'revoked', updated_at_ms = ?1 WHERE order_id = ?2`,
          )
          .bind(input.nowMs, row.order_id)
          .run();
        if (!seenKeys.has(row.license_key)) {
          seenKeys.add(row.license_key);
          await db
            .prepare(
              `UPDATE licenses
               SET revoked_at_ms = COALESCE(revoked_at_ms, ?1)
               WHERE license_key = ?2`,
            )
            .bind(input.nowMs, row.license_key)
            .run();
        }
      }
      return { revoked: seenKeys.size };
    },

    async findCreemOrdersByCheckout(checkoutId): Promise<readonly CreemOrderRecord[]> {
      const listed = await db
        .prepare(
          `SELECT order_id, checkout_id, subscription_id, product_id, plan_code, license_key, status, created_at_ms, updated_at_ms
           FROM creem_orders WHERE checkout_id = ?`,
        )
        .bind(checkoutId)
        .all<CreemOrderSqlRow>();
      return listed.results.map(creemOrderFromRow);
    },
  };
}

async function findZpayOrder(
  db: D1Database,
  orderOrTradeNo: string,
): Promise<ZpayOrderRecord | null> {
  const row = await db
    .prepare(
      `SELECT out_trade_no, trade_no, channel, plan_code, amount_fen, money, product_name,
              status, issued_license_key, created_at_ms, paid_at_ms, expires_at_ms
       FROM zpay_orders
       WHERE out_trade_no = ?1 OR trade_no = ?1
       LIMIT 1`,
    )
    .bind(orderOrTradeNo)
    .first<ZpayOrderSqlRow>();
  return row ? zpayOrderFromRow(row) : null;
}

async function claimZpayCheckoutWindow(
  db: D1Database,
  ipHash: string,
  nowMs: number,
): Promise<boolean> {
  const res = await db
    .prepare(
      `INSERT INTO zpay_checkout_windows (ip_hash, window_started_at_ms, request_count)
       VALUES (?1, ?2, 1)
       ON CONFLICT(ip_hash) DO UPDATE SET
         window_started_at_ms = CASE
           WHEN ?2 - zpay_checkout_windows.window_started_at_ms >= ?3 THEN ?2
           ELSE zpay_checkout_windows.window_started_at_ms
         END,
         request_count = CASE
           WHEN ?2 - zpay_checkout_windows.window_started_at_ms >= ?3 THEN 1
           ELSE zpay_checkout_windows.request_count + 1
         END
       WHERE (?2 - zpay_checkout_windows.window_started_at_ms >= ?3)
          OR (zpay_checkout_windows.request_count < ?4)`,
    )
    .bind(ipHash, nowMs, ZPAY_CHECKOUT_WINDOW_MS, ZPAY_CHECKOUT_LIMIT_PER_WINDOW)
    .run();
  return (res.meta.changes ?? 0) === 1;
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
      `SELECT license_key, tier, region, offer, activated_at_ms, plan_code, expires_at_ms, revoked_at_ms, source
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
