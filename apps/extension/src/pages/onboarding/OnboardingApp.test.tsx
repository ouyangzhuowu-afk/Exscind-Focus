import { readFileSync } from "node:fs";
import path from "node:path";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { presetSiteOrder } from "@aegis/rules";
import { afterEach, describe, expect, it } from "vitest";
import { OnboardingApp } from "./OnboardingApp";

afterEach(() => {
  cleanup();
});

describe("OnboardingApp site cards", () => {
  it("renders all 10 platforms with data-site, brand icon, and toggleable pressed state in zh-CN and en-US", () => {
    for (const locale of ["zh-CN", "en-US"] as const) {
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
        expect(card?.getAttribute("aria-pressed")).toBe("true");
        expect(card?.querySelector(".site-card-brand svg")).not.toBeNull();
      }

      const firstCard = container.querySelector(
        `.site-card[data-site="${presetSiteOrder[0]}"]`,
      ) as HTMLButtonElement;
      fireEvent.click(firstCard);
      expect(firstCard.getAttribute("aria-pressed")).toBe("false");
      fireEvent.click(firstCard);
      expect(firstCard.getAttribute("aria-pressed")).toBe("true");

      unmount();
    }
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
