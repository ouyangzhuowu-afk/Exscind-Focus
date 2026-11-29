import type { LicenseRegion } from "@aegis/core";

export const APP_VERSION = "1.8.2";
export const APP_VERSION_TAG = `v${APP_VERSION}`;
export const BETA_ZIP_FALLBACK = "/downloads/exscind-v1.8.2.zip";
export const CHROME_STORE_DEFAULT_URL =
  "https://chromewebstore.google.com/detail/exscind/jljohpnngjgchmabmaofcconaeppkhno";
export const EDGE_STORE_DEFAULT_URL =
  "https://microsoftedge.microsoft.com/addons/detail/exscind-%E5%89%94%E5%88%83/hkdnibigpfifkodjpimdhiinnkgjjoim";
export const BETA_BACKUP_FALLBACK = CHROME_STORE_DEFAULT_URL;

export type CheckoutPlan = "quarterly" | "annual" | "lifetime";

export function checkoutUrl(
  region: LicenseRegion,
  plan: CheckoutPlan,
  env: {
    readonly cnQuarterly?: string | undefined;
    readonly cnAnnual?: string | undefined;
    readonly cnLifetime?: string | undefined;
    readonly globalQuarterly?: string | undefined;
    readonly globalAnnual?: string | undefined;
    readonly globalLifetime?: string | undefined;
  } = {
    cnQuarterly: import.meta.env.VITE_CHECKOUT_CN_QUARTERLY_URL,
    cnAnnual: import.meta.env.VITE_CHECKOUT_CN_ANNUAL_URL,
    cnLifetime: import.meta.env.VITE_CHECKOUT_CN_LIFETIME_URL,
    globalQuarterly: import.meta.env.VITE_CHECKOUT_GLOBAL_QUARTERLY_URL,
    globalAnnual: import.meta.env.VITE_CHECKOUT_GLOBAL_ANNUAL_URL,
    globalLifetime: import.meta.env.VITE_CHECKOUT_GLOBAL_LIFETIME_URL,
  },
): string | null {
  const raw =
    region === "cn"
      ? plan === "quarterly"
        ? env.cnQuarterly
        : plan === "annual"
          ? env.cnAnnual
          : env.cnLifetime
      : plan === "quarterly"
        ? env.globalQuarterly
        : plan === "annual"
          ? env.globalAnnual
          : env.globalLifetime;
  if (raw === undefined) return null;
  const trimmed = raw.trim();
  if (trimmed.length === 0) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" ? trimmed : null;
  } catch {
    return null;
  }
}

export function isPublicBeta(mode: string | undefined = import.meta.env.VITE_RELEASE_MODE): boolean {
  return mode === "public_beta";
}

export function installUrl(configured: string | undefined = import.meta.env.VITE_INSTALL_URL): string {
  if (configured === undefined) return "#install";
  const trimmed = configured.trim();
  if (trimmed.length === 0) return "#install";
  return trimmed;
}

export function betaZipUrl(configured: string | undefined = import.meta.env.VITE_BETA_ZIP_URL): string {
  return configuredOrFallback(configured, BETA_ZIP_FALLBACK);
}

export function betaBackupUrl(configured: string | undefined = import.meta.env.VITE_BETA_BACKUP_URL): string {
  return configuredOrFallback(configured, BETA_BACKUP_FALLBACK);
}

export function betaSha256(configured: string | undefined = import.meta.env.VITE_BETA_SHA256): string | null {
  if (configured === undefined) return null;
  const trimmed = configured.trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(trimmed)) return null;
  return trimmed;
}

export function isDownloadAddress(value: string): boolean {
  if (value.startsWith("/") && !value.startsWith("//")) return value.length > 1;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function opensInstallGuide(
  mode: string | undefined = import.meta.env.VITE_RELEASE_MODE,
  install: string | undefined = import.meta.env.VITE_INSTALL_URL,
  webBase: string | undefined = import.meta.env.VITE_WEB_BASE_URL,
): boolean {
  if (mode !== "public_beta" && mode !== "ga") return false;
  return pointsAtThisSite(installUrl(install), webBase);
}

function configuredOrFallback(configured: string | undefined, fallback: string): string {
  if (configured === undefined) return fallback;
  const trimmed = configured.trim();
  if (trimmed.length === 0) return fallback;
  return trimmed;
}

function pointsAtThisSite(href: string, webBase: string | undefined): boolean {
  if (href === "#install" || href.startsWith("#install?")) return true;
  if (webBase === undefined) return false;
  const base = webBase.trim().replace(/\/+$/, "");
  if (base.length === 0) return false;
  return href === base || href.startsWith(`${base}/`) || href.startsWith(`${base}?`) || href.startsWith(`${base}#`);
}

export function edgeStoreUrl(
  configured: string | undefined = import.meta.env.VITE_EDGE_STORE_URL,
): string {
  if (configured !== undefined) {
    const trimmed = configured.trim();
    if (trimmed.length > 0) {
      try {
        const parsed = new URL(trimmed);
        if (parsed.protocol === "https:") return trimmed;
      } catch {
        // Fall through to default Edge Add-ons URL.
      }
    }
  }
  return EDGE_STORE_DEFAULT_URL;
}

export function chromeStoreUrl(
  configured: string | undefined = import.meta.env.VITE_CHROME_STORE_URL,
): string {
  if (configured !== undefined) {
    const trimmed = configured.trim();
    if (trimmed.length > 0) {
      try {
        const parsed = new URL(trimmed);
        if (
          parsed.protocol === "https:" &&
          (parsed.hostname === "chromewebstore.google.com" ||
            parsed.hostname === "chrome.google.com")
        ) {
          return trimmed;
        }
      } catch {
        // Fall through to default Chrome Web Store URL.
      }
    }
  }
  return CHROME_STORE_DEFAULT_URL;
}

export function supportEmail(
  configured: string | undefined = import.meta.env.VITE_SUPPORT_EMAIL,
): string | null {
  if (configured === undefined) return null;
  const trimmed = configured.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ? trimmed : null;
}

export function isRedeemPath(pathname: string): boolean {
  return pathname === "/redeem" || pathname === "/redeem/";
}

export function apiBase(
  configured: string | undefined = import.meta.env.VITE_API_BASE_URL ?? import.meta.env.VITE_AEGIS_API_URL,
): string | null {
  if (configured === undefined) return null;
  const trimmed = configured.trim();
  if (trimmed.length === 0) return null;
  return trimmed.replace(/\/$/, "");
}
