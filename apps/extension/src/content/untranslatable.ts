import type { CopyLocale } from "@aegis/core";

/** Marks injected Exscind UI containers as untranslatable in the extension's active locale. */
export function markUntranslatable(el: Element, locale: CopyLocale): void {
  el.setAttribute("translate", "no");
  el.setAttribute("lang", locale === "en-US" ? "en" : "zh-CN");
  el.classList.add("notranslate");
}
