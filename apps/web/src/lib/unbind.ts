import type {
  LicenseRegion,
  LicenseUnbindErrorCode,
  LicenseUnbindResponse,
} from "@aegis/core";

/** Body for `POST /v1/license/unbind`. */
export interface WebUnbindRequest {
  licenseKey: string;
  region: LicenseRegion;
  deviceId: string;
}

export type UnbindOutcome =
  | { kind: "offline" }
  | { kind: "ok"; unbindsRemaining: number }
  | {
      kind: "rejected";
      errorCode: LicenseUnbindErrorCode;
      unbindsRemaining: number;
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
    value === "UNBIND_QUOTA_EXCEEDED" ||
    value === "UNKNOWN_DEVICE" ||
    value === "INVALID_CODE"
  );
}

function isUnbindResponse(value: unknown): value is LicenseUnbindResponse {
  if (typeof value !== "object" || value === null) return false;
  const record = value as { ok?: unknown; unbindsRemaining?: unknown };
  return typeof record.ok === "boolean" && typeof record.unbindsRemaining === "number";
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
  if (!isUnbindResponse(payload)) return { kind: "unavailable" };
  if (payload.ok) return { kind: "ok", unbindsRemaining: payload.unbindsRemaining };
  if (!isErrorCode(payload.errorCode)) return { kind: "unavailable" };
  return {
    kind: "rejected",
    errorCode: payload.errorCode,
    unbindsRemaining: payload.unbindsRemaining,
  };
}
