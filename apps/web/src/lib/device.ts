export type ClientDevice = "mobile" | "edge" | "chrome" | "desktop";

export function detectClientDevice(
  ua: string = typeof navigator !== "undefined" ? navigator.userAgent : "",
): ClientDevice {
  if (/Android|iPhone|iPad|iPod|Mobile/i.test(ua)) return "mobile";
  if (/Edg\//i.test(ua)) return "edge";
  if (/Chrome\//i.test(ua)) return "chrome";
  return "desktop";
}
