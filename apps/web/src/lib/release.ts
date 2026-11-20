export function isPublicBeta(mode: string | undefined = import.meta.env.VITE_RELEASE_MODE): boolean {
  return mode === "public_beta";
}

export function installUrl(configured: string | undefined = import.meta.env.VITE_INSTALL_URL): string {
  if (configured === undefined) return "#install";
  const trimmed = configured.trim();
  if (trimmed.length === 0) return "#install";
  return trimmed;
}

export function isPrivacyPath(pathname: string): boolean {
  return pathname === "/privacy" || pathname === "/privacy/";
}
