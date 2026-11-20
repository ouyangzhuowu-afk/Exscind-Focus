function trimBase(value: string | undefined): string {
  if (value === undefined) return "";
  return value.trim().replace(/\/$/, "");
}

export function apiBaseUrl(configured: string | undefined = import.meta.env.VITE_API_BASE_URL): string {
  const trimmed = trimBase(configured);
  if (trimmed.length > 0) return trimmed;
  return "https://api.exscind.app";
}

export function webBaseUrl(configured: string | undefined = import.meta.env.VITE_WEB_BASE_URL): string {
  return trimBase(configured);
}

const api = apiBaseUrl();

export const FEEDBACK_URL = `${api}/v1/feedback/temp-pause`;
export const RULES_URL = `${api}/v1/rules/manifest.json`;
export const ACTIVATE_URL = `${api}/v1/license/activate`;
export const UNBIND_URL = `${api}/v1/license/unbind`;
