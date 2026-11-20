import type { CopyLocale } from "../contracts";
import type { CopyCatalog } from "./catalog";
import { enUS } from "./en-US";
import { zhCN } from "./zh-CN";

export function copyFor(locale: CopyLocale): CopyCatalog {
  switch (locale) {
    case "zh-CN":
      return zhCN;
    case "en-US":
      return enUS;
    default: {
      const unexpected: never = locale;
      throw new Error(`Unknown locale: ${String(unexpected)}`);
    }
  }
}
