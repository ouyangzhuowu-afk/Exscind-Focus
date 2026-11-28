import type { CopyLocale } from "@aegis/core";
import type { ExtraSitesCopy, LandingCopy, ModalsCopy } from "./types";

export * from "./types";

export async function loadLandingCopy(locale: CopyLocale): Promise<LandingCopy> {
  switch (locale) {
    case "zh-CN":
      return (await import("./zh")).zhCN;
    case "en-US":
      return (await import("./en")).enUS;
    default: {
      const unexpected: never = locale;
      throw new Error(`Unknown locale: ${String(unexpected)}`);
    }
  }
}

export async function loadExtraSites(locale: CopyLocale): Promise<ExtraSitesCopy> {
  switch (locale) {
    case "zh-CN":
      return (await import("./zhExtraSites")).zhExtraSites;
    case "en-US":
      return (await import("./enExtraSites")).enExtraSites;
    default: {
      const unexpected: never = locale;
      throw new Error(`Unknown locale: ${String(unexpected)}`);
    }
  }
}

export async function loadModalsCopy(locale: CopyLocale): Promise<ModalsCopy> {
  switch (locale) {
    case "zh-CN":
      return (await import("./zhModals")).zhModals;
    case "en-US":
      return (await import("./enModals")).enModals;
    default: {
      const unexpected: never = locale;
      throw new Error(`Unknown locale: ${String(unexpected)}`);
    }
  }
}
