import type { LicenseRegion, LicenseUnbindErrorCode } from "@aegis/core";

/** Body for `POST /v1/license/unbind`. */
export interface WebUnbindRequest {
  licenseKey: string;
  deviceId: string;
  region: LicenseRegion;
}

export type UnbindOutcome =
  | { kind: "offline" }
  | { kind: "ok"; unbindsRemaining: number }
  | {
      kind: "rejected";
      errorCode: LicenseUnbindErrorCode;
      unbindsRemaining?: number;
    }
  | { kind: "unavailable" };

export function apiBase(
  configured: string | undefined = import.meta.env.VITE_API_BASE_URL ?? import.meta.env.VITE_AEGIS_API_URL,
): string | null {
  if (configured === undefined) return null;
  const trimmed = configured.trim();
  if (trimmed.length === 0) return null;
  return trimmed.replace(/\/$/, "");
}

function isErrorCode(value: unknown): value is LicenseUnbindErrorCode {
  return (
    value === "INVALID_LICENSE" ||
    value === "REGION_MISMATCH" ||
    value === "UNKNOWN_DEVICE" ||
    value === "UNBIND_QUOTA_EXCEEDED"
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function submitUnbind(
  body: WebUnbindRequest,
  base: string | null,
): Promise<UnbindOutcome> {
  if (base === null) return { kind: "offline" };
  let response: Response;
  try {
    response = await fetch(`${base}/v1/license/unbind`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    return { kind: "unavailable" };
  }
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return { kind: "unavailable" };
  }
  if (!isRecord(payload) || typeof payload.ok !== "boolean") return { kind: "unavailable" };
  if (payload.ok === true) {
    if (typeof payload.unbindsRemaining !== "number") return { kind: "unavailable" };
    return { kind: "ok", unbindsRemaining: payload.unbindsRemaining };
  }
  if (!isErrorCode(payload.errorCode)) return { kind: "unavailable" };
  if (typeof payload.unbindsRemaining === "number") {
    return {
      kind: "rejected",
      errorCode: payload.errorCode,
      unbindsRemaining: payload.unbindsRemaining,
    };
  }
  return { kind: "rejected", errorCode: payload.errorCode };
}
