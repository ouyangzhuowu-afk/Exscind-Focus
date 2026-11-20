function toHex(bytes: Uint8Array): string {
  let hex = "";
  for (const byte of bytes) {
    hex += byte.toString(16).padStart(2, "0");
  }
  return hex;
}

/** Length-independent compare so a bad signature does not exit early. */
export function timingSafeEqualString(left: string, right: string): boolean {
  const encoder = new TextEncoder();
  const a = encoder.encode(left);
  const b = encoder.encode(right);
  const length = Math.max(a.length, b.length);
  let mismatch = a.length === b.length ? 0 : 1;
  for (let index = 0; index < length; index += 1) {
    const av = a[index] ?? 0;
    const bv = b[index] ?? 0;
    mismatch |= av ^ bv;
  }
  return mismatch === 0;
}

/**
 * Lemon Squeezy signs the raw request body with HMAC-SHA256 and sends the
 * hex digest in `X-Signature`. An optional `sha256=` prefix is accepted.
 */
export async function verifyHmacSha256(
  secret: string,
  body: string,
  signature: string | undefined,
): Promise<boolean> {
  if (secret.length === 0 || signature === undefined) return false;
  const normalized = signature.trim().toLowerCase().replace(/^sha256=/, "");
  if (!/^[0-9a-f]{64}$/.test(normalized)) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(body),
  );
  const expected = toHex(new Uint8Array(mac));
  return timingSafeEqualString(expected, normalized);
}
