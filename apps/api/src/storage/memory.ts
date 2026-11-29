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
import { circuitKey } from "../domain/safety";
import { cloneManifest, seedManifest } from "../domain/manifest";
import { decideCnUpgrade } from "../domain/upgrade";
import type {
  LicensePlanCode,
  LicenseRegion,
  RulesManifest,
} from "@aegis/core";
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
  LicenseStatusResult,
  MaskedDeviceRecord,
  PauseRecord,
  RecordTempPauseResult,
  RecordUserFeedbackResult,
  Storage,
  TopUpRecord,
  UnbindDeviceResult,
  UserFeedbackRecord,
  ZpayOrderRecord,
} from "./types";

interface DeviceRow {
  deviceId: string;
  licenseKey: string;
  label: string;
  anonymousDeviceHash: string;
  lastActiveDate: string;
  activatedAtMs: number;
  active: boolean;
}

interface UnbindRow {
  licenseKey: string;
  deviceId: string;
  atMs: number;
}

export interface MemoryInspection {
  pauses: readonly PauseRecord[];
  degraded: readonly { ruleId: string; ruleVersion: string }[];
  licenses: readonly {
    licenseKey: string;
    tier: LicenseRecord["tier"];
    region: LicenseRecord["region"];
    planCode: LicensePlanCode;
    expiresAtMs: number | null;
    revoked: boolean;
    activated: boolean;
  }[];
  topUps: readonly { code: string; redeemed: boolean }[];
  devices: readonly {
    licenseKey: string;
    deviceId: string;
    label: string;
    active: boolean;
  }[];
  unbindCount: number;
  feedbackVoteCount: number;
  feedbackReports: readonly UserFeedbackRecord[];
  zpayOrders: readonly ZpayOrderRecord[];
  creemOrders: readonly CreemOrderRecord[];
  creemEventIds: readonly string[];
}

function mask(device: DeviceRow): MaskedDeviceRecord {
  if (!isUtcDate(device.lastActiveDate)) {
    throw new Error("Device lastActiveDate must be YYYY-MM-DD");
  }
  return {
    deviceId: device.deviceId,
    label: device.label,
    lastActiveDate: device.lastActiveDate,
  };
}

function normalizeLicense(record: LicenseRecord): LicenseRecord {
  return {
    ...record,
    planCode: record.planCode ?? "pro_lifetime_early",
    expiresAtMs: record.expiresAtMs ?? null,
    revokedAtMs: record.revokedAtMs ?? null,
    source: record.source ?? "manual",
  };
}

/**
 * Deterministic in-memory port. Device hashes stay on the row and are not
 * part of {@link MemoryInspection} or any value returned to HTTP handlers.
 */
export class MemoryStorage implements Storage {
  private manifest: RulesManifest = cloneManifest(seedManifest);
  private readonly pauses = new Map<string, PauseRecord[]>();
  private readonly degraded = new Map<string, CircuitRecord>();
  private readonly licenses = new Map<string, LicenseRecord>();
  private readonly topUps = new Map<string, TopUpRecord>();
  private readonly devices: DeviceRow[] = [];
  private readonly unbinds: UnbindRow[] = [];
  private readonly feedbackVotes = new Map<string, number>();
  private readonly feedbackIpWindows = new Map<string, number>();
  private readonly feedbackReports: UserFeedbackRecord[] = [];
  private readonly feedbackReportWindows = new Map<string, number[]>();
  private readonly zpayOrders = new Map<string, ZpayOrderRecord>();
  private readonly zpayCheckoutWindows = new Map<string, { startedAtMs: number; count: number }>();
  private readonly creemOrders = new Map<string, CreemOrderRecord>();
  private readonly creemEvents = new Map<string, { eventType: string; processedAtMs: number }>();

  async getManifest(): Promise<RulesManifest> {
    return cloneManifest(this.manifest);
  }

  async putManifest(manifest: RulesManifest): Promise<void> {
    this.manifest = cloneManifest(manifest);
  }

  async recordTempPause(input: {
    ruleId: string;
    ruleVersion: string;
    dayBucket: string;
    nowMs: number;
    voterHash: string;
    ipHash: string;
  }): Promise<RecordTempPauseResult> {
    this.pruneFeedbackGuards(input.nowMs);
    if (!this.claimFeedbackBurst(input.ipHash, input.nowMs)) {
      return { ok: false, errorCode: "RATE_LIMITED" };
    }
    if (!this.claimFeedbackVote(input.voterHash, input.nowMs)) {
      return { ok: false, errorCode: "RATE_LIMITED" };
    }
    const key = circuitKey(input.ruleId, input.ruleVersion);
    const bucket = input.dayBucket.toLowerCase();
    const since = input.nowMs - CIRCUIT_WINDOW_MS;
    const rows = this.pauses.get(key) ?? [];
    if (!this.pauses.has(key)) this.pauses.set(key, rows);
    const existing = rows.find((row) => row.dayBucket === bucket);
    if (existing) {
      if (existing.recordedAtMs < since) existing.recordedAtMs = input.nowMs;
    } else {
      rows.push({
        ruleId: input.ruleId,
        ruleVersion: input.ruleVersion,
        dayBucket: bucket,
        recordedAtMs: input.nowMs,
      });
    }
    const uniqueCount = new Set(
      rows.filter((row) => row.recordedAtMs >= since).map((row) => row.dayBucket),
    ).size;
    if (!this.degraded.has(key) && uniqueCount >= CIRCUIT_UNIQUE_LIMIT) {
      this.degraded.set(key, {
        ruleId: input.ruleId,
        ruleVersion: input.ruleVersion,
        trippedAtMs: input.nowMs,
      });
    }
    return { ok: true, uniqueCount, degraded: this.degraded.has(key) };
  }

  async listDegraded(): Promise<readonly CircuitRecord[]> {
    return [...this.degraded.values()];
  }

  async listPauseRecords(): Promise<readonly PauseRecord[]> {
    const records: PauseRecord[] = [];
    for (const rows of this.pauses.values()) records.push(...rows);
    return records;
  }

  async getLicense(licenseKey: string): Promise<LicenseRecord | null> {
    const record = this.licenses.get(licenseKey);
    return record ? normalizeLicense(record) : null;
  }

  async putLicense(record: LicenseRecord): Promise<void> {
    this.licenses.set(record.licenseKey, normalizeLicense(record));
  }

  async getTopUp(code: string): Promise<TopUpRecord | null> {
    const record = this.topUps.get(code);
    return record ? { ...record } : null;
  }

  async putTopUp(record: TopUpRecord): Promise<void> {
    this.topUps.set(record.code, { ...record });
  }

  async activateDevice(input: {
    licenseKey: string;
    anonymousDeviceHash: string;
    label: string;
    nowMs: number;
  }): Promise<ActivateDeviceResult> {
    const license = this.licenses.get(input.licenseKey);
    if (!license || license.tier === "free") {
      return { ok: false, errorCode: "INVALID_LICENSE" };
    }
    if ((license.revokedAtMs ?? null) !== null) {
      return { ok: false, errorCode: "LICENSE_REVOKED" };
    }
    if (
      license.expiresAtMs !== undefined &&
      license.expiresAtMs !== null &&
      input.nowMs >= license.expiresAtMs
    ) {
      return { ok: false, errorCode: "LICENSE_EXPIRED" };
    }
    const hash = input.anonymousDeviceHash.toLowerCase();
    const date = utcDate(input.nowMs);
    const mine = this.devices.filter((device) => device.licenseKey === input.licenseKey);
    const existing = mine.find((device) => device.anonymousDeviceHash === hash);
    if (existing?.active) {
      existing.label = input.label;
      existing.lastActiveDate = date;
      return { ok: true, device: mask(existing) };
    }
    const active = mine.filter((device) => device.active);
    if (active.length >= DEVICE_LIMIT) {
      return {
        ok: false,
        errorCode: "DEVICE_LIMIT_REACHED",
        devices: active
          .slice()
          .sort((a, b) => a.activatedAtMs - b.activatedAtMs || a.deviceId.localeCompare(b.deviceId))
          .map(mask),
      };
    }
    if (existing) {
      existing.active = true;
      existing.label = input.label;
      existing.lastActiveDate = date;
      existing.activatedAtMs = input.nowMs;
      this.markActivated(license, input.nowMs);
      return { ok: true, device: mask(existing) };
    }
    const created: DeviceRow = {
      deviceId: newDeviceId(),
      licenseKey: input.licenseKey,
      label: input.label,
      anonymousDeviceHash: hash,
      lastActiveDate: date,
      activatedAtMs: input.nowMs,
      active: true,
    };
    this.devices.push(created);
    this.markActivated(license, input.nowMs);
    return { ok: true, device: mask(created) };
  }

  async getLicenseStatus(input: {
    licenseKey: string;
    anonymousDeviceHash: string;
    region: LicenseRegion;
    nowMs: number;
  }): Promise<LicenseStatusResult> {
    const license = this.licenses.get(input.licenseKey);
    if (!license || license.tier === "free") {
      return { ok: false, errorCode: "INVALID_LICENSE" };
    }
    if (license.region !== input.region) {
      return { ok: false, errorCode: "REGION_MISMATCH" };
    }
    const hash = input.anonymousDeviceHash.toLowerCase();
    const deviceActive = this.devices.some(
      (device) =>
        device.licenseKey === input.licenseKey &&
        device.anonymousDeviceHash === hash &&
        device.active,
    );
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
      deviceActive,
    };
  }

  async unbindDevice(input: {
    licenseKey: string;
    deviceId: string;
    nowMs: number;
  }): Promise<UnbindDeviceResult> {
    const since = input.nowMs - UNBIND_WINDOW_MS;
    const recent = this.unbinds.filter(
      (event) => event.licenseKey === input.licenseKey && event.atMs >= since,
    );
    if (recent.length >= UNBIND_LIMIT) {
      return { ok: false, errorCode: "UNBIND_QUOTA_EXCEEDED", unbindsRemaining: 0 };
    }
    const device = this.devices.find(
      (row) =>
        row.licenseKey === input.licenseKey &&
        row.deviceId === input.deviceId &&
        row.active,
    );
    if (!device) return { ok: false, errorCode: "UNKNOWN_DEVICE" };
    device.active = false;
    this.unbinds.push({
      licenseKey: input.licenseKey,
      deviceId: input.deviceId,
      atMs: input.nowMs,
    });
    return { ok: true, unbindsRemaining: UNBIND_LIMIT - (recent.length + 1) };
  }

  async redeemCnTopUp(input: {
    licenseKey: string;
    topUpCode: string;
    nowMs: number;
  }): Promise<CnUpgradeResult> {
    const decision = decideCnUpgrade(
      this.licenses.get(input.licenseKey) ?? null,
      this.topUps.get(input.topUpCode) ?? null,
    );
    if (!decision.ok) return decision;
    decision.topUp.redeemed = true;
    decision.topUp.redeemedByLicenseKey = input.licenseKey;
    decision.topUp.redeemedAtMs = input.nowMs;
    decision.license.tier = "pro_ai";
    return { ok: true, tier: "pro_ai" };
  }

  async recordUserFeedback(input: {
    kind: UserFeedbackRecord["kind"];
    site: UserFeedbackRecord["site"];
    route: string;
    message: string;
    extensionVersion: string;
    clientSurface: UserFeedbackRecord["clientSurface"];
    ipHash: string;
    nowMs: number;
  }): Promise<RecordUserFeedbackResult> {
    const windowMs = 3_600_000;
    const recent = (this.feedbackReportWindows.get(input.ipHash) ?? []).filter(
      (atMs) => input.nowMs - atMs < windowMs,
    );
    if (recent.length >= 5) {
      this.feedbackReportWindows.set(input.ipHash, recent);
      return { ok: false, errorCode: "RATE_LIMITED" };
    }
    recent.push(input.nowMs);
    this.feedbackReportWindows.set(input.ipHash, recent);
    const id = newFeedbackId();
    this.feedbackReports.push({
      id,
      kind: input.kind,
      site: input.site,
      route: input.route,
      message: input.message,
      extensionVersion: input.extensionVersion,
      clientSurface: input.clientSurface,
      createdAtMs: input.nowMs,
    });
    return { ok: true, id };
  }

  async createZpayOrder(input: {
    outTradeNo: string;
    channel: "alipay" | "wxpay";
    planCode: LicensePlanCode;
    amountFen: number;
    money: string;
    productName: string;
    ipHash: string;
    nowMs: number;
    expiresAtMs: number;
  }): Promise<CreateZpayOrderResult> {
    const win = this.zpayCheckoutWindows.get(input.ipHash);
    if (win && input.nowMs - win.startedAtMs < ZPAY_CHECKOUT_WINDOW_MS) {
      if (win.count >= ZPAY_CHECKOUT_LIMIT_PER_WINDOW) {
        return { ok: false, errorCode: "RATE_LIMITED" };
      }
      win.count += 1;
    } else {
      this.zpayCheckoutWindows.set(input.ipHash, { startedAtMs: input.nowMs, count: 1 });
    }
    const order: ZpayOrderRecord = {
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
    };
    this.zpayOrders.set(order.outTradeNo, order);
    return { ok: true, order: { ...order } };
  }

  async getZpayOrder(orderOrTradeNo: string): Promise<ZpayOrderRecord | null> {
    const direct = this.zpayOrders.get(orderOrTradeNo);
    if (direct) return { ...direct };
    for (const order of this.zpayOrders.values()) {
      if (order.tradeNo === orderOrTradeNo) return { ...order };
    }
    return null;
  }

  async fulfillZpayOrder(input: {
    outTradeNo: string;
    tradeNo: string | null;
    licenseKey: string;
    offer: LicenseOffer;
    expiresAtMs: number | null;
    nowMs: number;
  }): Promise<FulfillZpayOrderResult> {
    const existing = this.zpayOrders.get(input.outTradeNo);
    if (!existing) return { ok: false, errorCode: "ORDER_NOT_FOUND" };
    if (existing.status === "refunded") return { ok: false, errorCode: "LICENSE_REVOKED" };
    if (existing.status === "paid" && existing.issuedLicenseKey) {
      const lic = this.licenses.get(existing.issuedLicenseKey);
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

    const updated: ZpayOrderRecord = {
      ...existing,
      tradeNo: input.tradeNo ?? existing.tradeNo,
      status: "paid",
      issuedLicenseKey: input.licenseKey,
      paidAtMs: input.nowMs,
    };
    this.zpayOrders.set(existing.outTradeNo, updated);
    this.licenses.set(input.licenseKey, {
      licenseKey: input.licenseKey,
      tier: "pro",
      region: "cn",
      offer: input.offer,
      activatedAtMs: null,
      planCode: existing.planCode,
      expiresAtMs: input.expiresAtMs,
      revokedAtMs: null,
      source: "zpay",
    });
    return {
      ok: true,
      licenseKey: input.licenseKey,
      planCode: existing.planCode,
      expiresAtMs: input.expiresAtMs,
      outTradeNo: existing.outTradeNo,
      idempotent: false,
    };
  }

  async claimCreemWebhookEvent(input: {
    eventId: string;
    eventType: string;
    nowMs: number;
  }): Promise<boolean> {
    if (this.creemEvents.has(input.eventId)) return false;
    this.creemEvents.set(input.eventId, {
      eventType: input.eventType,
      processedAtMs: input.nowMs,
    });
    return true;
  }

  async upsertCreemCheckout(input: {
    orderId: string;
    checkoutId: string;
    subscriptionId: string | null;
    productId: string;
    planCode: LicensePlanCode;
    offer: LicenseOffer;
    licenseKeys: readonly string[];
    expiresAtMs: number | null;
    nowMs: number;
  }): Promise<{ keysSynced: number }> {
    let keysSynced = 0;
    for (let idx = 0; idx < input.licenseKeys.length; idx += 1) {
      const licenseKey = input.licenseKeys[idx];
      if (!licenseKey) continue;
      const existingLicense = this.licenses.get(licenseKey);
      if (!existingLicense) {
        this.licenses.set(licenseKey, {
          licenseKey,
          tier: "pro",
          region: "global",
          offer: input.offer,
          activatedAtMs: null,
          planCode: input.planCode,
          expiresAtMs: input.expiresAtMs,
          revokedAtMs: null,
          source: "creem",
        });
      } else if ((existingLicense.revokedAtMs ?? null) === null) {
        const nextExpires =
          input.expiresAtMs === null
            ? null
            : existingLicense.expiresAtMs === null || existingLicense.expiresAtMs === undefined
              ? input.expiresAtMs
              : Math.max(existingLicense.expiresAtMs, input.expiresAtMs);
        this.licenses.set(licenseKey, {
          ...existingLicense,
          tier: existingLicense.tier === "free" ? "pro" : existingLicense.tier,
          offer: input.offer,
          planCode: input.planCode,
          expiresAtMs: nextExpires,
          source: "creem",
        });
      }

      const orderRowId = idx === 0 ? input.orderId : `${input.orderId}:${idx}`;
      const existingOrder = this.creemOrders.get(orderRowId);
      if (!existingOrder) {
        this.creemOrders.set(orderRowId, {
          orderId: orderRowId,
          checkoutId: input.checkoutId,
          subscriptionId: input.subscriptionId,
          productId: input.productId,
          planCode: input.planCode,
          licenseKey,
          status: "active",
          createdAtMs: input.nowMs,
          updatedAtMs: input.nowMs,
        });
      } else {
        this.creemOrders.set(orderRowId, {
          ...existingOrder,
          subscriptionId: input.subscriptionId ?? existingOrder.subscriptionId,
          updatedAtMs: input.nowMs,
        });
      }
      keysSynced += 1;
    }
    return { keysSynced };
  }

  async updateCreemSubscription(input: {
    subscriptionId: string;
    action: "paid" | "canceled" | "expired";
    expiresAtMs: number | null;
    nowMs: number;
  }): Promise<{ updated: number }> {
    let updated = 0;
    const affectedKeys = new Set<string>();
    for (const [orderId, order] of this.creemOrders) {
      if (order.subscriptionId !== input.subscriptionId) continue;
      affectedKeys.add(order.licenseKey);
      if (order.status !== "revoked") {
        const nextStatus =
          input.action === "paid"
            ? "active"
            : input.action === "expired"
              ? "expired"
              : order.status;
        this.creemOrders.set(orderId, {
          ...order,
          status: nextStatus,
          updatedAtMs: input.nowMs,
        });
      }
    }

    for (const licenseKey of affectedKeys) {
      const license = this.licenses.get(licenseKey);
      if (!license || (license.revokedAtMs ?? null) !== null) continue;
      let nextExpires = license.expiresAtMs ?? null;
      if (input.action === "paid" && input.expiresAtMs !== null) {
        nextExpires =
          nextExpires === null ? input.expiresAtMs : Math.max(nextExpires, input.expiresAtMs);
      } else if (input.action === "canceled" && input.expiresAtMs !== null) {
        nextExpires = input.expiresAtMs;
      } else if (input.action === "expired") {
        nextExpires =
          nextExpires === null ? input.nowMs : Math.min(nextExpires, input.nowMs);
      }
      this.licenses.set(licenseKey, {
        ...license,
        expiresAtMs: nextExpires,
      });
      updated += 1;
    }
    return { updated };
  }

  async revokeCreemOrder(input: {
    orderId: string | null;
    checkoutId: string | null;
    subscriptionId: string | null;
    nowMs: number;
  }): Promise<{ revoked: number }> {
    const matchedKeys = new Set<string>();
    const baseOrderPrefix = input.orderId ? `${input.orderId}:` : null;
    for (const [orderId, order] of this.creemOrders) {
      const matchOrder =
        input.orderId !== null &&
        (order.orderId === input.orderId ||
          (baseOrderPrefix !== null && order.orderId.startsWith(baseOrderPrefix)));
      const matchCheckout = input.checkoutId !== null && order.checkoutId === input.checkoutId;
      const matchSub =
        input.subscriptionId !== null && order.subscriptionId === input.subscriptionId;
      if (matchOrder || matchCheckout || matchSub) {
        matchedKeys.add(order.licenseKey);
        this.creemOrders.set(orderId, {
          ...order,
          status: "revoked",
          updatedAtMs: input.nowMs,
        });
      }
    }

    let revoked = 0;
    for (const licenseKey of matchedKeys) {
      const license = this.licenses.get(licenseKey);
      if (!license) continue;
      if ((license.revokedAtMs ?? null) === null) {
        this.licenses.set(licenseKey, {
          ...license,
          revokedAtMs: input.nowMs,
        });
      }
      revoked += 1;
    }
    return { revoked };
  }

  async findCreemOrdersByCheckout(checkoutId: string): Promise<readonly CreemOrderRecord[]> {
    const matches: CreemOrderRecord[] = [];
    for (const order of this.creemOrders.values()) {
      if (order.checkoutId === checkoutId) matches.push({ ...order });
    }
    return matches;
  }

  /** Test view. Omits device hashes, domains, URLs, and webhook payloads. */
  inspect(): MemoryInspection {
    const pauses: PauseRecord[] = [];
    for (const rows of this.pauses.values()) pauses.push(...rows);
    return {
      pauses,
      degraded: [...this.degraded.values()].map((row) => ({
        ruleId: row.ruleId,
        ruleVersion: row.ruleVersion,
      })),
      licenses: [...this.licenses.values()].map((row) => ({
        licenseKey: row.licenseKey,
        tier: row.tier,
        region: row.region,
        planCode: row.planCode ?? "pro_lifetime_early",
        expiresAtMs: row.expiresAtMs ?? null,
        revoked: (row.revokedAtMs ?? null) !== null,
        activated: row.activatedAtMs !== null,
      })),
      topUps: [...this.topUps.values()].map((row) => ({
        code: row.code,
        redeemed: row.redeemed,
      })),
      devices: this.devices.map((row) => ({
        licenseKey: row.licenseKey,
        deviceId: row.deviceId,
        label: row.label,
        active: row.active,
      })),
      unbindCount: this.unbinds.length,
      feedbackVoteCount: this.feedbackVotes.size,
      feedbackReports: [...this.feedbackReports],
      zpayOrders: [...this.zpayOrders.values()].map((row) => ({ ...row })),
      creemOrders: [...this.creemOrders.values()].map((row) => ({ ...row })),
      creemEventIds: [...this.creemEvents.keys()],
    };
  }

  private pruneFeedbackGuards(nowMs: number): void {
    for (const [key, atMs] of this.feedbackVotes) {
      if (nowMs - atMs >= DAY_MS) this.feedbackVotes.delete(key);
    }
    for (const [key, atMs] of this.feedbackIpWindows) {
      if (nowMs - atMs >= DAY_MS) this.feedbackIpWindows.delete(key);
    }
  }

  /** One request per IP per short window. The stored key is a hash, not an IP. */
  private claimFeedbackBurst(ipHash: string, nowMs: number): boolean {
    const started = this.feedbackIpWindows.get(ipHash);
    if (started !== undefined && nowMs - started < FEEDBACK_BURST_WINDOW_MS) return false;
    this.feedbackIpWindows.set(ipHash, nowMs);
    return true;
  }

  /** One counted vote per daily hash. A repeat does not open another day bucket. */
  private claimFeedbackVote(voterHash: string, nowMs: number): boolean {
    const atMs = this.feedbackVotes.get(voterHash);
    if (atMs !== undefined && nowMs - atMs < DAY_MS) return false;
    this.feedbackVotes.set(voterHash, nowMs);
    return true;
  }

  private markActivated(license: LicenseRecord, nowMs: number): void {
    if (license.activatedAtMs === null) license.activatedAtMs = nowMs;
  }
}

export function createMemoryStorage(): MemoryStorage {
  return new MemoryStorage();
}
