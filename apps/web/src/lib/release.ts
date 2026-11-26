export const BETA_ZIP_FALLBACK = "/downloads/exscind-v1.2.0-beta.zip";
export const BETA_BACKUP_FALLBACK = "https://github.com/ouyangzhuowu-afk/Exscind/releases/latest";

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
  if (!isPublicBeta(mode)) return false;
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

export function isPrivacyPath(pathname: string): boolean {
  return pathname === "/privacy" || pathname === "/privacy/";
}
