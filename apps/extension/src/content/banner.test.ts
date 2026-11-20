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
    expect(bar?.querySelector(".r .c")?.textContent).toBe("检测到当前页面与目标关联度较低。");
    expect(bar?.querySelectorAll(".a button")).toHaveLength(3);
    host?.shadowRoot?.querySelector<HTMLButtonElement>(".a [data-a=return]")?.click();
    expect(actions).toEqual(["return"]);
    unmountDeviationBanner(document);
  });
});
