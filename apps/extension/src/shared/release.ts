import type { LicenseTier } from "@aegis/core";

/** Locked Stage A copy. Popup and the site use these sentences. */
export const PUBLIC_BETA_LABEL_ZH = "V1.1 公开测试版 · 全部本地能力免费体验";
export const PUBLIC_BETA_LABEL_EN = "V1.1 public beta · All local capabilities are free to try";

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
