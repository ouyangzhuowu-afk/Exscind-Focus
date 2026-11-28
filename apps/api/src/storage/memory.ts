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
import { decideCnUpgrade, decideGlobalUpgrade } from "../domain/upgrade";
import type { RulesManifest } from "@aegis/core";
import type {
  ActivateDeviceResult,
  CircuitRecord,
  CnUpgradeResult,
  GlobalUpgradeResult,
  LicenseRecord,
  MaskedDeviceRecord,
  MianbaoduoOrderRecord,
  PauseRecord,
  RecordTempPauseResult,
  RecordUserFeedbackResult,
  RedeemMianbaoduoResult,
  Storage,
  TopUpRecord,
  UnbindDeviceResult,
  UserFeedbackRecord,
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
  mianbaoduoOrders: readonly MianbaoduoOrderRecord[];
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
  private readonly mianbaoduoOrders = new Map<string, MianbaoduoOrderRecord>();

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
    return record ? { ...record } : null;
  }

  async putLicense(record: LicenseRecord): Promise<void> {
    this.licenses.set(record.licenseKey, { ...record });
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

  async upgradeGlobalLicense(licenseKey: string): Promise<GlobalUpgradeResult> {
    const decision = decideGlobalUpgrade(this.licenses.get(licenseKey) ?? null);
    if (!decision.ok) return decision;
    if (decision.kind === "idempotent") {
      return { ok: true, tier: "pro_ai", idempotent: true };
    }
    decision.license.tier = "pro_ai";
    return { ok: true, tier: "pro_ai", idempotent: false };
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

  async redeemMianbaoduoOrder(input: {
    orderId: string;
    amountFen: number;
    productName: string;
    nowMs: number;
  }): Promise<RedeemMianbaoduoResult> {
    const existing = this.mianbaoduoOrders.get(input.orderId);
    if (existing) {
      return { ok: true, licenseKey: existing.licenseKey, idempotent: true };
    }
    const usedKeys = new Set<string>();
    for (const order of this.mianbaoduoOrders.values()) usedKeys.add(order.licenseKey);
    const available = [...this.licenses.values()].find(
      (row) =>
        row.region === "cn" &&
        row.tier === "pro" &&
        row.activatedAtMs === null &&
        !usedKeys.has(row.licenseKey),
    );
    if (!available) {
      return { ok: false, errorCode: "OUT_OF_STOCK" };
    }
    this.mianbaoduoOrders.set(input.orderId, {
      orderId: input.orderId,
      licenseKey: available.licenseKey,
      amountFen: input.amountFen,
      productName: input.productName,
      redeemedAtMs: input.nowMs,
    });
    return { ok: true, licenseKey: available.licenseKey, idempotent: false };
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
      mianbaoduoOrders: [...this.mianbaoduoOrders.values()].map((row) => ({ ...row })),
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
