function trimBase(value: string | undefined): string {
  if (value === undefined) return "";
  return value.trim().replace(/\/$/, "");
}

export function apiBaseUrl(configured: string | undefined = import.meta.env.VITE_API_BASE_URL): string {
  const trimmed = trimBase(configured);
  if (trimmed.length > 0) return trimmed;
  return "https://api.exscind.app";
}

export const DEFAULT_WEB_URL = "https://exscind.app";

export function webBaseUrl(configured: string | undefined = import.meta.env.VITE_WEB_BASE_URL): string {
  return trimBase(configured);
}

export function officialSiteUrl(configured: string | undefined = import.meta.env.VITE_WEB_BASE_URL): string {
  return webBaseUrl(configured) || DEFAULT_WEB_URL;
}

const api = apiBaseUrl();

export const FEEDBACK_URL = `${api}/v1/feedback/temp-pause`;
export const REPORT_FEEDBACK_URL = `${api}/v1/feedback/report`;
export const RULES_URL = `${api}/v1/rules/manifest.json`;
export const ACTIVATE_URL = `${api}/v1/license/activate`;
export const LICENSE_STATUS_URL = `${api}/v1/license/status`;
export const UNBIND_URL = `${api}/v1/license/unbind`;
