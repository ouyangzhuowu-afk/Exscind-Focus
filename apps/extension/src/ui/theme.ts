import { isNightProtection, zonedParts } from "@aegis/core";
import type { ThemeMode } from "../shared/model";

export function resolveTheme(mode: ThemeMode, nowMs: number, timeZone: string): "light" | "dark" {
  if (mode === "light") return "light";
  if (mode === "dark") return "dark";
  return isNightProtection(zonedParts(nowMs, timeZone)) ? "dark" : "light";
}

export function resolveGuardTheme(
  tamper: boolean,
  mode: ThemeMode,
  nowMs: number,
  timeZone: string,
): "light" | "dark" {
  if (tamper || isNightProtection(zonedParts(nowMs, timeZone))) return "dark";
  return resolveTheme(mode, nowMs, timeZone);
}
