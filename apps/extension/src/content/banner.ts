import type { CopyLocale } from "@aegis/core";
import { markUntranslatable } from "./untranslatable";

export interface DeviationBanner {
  body: string;
  primary: string;
  secondary: string;
  dismiss: string;
  locale?: CopyLocale;
}

const HOST_ID = "aegis-l1-host";
const actionHandlers = new WeakMap<HTMLElement, (action: "return" | "allow" | "end") => void>();

export function mountDeviationBanner(
  doc: Document,
  banner: DeviationBanner,
  onAction: (action: "return" | "allow" | "end") => void,
  now: Date = new Date(),
): void {
  const dark = now.getHours() >= 23 || now.getHours() < 6;
  const locale: CopyLocale =
    banner.locale ?? (doc.documentElement.dataset.aegisLocale === "en-US" ? "en-US" : "zh-CN");
  const key = JSON.stringify([banner.body, banner.primary, banner.secondary, banner.dismiss, locale, dark]);
  const existing = doc.getElementById(HOST_ID);
  if (existing && existing.dataset.exscindBannerKey === key) {
    actionHandlers.set(existing, onAction);
    return;
  }
  existing?.remove();
  const host = doc.createElement("div");
  host.id = HOST_ID;
  host.dataset.exscindBannerKey = key;
  markUntranslatable(host, locale);
  actionHandlers.set(host, onAction);
  const shadow = host.attachShadow({ mode: "open" });
  const bg = dark ? "#16191D" : "#fff";
  const fg = dark ? "#ECEBE6" : "#18181B";
  const line = dark ? "#2B3038" : "#E6E4DC";
  const sage = dark ? "#5FA387" : "#3B6E5C";
  const ochre = dark ? "#D68A4A" : "#B4692D";
  const ink = dark ? "#0E1012" : "#F7F6F2";
  const muted = dark ? "#8E939D" : "#66655F";
  const veil = dark ? "#fff4" : "#0005";
  const hoverSoft = dark ? "#ffffff12" : "#00000008";
  const hoverGhost = dark ? "#ffffff0d" : "#00000006";
  shadow.innerHTML =
    `<style>:host{position:fixed;inset:0;z-index:2147483647;background:${veil}}.bar{position:fixed;top:64px;left:0;right:0;margin:0 auto;box-sizing:border-box;width:min(680px,calc(100vw - 32px));padding:14px 18px;border-radius:12px;display:flex;flex-direction:column;gap:10px;background:${bg};color:${fg};border:1px solid ${line};font:13px/1.5 Inter,"Noto Sans SC","PingFang SC",sans-serif;box-shadow:0 16px 40px -12px rgba(0,0,0,.35)}.r{display:flex;align-items:flex-start;gap:8px}.d{width:6px;height:6px;border-radius:50%;background:${ochre};flex:none;margin-top:6px}.c{flex:1;min-width:0}.a{display:flex;align-items:center;gap:8px;flex-wrap:wrap}button{font:inherit;white-space:nowrap;height:32px;padding:0 12px;display:grid;place-items:center;border-radius:8px;background:none;cursor:pointer;transition:background-color 140ms ease,border-color 140ms ease,filter 140ms ease,transform 100ms ease}button:active{transform:scale(0.98)}button:focus-visible{outline:2px solid ${sage};outline-offset:2px}.p{background:${sage};color:${ink};border:1px solid ${sage}}.p:hover{filter:brightness(1.08)}.s{color:${fg};border:1px solid ${line}}.s:hover{background:${hoverSoft}}.x{color:${muted};border:0}.x:hover{color:${fg};background:${hoverGhost}}</style>` +
    `<div class=bar role=status><div class=r><i class=d></i><span class=c></span></div><div class=a><button type=button class=p data-a=return></button><button type=button class=s data-a=allow></button><button type=button class=x data-a=end></button></div></div>`;
  const bar = shadow.querySelector(".bar");
  if (bar) markUntranslatable(bar, locale);
  const copy = shadow.querySelector(".c");
  if (copy) copy.textContent = banner.body;
  const labels: Record<string, string> = {
    return: banner.primary,
    allow: banner.secondary,
    end: banner.dismiss,
  };
  shadow.querySelectorAll("button").forEach((button) => {
    const act = button.getAttribute("data-a");
    if (act && labels[act]) button.textContent = labels[act];
    button.addEventListener("click", () => {
      const handler = actionHandlers.get(host);
      if (act && handler) handler(act as "return" | "allow" | "end");
      host.remove();
    });
  });
  (doc.body ?? doc.documentElement).appendChild(host);
}

export function unmountDeviationBanner(doc: Document): void {
  doc.getElementById(HOST_ID)?.remove();
}
