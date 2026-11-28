import type { Context } from "hono";
import type { AppEnv } from "./context";

const PRIVATE_HEADERS = {
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
} as const;

export const PUBLIC_JSON_HEADERS = {
  "access-control-allow-origin": "*",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
} as const;

/** Public JSON plus `no-store`. Used by every `/v1/license/*` response. */
export const LICENSE_JSON_HEADERS = {
  "cache-control": "no-store",
  ...PUBLIC_JSON_HEADERS,
} as const;

type Status = 200 | 400 | 401 | 403 | 404 | 409 | 422 | 429 | 502 | 503;

export function json(
  c: Context<AppEnv>,
  body: unknown,
  status: Status,
  headers: Record<string, string> = PRIVATE_HEADERS,
): Response {
  return c.json(body, status, headers);
}

/** Generic rejection. The body never echoes the request. */
export function rejectPayload(
  c: Context<AppEnv>,
  headers: Record<string, string> = { ...PRIVATE_HEADERS },
): Response {
  return json(c, { ok: false, errorCode: "PAYLOAD_REJECTED" }, 400, headers);
}

export function preflight(
  c: Context<AppEnv>,
  methods: string,
  headers: Readonly<Record<string, string>> = {},
): Response {
  return c.body(null, 204, {
    ...PUBLIC_JSON_HEADERS,
    ...headers,
    "access-control-allow-methods": methods,
    "access-control-allow-headers": "content-type",
  });
}

export async function readJson(c: Context<AppEnv>): Promise<unknown> {
  try {
    return await c.req.json();
  } catch {
    return undefined;
  }
}
