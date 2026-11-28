import type { Hono } from "hono";
import type { LicenseTier } from "@aegis/core";
import type { AppEnv } from "../context";
import {
  isProPlusDiscountEligible,
  PRO_PLUS_LIST_PRICE_USD,
  proPlusAnnualPriceUsd,
} from "../domain/pricing";
import type { CnUpgradeErrorCode } from "../domain/upgrade";
import { json, LICENSE_JSON_HEADERS, preflight, readJson, rejectPayload } from "../http";
import {
  activateSchema,
  eligibilityKeySchema,
  licenseStatusSchema,
  unbindSchema,
  upgradeCnSchema,
} from "../schemas";

function cnStatus(code: CnUpgradeErrorCode): 404 | 409 {
  switch (code) {
    case "INVALID_LICENSE":
    case "INVALID_TOP_UP":
      return 404;
    case "LICENSE_NOT_PRO":
    case "REGION_MISMATCH":
    case "LICENSE_NOT_ACTIVATED":
    case "ALREADY_UPGRADED":
    case "TOP_UP_ALREADY_REDEEMED":
      return 409;
    default: {
      const exhaustive: never = code;
      return exhaustive;
    }
  }
}

const licenseHeaders = { ...LICENSE_JSON_HEADERS };

function licenseJson(
  c: Parameters<typeof json>[0],
  body: unknown,
  status: 200 | 400 | 403 | 404 | 409 | 429,
): Response {
  return json(c, body, status, licenseHeaders);
}

export function registerLicenseRoutes(app: Hono<AppEnv>): void {
  app.options("/v1/license/activate", (c) => preflight(c, "POST, OPTIONS", licenseHeaders));
  app.options("/v1/license/status", (c) => preflight(c, "POST, OPTIONS", licenseHeaders));
  app.options("/v1/license/unbind", (c) => preflight(c, "POST, OPTIONS", licenseHeaders));
  app.options("/v1/license/upgrade-cn", (c) => preflight(c, "POST, OPTIONS", licenseHeaders));
  app.options("/v1/license/pro-plus-eligibility", (c) => preflight(c, "GET, OPTIONS", licenseHeaders));

  app.post("/v1/license/activate", async (c) => {
    const parsed = activateSchema.safeParse(await readJson(c));
    if (!parsed.success) return rejectPayload(c, licenseHeaders);
    const hash = parsed.data.anonymousDeviceHash.toLowerCase();
    const label = parsed.data.deviceLabel ?? "Device";
    if (label.toLowerCase() === hash) return rejectPayload(c, licenseHeaders);

    const nowMs = c.get("now")();
    const storage = c.get("storage");
    const license = await storage.getLicense(parsed.data.licenseKey);
    if (!license || license.tier === "free") {
      return licenseJson(c, { ok: false, errorCode: "INVALID_LICENSE" }, 404);
    }
    if (license.region !== parsed.data.region) {
      return licenseJson(c, { ok: false, errorCode: "REGION_MISMATCH" }, 409);
    }
    if ((license.revokedAtMs ?? null) !== null) {
      return licenseJson(c, { ok: false, errorCode: "LICENSE_REVOKED" }, 403);
    }
    if (
      license.expiresAtMs !== undefined &&
      license.expiresAtMs !== null &&
      nowMs >= license.expiresAtMs
    ) {
      return licenseJson(c, { ok: false, errorCode: "LICENSE_EXPIRED" }, 403);
    }

    const result = await storage.activateDevice({
      licenseKey: parsed.data.licenseKey,
      anonymousDeviceHash: hash,
      label,
      nowMs,
    });
    if (!result.ok) {
      switch (result.errorCode) {
        case "INVALID_LICENSE":
          return licenseJson(c, { ok: false, errorCode: "INVALID_LICENSE" }, 404);
        case "LICENSE_REVOKED":
        case "LICENSE_EXPIRED":
          return licenseJson(c, { ok: false, errorCode: result.errorCode }, 403);
        case "DEVICE_LIMIT_REACHED":
          return licenseJson(c, {
            ok: false,
            errorCode: "DEVICE_LIMIT_REACHED",
            devices: result.devices,
          }, 409);
        default: {
          const exhaustive: never = result;
          return exhaustive;
        }
      }
    }
    const tier: LicenseTier = license.tier;
    return licenseJson(c, {
      ok: true,
      tier,
      region: license.region,
      planCode: license.planCode ?? "pro_lifetime_early",
      expiresAtMs: license.expiresAtMs ?? null,
      proPlusDiscountEligible: isProPlusDiscountEligible(tier),
      deviceId: result.device.deviceId,
      label: result.device.label,
      lastActiveDate: result.device.lastActiveDate,
    }, 200);
  });

  app.post("/v1/license/status", async (c) => {
    const parsed = licenseStatusSchema.safeParse(await readJson(c));
    if (!parsed.success) return rejectPayload(c, licenseHeaders);

    const status = await c.get("storage").getLicenseStatus({
      licenseKey: parsed.data.licenseKey,
      anonymousDeviceHash: parsed.data.anonymousDeviceHash.toLowerCase(),
      region: parsed.data.region,
      nowMs: c.get("now")(),
    });
    if (!status.ok) {
      return licenseJson(
        c,
        { ok: false, errorCode: status.errorCode },
        status.errorCode === "INVALID_LICENSE" ? 404 : 409,
      );
    }
    return licenseJson(c, status, 200);
  });

  app.post("/v1/license/unbind", async (c) => {
    const parsed = unbindSchema.safeParse(await readJson(c));
    if (!parsed.success) return rejectPayload(c, licenseHeaders);
    const storage = c.get("storage");
    const license = await storage.getLicense(parsed.data.licenseKey);
    if (!license || license.tier === "free") {
      return licenseJson(c, { ok: false, errorCode: "INVALID_LICENSE" }, 404);
    }
    if (license.region !== parsed.data.region) {
      return licenseJson(c, { ok: false, errorCode: "REGION_MISMATCH" }, 409);
    }
    const result = await storage.unbindDevice({
      licenseKey: parsed.data.licenseKey,
      deviceId: parsed.data.deviceId,
      nowMs: c.get("now")(),
    });
    if (!result.ok && result.errorCode === "UNKNOWN_DEVICE") {
      return licenseJson(c, { ok: false, errorCode: "UNKNOWN_DEVICE" }, 404);
    }
    if (!result.ok && result.errorCode === "UNBIND_QUOTA_EXCEEDED") {
      return licenseJson(c, {
        ok: false,
        errorCode: "UNBIND_QUOTA_EXCEEDED",
        unbindsRemaining: 0,
      }, 429);
    }
    if (!result.ok) {
      const exhaustive: never = result;
      return exhaustive;
    }
    return licenseJson(c, {
      ok: true,
      unbindsRemaining: result.unbindsRemaining,
    }, 200);
  });

  app.post("/v1/license/upgrade-cn", async (c) => {
    const parsed = upgradeCnSchema.safeParse(await readJson(c));
    if (!parsed.success) return rejectPayload(c, licenseHeaders);
    if (parsed.data.region !== "cn") {
      return licenseJson(c, { ok: false, errorCode: "REGION_MISMATCH" }, 409);
    }
    const result = await c.get("storage").redeemCnTopUp({
      licenseKey: parsed.data.licenseKey,
      topUpCode: parsed.data.topUpCode,
      nowMs: c.get("now")(),
    });
    if (!result.ok) {
      return licenseJson(c, { ok: false, errorCode: result.errorCode }, cnStatus(result.errorCode));
    }
    return licenseJson(c, {
      ok: true,
      tier: result.tier,
      region: "cn",
      proPlusDiscountEligible: true,
    }, 200);
  });

  app.get("/v1/license/pro-plus-eligibility", async (c) => {
    const parsed = eligibilityKeySchema.safeParse(c.req.query("licenseKey"));
    if (!parsed.success) return rejectPayload(c, licenseHeaders);
    const license = await c.get("storage").getLicense(parsed.data);
    if (!license) {
      return licenseJson(c, {
        ok: true,
        proPlusDiscountEligible: false,
        lifetime: false,
        annualPriceUsd: PRO_PLUS_LIST_PRICE_USD,
        listPriceUsd: PRO_PLUS_LIST_PRICE_USD,
      }, 200);
    }
    const eligible = isProPlusDiscountEligible(license.tier);
    return licenseJson(c, {
      ok: true,
      tier: license.tier,
      proPlusDiscountEligible: eligible,
      lifetime: eligible,
      annualPriceUsd: proPlusAnnualPriceUsd(eligible),
      listPriceUsd: PRO_PLUS_LIST_PRICE_USD,
    }, 200);
  });
}
