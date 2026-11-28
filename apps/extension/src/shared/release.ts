import type { LicenseTier } from "@aegis/core";

/** Locked Stage A copy. Popup and the site use these sentences. */
export const PUBLIC_BETA_LABEL_ZH = "V1.5 · 全部本地能力免费使用";
export const PUBLIC_BETA_LABEL_EN = "V1.5 · All local capabilities are free to use";

export function isPublicBeta(mode: string | undefined = import.meta.env.VITE_RELEASE_MODE): boolean {
  return mode === "public_beta";
}

/**
 * Local capability tier for public beta and the 7-day no-card Pro trial.
 * The stored license tier stays whatever activation last wrote.
 */
export function capabilityTier(
  tier: LicenseTier,
  mode: string | undefined = import.meta.env.VITE_RELEASE_MODE,
  trialActive = false,
): LicenseTier {
  if (tier !== "free") return tier;
  if (mode === "public_beta" || trialActive) return "pro";
  return "free";
}
