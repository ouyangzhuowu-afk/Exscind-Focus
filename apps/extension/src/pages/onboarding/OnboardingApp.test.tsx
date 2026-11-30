import { readFileSync } from "node:fs";
import path from "node:path";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { presetSiteOrder } from "@aegis/rules";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_ONBOARDING_SITES, OnboardingApp } from "./OnboardingApp";

afterEach(() => {
  cleanup();
});

describe("OnboardingApp 60s first focus lock", () => {
  it("pre-selects 2 core distraction sites per locale while rendering all 10 brand cards with icons", () => {
    for (const locale of ["zh-CN", "en-US"] as const) {
      const defaults = DEFAULT_ONBOARDING_SITES[locale];
      const { container, unmount } = render(
        <OnboardingApp
          incognito={false}
          locale={locale}
          onOpenIncognito={() => undefined}
          onFinish={() => undefined}
        />,
      );

      const cards = container.querySelectorAll(".site-card[data-site]");
      expect(cards.length).toBe(presetSiteOrder.length);

      for (const site of presetSiteOrder) {
        const card = container.querySelector(
          `.site-card[data-site="${site}"]`,
        ) as HTMLButtonElement | null;
        expect(card, `missing site card for ${site} (${locale})`).not.toBeNull();
        expect(card?.getAttribute("aria-pressed")).toBe(defaults.includes(site) ? "true" : "false");
        expect(card?.querySelector(".site-card-brand svg")).not.toBeNull();
      }

      const firstCard = container.querySelector(
        `.site-card[data-site="${presetSiteOrder[0]}"]`,
      ) as HTMLButtonElement;
      const before = firstCard.getAttribute("aria-pressed");
      fireEvent.click(firstCard);
      expect(firstCard.getAttribute("aria-pressed")).toBe(before === "true" ? "false" : "true");

      unmount();
    }
  });

  it("guides the user to start a 15-min Focus Lock in step 2 and gives optional site preview or finish in step 3", async () => {
    const onStartLock = vi.fn().mockResolvedValue(undefined);
    const onOpenSite = vi.fn();
    const onFinish = vi.fn();
    const { container } = render(
      <OnboardingApp
        incognito={false}
        locale="zh-CN"
        onOpenIncognito={() => undefined}
        onStartLock={onStartLock}
        onOpenSite={onOpenSite}
        onFinish={onFinish}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "选好了，下一步 →" }));
    expect(screen.getByRole("heading", { name: "现在就给自己踩一脚刹车" })).toBeTruthy();

    fireEvent.click(screen.getByRole("switch", { name: "顺便开启每晚 23:00 自动锁（防深夜连刷）" }));
    fireEvent.click(screen.getByRole("button", { name: /开启 15 分钟专注锁并看效果/ }));

    await waitFor(() => {
      expect(onStartLock).toHaveBeenCalledWith(["bilibili", "zhihu"], 15, true);
    });
    expect(await screen.findByRole("heading", { name: "已经开始护航了" })).toBeTruthy();
    expect(container.querySelector(".onboard-lock-status")).not.toBeNull();

    // User can choose any selected site or finish directly without forced redirect.
    expect(screen.getByRole("button", { name: "打开 B 站 →" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "打开 知乎 →" }));
    expect(onOpenSite).toHaveBeenCalledWith("https://www.zhihu.com/");

    fireEvent.click(screen.getByRole("button", { name: "完成并关闭" }));
    expect(onFinish).toHaveBeenCalledWith(["bilibili", "zhihu"], true);
  });

  it("supports skipping the lock in step 2 and choosing any selected site in EN step 3", async () => {
    const onSkipLock = vi.fn().mockResolvedValue(undefined);
    const onOpenSite = vi.fn();
    const onFinish = vi.fn();
    render(
      <OnboardingApp
        incognito
        locale="en-US"
        onOpenIncognito={() => undefined}
        onSkipLock={onSkipLock}
        onOpenSite={onOpenSite}
        onFinish={onFinish}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Continue →" }));
    fireEvent.click(screen.getByRole("button", { name: "Skip lock for now" }));

    await waitFor(() => {
      expect(onSkipLock).toHaveBeenCalledWith(["youtube", "reddit"], false);
    });
    expect(await screen.findByRole("heading", { name: "Feed cleanup is active" })).toBeTruthy();

    expect(screen.getByRole("button", { name: "Open YouTube →" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Open Reddit →" }));
    expect(onOpenSite).toHaveBeenCalledWith("https://www.reddit.com/");

    fireEvent.click(screen.getByRole("button", { name: "Done & close" }));
    expect(onFinish).toHaveBeenCalledWith(["youtube", "reddit"], false);
  });

  it("keeps per-platform brand accent selectors in sync across pills, tabs, and onboarding cards", () => {
    const css = readFileSync(
      path.resolve(__dirname, "../../ui/extension.css"),
      "utf8",
    );

    for (const site of presetSiteOrder) {
      expect(css).toContain(`.site-pill[data-site="${site}"][aria-checked="true"]`);
      expect(css).toContain(`.site-tab[data-site="${site}"][aria-selected="true"]`);
      expect(css).toContain(`.site-card[data-site="${site}"][aria-pressed="true"]`);
    }
  });
});
