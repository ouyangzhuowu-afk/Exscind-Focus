import { beforeEach, describe, expect, it } from "vitest";
import { syncPortal } from "./portal";

describe("calm home portal", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    const root = document.documentElement;
    root.removeAttribute("data-aegis-active");
    root.removeAttribute("data-aegis-cat-home");
    root.removeAttribute("data-aegis-route");
    root.removeAttribute("data-aegis-site");
  });

  it("mounts Shadow DOM calm card on bilibili.home and unmounts when home category turns off", () => {
    const root = document.documentElement;
    root.setAttribute("data-aegis-active", "1");
    root.setAttribute("data-aegis-cat-home", "1");
    root.setAttribute("data-aegis-site", "bilibili");
    root.setAttribute("data-aegis-route", "bilibili.home");

    syncPortal(document);
    const host = document.getElementById("exscind-calm-portal");
    expect(host).not.toBeNull();
    expect(host?.shadowRoot?.textContent).toContain("B 站首页推荐已静默");
    expect(host?.shadowRoot?.textContent).toContain("关注动态");
    expect(host?.shadowRoot?.textContent).toContain("临时查看原首页 15 分钟");

    root.setAttribute("data-aegis-cat-home", "0");
    syncPortal(document);
    expect(document.getElementById("exscind-calm-portal")).toBeNull();
  });

  it("mounts on Xiaohongshu RED and live halls and stays off profile pages", () => {
    const root = document.documentElement;
    root.setAttribute("data-aegis-active", "1");
    root.setAttribute("data-aegis-cat-section", "1");
    root.setAttribute("data-aegis-site", "xiaohongshu");
    root.setAttribute("data-aegis-route", "xiaohongshu.section");
    window.history.pushState({}, "", "/red_video");

    syncPortal(document);
    expect(document.getElementById("exscind-calm-portal")?.shadowRoot?.textContent).toContain(
      "小红书 RED 推荐已静默",
    );

    window.history.pushState({}, "", "/livelist");
    syncPortal(document);
    expect(document.getElementById("exscind-calm-portal")?.shadowRoot?.textContent).toContain(
      "小红书直播广场已静默",
    );

    window.history.pushState({}, "", "/user/profile/abc");
    syncPortal(document);
    expect(document.getElementById("exscind-calm-portal")).toBeNull();
  });

  it("stays unmounted on non-home video routes", () => {
    const root = document.documentElement;
    root.setAttribute("data-aegis-active", "1");
    root.setAttribute("data-aegis-cat-home", "1");
    root.setAttribute("data-aegis-site", "bilibili");
    root.setAttribute("data-aegis-route", "bilibili.video");

    syncPortal(document);
    expect(document.getElementById("exscind-calm-portal")).toBeNull();
  });
});
