export const DAY_MS = 24 * 60 * 60 * 1000;
export const CIRCUIT_WINDOW_MS = DAY_MS;
export const CIRCUIT_UNIQUE_LIMIT = 10;
export const DEVICE_LIMIT = 3;
export const UNBIND_LIMIT = 3;
export const UNBIND_WINDOW_MS = 30 * DAY_MS;
/**
 * One temp-pause request per IP inside this window.
 * The approved threat is ten forged day buckets inside one second.
 */
export const FEEDBACK_BURST_WINDOW_MS = 1000;

/** Calendar day in UTC. Device lists expose this and nothing finer. */
export function utcDate(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

export function isUtcDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}
