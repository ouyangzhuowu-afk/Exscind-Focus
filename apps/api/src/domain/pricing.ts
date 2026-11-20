import type { LicenseTier } from "@aegis/core";

/** Pro+ list price. Buyout holders pay half, for life. */
export const PRO_PLUS_LIST_PRICE_USD = 29;
export const PRO_PLUS_BUYOUT_PRICE_USD = 14.5;

/**
 * Every valid buyout (`pro` or `pro_ai`) keeps the lifetime 50% Pro+ rate.
 * Early bird, regular Pro, ¥40 / $10 upgrades, and V2.5 `pro_ai` all qualify.
 */
export function isProPlusDiscountEligible(tier: LicenseTier): boolean {
  switch (tier) {
    case "pro":
    case "pro_ai":
      return true;
    case "free":
      return false;
    default: {
      const exhaustive: never = tier;
      return exhaustive;
    }
  }
}

export function proPlusAnnualPriceUsd(eligible: boolean): number {
  return eligible ? PRO_PLUS_BUYOUT_PRICE_USD : PRO_PLUS_LIST_PRICE_USD;
}
