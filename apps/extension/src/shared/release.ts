import type { LicenseTier } from "@aegis/core";

/** Locked Stage A copy. Popup and the site use these sentences. */
export const PUBLIC_BETA_LABEL_ZH = "V1.4 · 全部本地能力免费使用";
export const PUBLIC_BETA_LABEL_EN = "V1.4 · All local capabilities are free to use";

export function isPublicBeta(mode: string | undefined = import.meta.env.VITE_RELEASE_MODE): boolean {
  return mode === "public_beta";
}

/**
 * Local capability tier for the public beta.
 * The stored license tier stays whatever activation last wrote.
 */
export function capabilityTier(
  tier: LicenseTier,
  mode: string | undefined = import.meta.env.VITE_RELEASE_MODE,
): LicenseTier {
  if (mode === "public_beta" && tier === "free") return "pro";
  return tier;
}
