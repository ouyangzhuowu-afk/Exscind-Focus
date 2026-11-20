import type { Context } from "hono";
import type { AppEnv } from "./context";

const PRIVATE_HEADERS = {
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
} as const;

type Status = 200 | 400 | 401 | 404 | 409 | 422 | 429;

export function json(
  c: Context<AppEnv>,
  body: unknown,
  status: Status,
  headers: Record<string, string> = PRIVATE_HEADERS,
): Response {
  return c.json(body, status, headers);
}

/** Generic rejection. The body never echoes the request. */
export function rejectPayload(c: Context<AppEnv>): Response {
  return json(c, { ok: false, errorCode: "PAYLOAD_REJECTED" }, 400);
}

export async function readJson(c: Context<AppEnv>): Promise<unknown> {
  try {
    return await c.req.json();
  } catch {
    return undefined;
  }
}
