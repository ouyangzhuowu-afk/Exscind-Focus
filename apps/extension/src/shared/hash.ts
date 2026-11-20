export function randomHex(bytes: number): string {
  const buffer = new Uint8Array(bytes);
  crypto.getRandomValues(buffer);
  return [...buffer].map((value) => value.toString(16).padStart(2, "0")).join("");
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((item) => item.toString(16).padStart(2, "0")).join("");
}

/** SHA-256(localRandomSalt + YYYY-MM-DD), first 16 hex characters. */
export async function dayBucket(salt: string, day: string): Promise<string> {
  const digest = await sha256Hex(`${salt}${day}`);
  return digest.slice(0, 16);
}
