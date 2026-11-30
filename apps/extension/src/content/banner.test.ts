import { describe, expect, it } from "vitest";
import { mountDeviationBanner, unmountDeviationBanner } from "./banner";

describe("deviation banner", () => {
  it("keeps the locked two-row bar and nowrap actions", () => {
    const actions: string[] = [];
    mountDeviationBanner(
      document,
      {
        body: "检测到当前页面与目标关联度较低。",
        primary: "回到刚才的思路",
        secondary: "与任务相关，放行本域 15 分钟",
        dismiss: "结束本次意图会话",
      },
      (action) => actions.push(action),
    );
    const host = document.getElementById("aegis-l1-host");
    const style = host?.shadowRoot?.querySelector("style")?.textContent ?? "";
    const bar = host?.shadowRoot?.querySelector(".bar");
    expect(style).toContain("top:64px");
    expect(style).toContain("width:min(680px,calc(100vw - 32px))");
    expect(style).toContain("flex-direction:column");
    expect(style).toContain("white-space:nowrap");
    expect(style).toContain("height:32px");
    expect(style).toContain("cursor:pointer");
    expect(bar?.querySelector(".r .c")?.textContent).toBe("检测到当前页面与目标关联度较低。");
    expect(bar?.querySelectorAll(".a button")).toHaveLength(3);
    host?.shadowRoot?.querySelector<HTMLButtonElement>(".a [data-a=return]")?.click();
    expect(actions).toEqual(["return"]);
    unmountDeviationBanner(document);
  });

  it("reuses the existing banner node on identical re-mount without losing the latest callback", () => {
    const first: string[] = [];
    const second: string[] = [];
    const sample = {
      body: "检测到当前页面与目标关联度较低。",
      primary: "回到刚才的思路",
      secondary: "与任务相关，放行本域 15 分钟",
      dismiss: "结束本次意图会话",
    };
    const noon = new Date(2026, 10, 20, 12, 0, 0);
    mountDeviationBanner(document, sample, (action) => first.push(action), noon);
    const host = document.getElementById("aegis-l1-host");
    mountDeviationBanner(document, sample, (action) => second.push(action), noon);
    expect(document.getElementById("aegis-l1-host")).toBe(host);
    host?.shadowRoot?.querySelector<HTMLButtonElement>("[data-a=allow]")?.click();
    expect(first).toEqual([]);
    expect(second).toEqual(["allow"]);
    expect(document.getElementById("aegis-l1-host")).toBeNull();
  });

  it("stays up until one of the three actions is chosen", () => {
    const actions: string[] = [];
    const noon = new Date(2026, 10, 20, 12, 0, 0);
    const night = new Date(2026, 10, 20, 23, 30, 0);
    const sample = {
      body: "检测到当前页面与目标关联度较低。",
      primary: "回到刚才的思路",
      secondary: "与任务相关，放行本域 15 分钟",
      dismiss: "结束本次意图会话",
    };

    mountDeviationBanner(document, sample, () => undefined, night);
    expect(document.getElementById("aegis-l1-host")?.shadowRoot?.querySelector("style")?.textContent).toContain("background:#fff4");
    unmountDeviationBanner(document);

    for (const action of ["return", "allow", "end"] as const) {
      actions.length = 0;
      mountDeviationBanner(document, sample, (chosen) => actions.push(chosen), noon);
      const host = document.getElementById("aegis-l1-host");
      const root = host?.shadowRoot;
      const style = root?.querySelector("style")?.textContent ?? "";
      expect(host).not.toBeNull();
      expect(style).toContain(":host{position:fixed;inset:0;");
      expect(style).toContain("background:#0005");
      expect(style).not.toContain("pointer-events:none");
      const buttons = [...(root?.querySelectorAll("button") ?? [])];
      expect(buttons.map((button) => button.getAttribute("data-a"))).toEqual(["return", "allow", "end"]);

      host?.click();
      root?.querySelector(".bar")?.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
      root?.querySelector(".c")?.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
      for (const type of ["keydown", "keyup"] as const) {
        const event = new KeyboardEvent(type, { key: "Escape", code: "Escape", bubbles: true, cancelable: true });
        window.dispatchEvent(event);
        document.dispatchEvent(event);
        host?.dispatchEvent(event);
      }

      expect(document.getElementById("aegis-l1-host")).toBe(host);
      expect(actions).toEqual([]);
      root?.querySelector<HTMLButtonElement>(`[data-a=${action}]`)?.click();
      expect(actions).toEqual([action]);
      expect(document.getElementById("aegis-l1-host")).toBeNull();
    }
  });

  it("marks the deviation banner host and shadow bar as untranslatable in EN mode", () => {
    mountDeviationBanner(
      document,
      {
        body: "This page looks off-topic.",
        primary: "Back to focus",
        secondary: "Allow site 15m",
        dismiss: "End session",
        locale: "en-US",
      },
      () => undefined,
    );
    const host = document.getElementById("aegis-l1-host");
    const bar = host?.shadowRoot?.querySelector(".bar");
    expect(host?.getAttribute("translate")).toBe("no");
    expect(host?.classList.contains("notranslate")).toBe(true);
    expect(host?.getAttribute("lang")).toBe("en");
    expect(bar?.getAttribute("translate")).toBe("no");
    expect(bar?.classList.contains("notranslate")).toBe(true);
    expect(bar?.getAttribute("lang")).toBe("en");
    unmountDeviationBanner(document);
  });
});
