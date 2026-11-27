import type { CopyLocale } from "@aegis/core";

export type LocalePreference = "auto" | CopyLocale;

export function detectBrowserLocale(): CopyLocale {
  try {
    const extLang =
      typeof chrome !== "undefined" && chrome.i18n?.getUILanguage
        ? chrome.i18n.getUILanguage()
        : "";
    const lang = (extLang || (typeof navigator !== "undefined" ? navigator.language : "") || "en")
      .toLowerCase();
    return lang.startsWith("zh") ? "zh-CN" : "en-US";
  } catch {
    return "en-US";
  }
}

export function normalizeLocalePreference(value: unknown): LocalePreference {
  if (value === "zh-CN" || value === "en-US" || value === "auto") return value;
  return "auto";
}

export function resolveLocale(preference?: LocalePreference): CopyLocale {
  if (preference === "zh-CN" || preference === "en-US") return preference;
  return detectBrowserLocale();
}
