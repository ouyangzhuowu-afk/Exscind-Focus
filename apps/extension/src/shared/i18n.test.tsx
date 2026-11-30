import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createFocusMachine, reduceFocus } from "@aegis/core";
import { extensionCopyFor } from "./i18n";
import { createPersisted, toSnapshot, type PublicSnapshot } from "./model";
import { PopupView } from "../pages/popup/PopupView";
import { OptionsApp } from "../pages/options/OptionsApp";
import { GuardApp } from "../pages/guard/GuardApp";
import { OnboardingApp } from "../pages/onboarding/OnboardingApp";
import { syncPortal, syncScrollSwitchLock } from "../content/portal";

const NOW = 1_700_000_000_000;
const HAN = /[\u4e00-\u9fff]/;

function setTestUrl(url: string): void {
  const happy = (window as unknown as { happyDOM?: { setURL: (next: string) => void } }).happyDOM;
  if (happy?.setURL) {
    happy.setURL(url);
    return;
  }
  window.history.pushState({}, "", url);
}

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  window.location.hash = "";
  document.body.innerHTML = "";
  syncScrollSwitchLock(window, "off");
  const root = document.documentElement;
  for (const attr of [
    "data-aegis-active",
    "data-aegis-locale",
    "data-aegis-cat-home",
    "data-aegis-cat-sidebar",
    "data-aegis-cat-section",
    "data-aegis-cat-nav",
    "data-aegis-route",
    "data-aegis-site",
  ]) {
    root.removeAttribute(attr);
  }
});

function enSnapshot(overrides?: Partial<PublicSnapshot>): PublicSnapshot {
  const persisted = createPersisted(NOW, "UTC");
  persisted.settings.locale = "en-US";
  return {
    ...toSnapshot(persisted, NOW),
    ...overrides,
  };
}

function visibleTextExcludingLocaleControls(container: HTMLElement): string {
  const clone = container.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('[data-locale-control="true"]').forEach((node) => node.remove());
  return clone.textContent ?? "";
}

function assertNoHanOutsideLocaleControls(container: HTMLElement, context: string): void {
  const text = visibleTextExcludingLocaleControls(container);
  const match = text.match(HAN);
  expect(match, `${context} leaked Han char "${match?.[0] ?? ""}" in: ${text}`).toBeNull();
}

describe("extension EN i18n zero-Han guarantees", () => {
  it("renders PopupView in EN across idle, pause valve, intent session, and focus lock with zero Han", () => {
    const { container, rerender } = render(
      <PopupView
        snapshot={enSnapshot()}
        tabUrl="https://www.bilibili.com/v/tech/"
        tabId={1}
        nowMs={NOW}
        error=""
        dispatch={() => undefined}
        onLedger={() => undefined}
        onSettings={() => undefined}
        onUnlock={() => undefined}
      />,
    );
    assertNoHanOutsideLocaleControls(container, "PopupView idle");
    fireEvent.click(container.querySelector("footer button.ghost")!);
    assertNoHanOutsideLocaleControls(container, "PopupView pause confirm");

    const lockedMachine = reduceFocus(
      createFocusMachine({ tier: "pro", timeZone: "UTC", nowMs: NOW }),
      { type: "start_ad_hoc", nowMs: NOW, durationMs: 25 * 60_000 },
    ).state;
    rerender(
      <PopupView
        snapshot={enSnapshot({
          focus: lockedMachine,
          intentActive: true,
          intentGoal: "Finish release notes",
          intentStartedAtMs: NOW - 65_000,
          intentEndsAtMs: null,
        })}
        tabUrl="https://www.douyin.com/follow"
        tabId={2}
        nowMs={NOW}
        error=""
        dispatch={() => undefined}
        onLedger={() => undefined}
        onSettings={() => undefined}
        onUnlock={() => undefined}
      />,
    );
    assertNoHanOutsideLocaleControls(container, "PopupView locked + unlimited intent");

    rerender(
      <PopupView
        snapshot={enSnapshot({
          trialActive: true,
          trialDaysRemaining: 1,
          weekElementsHidden: 25,
          trialReminderDismissed: false,
        })}
        tabUrl="https://www.youtube.com/"
        tabId={2}
        nowMs={NOW}
        error=""
        dispatch={() => undefined}
        onLedger={() => undefined}
        onSettings={() => undefined}
        onUnlock={() => undefined}
      />,
    );
    assertNoHanOutsideLocaleControls(container, "PopupView trial nudge");

    rerender(
      <PopupView
        snapshot={enSnapshot({
          trialActive: false,
          trialDaysRemaining: 0,
          effectiveTier: "free",
          effectiveSites: ["youtube", "x"],
          completedFocusLocks: 3,
          reviewPromptStatus: "pending",
        })}
        tabUrl="https://www.youtube.com/"
        tabId={2}
        nowMs={NOW}
        error=""
        dispatch={() => undefined}
        onLedger={() => undefined}
        onSettings={() => undefined}
        onUnlock={() => undefined}
      />,
    );
    assertNoHanOutsideLocaleControls(container, "PopupView review nudge");
    fireEvent.click(container.querySelector('button[data-site="reddit"]')!);
    assertNoHanOutsideLocaleControls(container, "PopupView upgrade card");

    const lockedSnap = enSnapshot({ focus: lockedMachine });
    const { container: optContainer } = render(
      <OptionsApp
        snapshot={lockedSnap}
        error=""
        dispatch={async () => ({ exportText: "", error: "" })}
      />,
    );
    assertNoHanOutsideLocaleControls(optContainer, "OptionsApp locked sites");
  });

  it("renders all 8 OptionsApp panels in EN (beta and paid tiers) with zero Han", () => {
    vi.stubEnv("VITE_RELEASE_MODE", "public_beta");
    const snap = enSnapshot();
    const { container, rerender } = render(
      <OptionsApp
        snapshot={snap}
        error=""
        dispatch={async () => ({ exportText: "", error: "" })}
      />,
    );
    const navButtons = Array.from(container.querySelectorAll("nav.options-nav .nav-item"));
    expect(navButtons.length).toBe(8);
    for (const btn of navButtons) {
      fireEvent.click(btn);
      assertNoHanOutsideLocaleControls(container, `OptionsApp beta tab ${btn.textContent}`);
    }

    vi.stubEnv("VITE_RELEASE_MODE", "ga");
    const paidSnap = enSnapshot({
      license: {
        ...snap.license,
        tier: "pro",
      },
      focus: {
        ...snap.focus,
        tier: "pro",
      },
    });
    rerender(
      <OptionsApp
        snapshot={paidSnap}
        error=""
        dispatch={async () => ({ exportText: "", error: "" })}
      />,
    );
    for (const btn of container.querySelectorAll("nav.options-nav .nav-item")) {
      fireEvent.click(btn);
      assertNoHanOutsideLocaleControls(container, `OptionsApp paid tab ${btn.textContent}`);
    }
  });

  it("renders GuardApp in EN across writing, tamper, cooldown, and release states with zero Han", () => {
    const lockedMachine = reduceFocus(
      createFocusMachine({ tier: "pro", timeZone: "UTC", nowMs: NOW }),
      { type: "start_ad_hoc", nowMs: NOW, durationMs: 25 * 60_000 },
    ).state;
    const writingMachine = reduceFocus(lockedMachine, {
      type: "begin_unlock",
      nowMs: NOW,
      extensionsTamper: false,
    }).state;
    expect(writingMachine.phase.kind).toBe("writing");
    const { container, rerender } = render(
      <GuardApp
        snapshot={enSnapshot({ focus: writingMachine })}
        tamper={false}
        dispatch={async () => ({ ok: true, error: "", snapshot: enSnapshot(), exportText: "", banner: null })}
      />,
    );
    assertNoHanOutsideLocaleControls(container, "GuardApp writing");
    const textarea = container.querySelector("textarea")!;
    fireEvent.paste(textarea, { clipboardData: { getData: () => "pasted" } });
    fireEvent.change(textarea, { target: { value: "aaaa ".repeat(15) } });
    assertNoHanOutsideLocaleControls(container, "GuardApp paste + duplicate hint");

    rerender(
      <GuardApp
        snapshot={enSnapshot({
          focus: {
            ...writingMachine,
            extensionsTamper: true,
            phase: { kind: "cooldown", elapsedMs: 10_000 },
          },
        })}
        tamper
        dispatch={async () => ({ ok: true, error: "", snapshot: enSnapshot(), exportText: "", banner: null })}
      />,
    );
    assertNoHanOutsideLocaleControls(container, "GuardApp tamper cooldown");

    const releasedMachine = reduceFocus(
      createFocusMachine({ tier: "pro", timeZone: "UTC", nowMs: NOW }),
      { type: "use_pass", nowMs: NOW },
    ).state;
    rerender(
      <GuardApp
        snapshot={enSnapshot({ focus: releasedMachine })}
        tamper={false}
        dispatch={async () => ({ ok: true, error: "", snapshot: enSnapshot(), exportText: "", banner: null })}
      />,
    );
    assertNoHanOutsideLocaleControls(container, "GuardApp temp release");
  });

  it("renders OnboardingApp steps 1-3 in EN with zero Han", () => {
    const { container } = render(
      <OnboardingApp
        incognito={false}
        locale="en-US"
        onOpenIncognito={() => undefined}
        onStartLock={() => undefined}
        onOpenSite={() => undefined}
        onFinish={() => undefined}
      />,
    );
    assertNoHanOutsideLocaleControls(container, "Onboarding step 1");
    fireEvent.click(container.querySelector(".nav-row .btn-primary") as HTMLButtonElement);
    assertNoHanOutsideLocaleControls(container, "Onboarding step 2");
    fireEvent.click(container.querySelector(".onboard-actions .btn-primary") as HTMLButtonElement);
    assertNoHanOutsideLocaleControls(container, "Onboarding step 3");
  });

  it("renders content portal calm cards and Douyin scroll lock toast in EN with zero Han", () => {
    const cases = [
      { site: "bilibili", route: "bilibili.home", url: "https://www.bilibili.com/" },
      { site: "youtube", route: "youtube.home", url: "https://www.youtube.com/" },
      { site: "zhihu", route: "zhihu.home", url: "https://www.zhihu.com/" },
      { site: "x", route: "x.home", url: "https://x.com/home" },
      { site: "xiaohongshu", route: "xiaohongshu.explore", url: "https://www.xiaohongshu.com/explore" },
      { site: "xiaohongshu", route: "xiaohongshu.section", url: "https://www.xiaohongshu.com/red_video" },
      { site: "douyin", route: "douyin.home", url: "https://www.douyin.com/jingxuan" },
      { site: "douyin", route: "douyin.section", url: "https://www.douyin.com/playlet" },
      { site: "douyin", route: "douyin.section", url: "https://www.douyin.com/minigame" },
      { site: "douyin", route: "douyin.section", url: "https://www.douyin.com/ai" },
      { site: "douyin", route: "douyin.section", url: "https://live.douyin.com/" },
      { site: "reddit", route: "reddit.home", url: "https://www.reddit.com/" },
      { site: "instagram", route: "instagram.reels", url: "https://www.instagram.com/reels/" },
      { site: "instagram", route: "instagram.explore", url: "https://www.instagram.com/explore/" },
      { site: "tiktok", route: "tiktok.home", url: "https://www.tiktok.com/" },
    ] as const;

    for (const entry of cases) {
      document.body.innerHTML = "";
      setTestUrl(entry.url);
      const root = document.documentElement;
      root.setAttribute("data-aegis-active", "1");
      root.setAttribute("data-aegis-locale", "en-US");
      root.setAttribute("data-aegis-site", entry.site);
      root.setAttribute("data-aegis-route", entry.route);
      root.setAttribute("data-aegis-cat-home", "1");
      root.setAttribute("data-aegis-cat-section", "1");
      root.setAttribute("data-aegis-cat-sidebar", "1");
      root.setAttribute("data-aegis-cat-nav", "1");
      syncPortal(document);
      const host = document.getElementById("exscind-calm-portal");
      const text = host?.shadowRoot?.textContent ?? "";
      expect(text.length, `${entry.url} portal missing`).toBeGreaterThan(20);
      expect(text.match(HAN), `${entry.url} leaked Han in: ${text}`).toBeNull();
      expect(host?.getAttribute("translate")).toBe("no");
      expect(host?.classList.contains("notranslate")).toBe(true);
      expect(host?.getAttribute("lang")).toBe("en");
      const card = host?.shadowRoot?.querySelector(".card");
      expect(card?.getAttribute("translate")).toBe("no");
      expect(card?.classList.contains("notranslate")).toBe(true);
      expect(card?.getAttribute("lang")).toBe("en");
      for (const chip of host?.shadowRoot?.querySelectorAll("a.chip") ?? []) {
        expect(chip.getAttribute("translate")).toBe("no");
        expect(chip.classList.contains("notranslate")).toBe(true);
        expect(chip.getAttribute("lang")).toBe("en");
      }
    }

    document.body.innerHTML = "";
    setTestUrl("https://www.douyin.com/follow");
    const root = document.documentElement;
    root.setAttribute("data-aegis-active", "1");
    root.setAttribute("data-aegis-locale", "en-US");
    root.setAttribute("data-aegis-site", "douyin");
    root.setAttribute("data-aegis-route", "douyin.section");
    syncScrollSwitchLock(window, "video");
    const wheel = new window.WheelEvent("wheel", { deltaY: 120, cancelable: true, bubbles: true });
    document.body.dispatchEvent(wheel);
    const toastHost = document.getElementById("exscind-scroll-lock-toast");
    const toastText = toastHost?.shadowRoot?.textContent ?? "";
    expect(toastText).toContain("Video locked");
    expect(toastText.match(HAN)).toBeNull();
    expect(toastHost?.getAttribute("translate")).toBe("no");
    expect(toastHost?.classList.contains("notranslate")).toBe(true);
    expect(toastHost?.getAttribute("lang")).toBe("en");
    const pill = toastHost?.shadowRoot?.querySelector(".pill");
    expect(pill?.getAttribute("translate")).toBe("no");
    expect(pill?.classList.contains("notranslate")).toBe(true);
    expect(pill?.getAttribute("lang")).toBe("en");
  });

  it("keeps every string in enExtensionCopy free of Han outside explicit locale switchers", () => {
    const allowedPaths = new Set([
      "common.switchToLocaleLabel",
      "common.switchButtonText",
      "common.betaLabelZh",
      "options.privacyLanguageOptions.zh-CN",
    ]);
    const walk = (value: unknown, path: string): void => {
      if (allowedPaths.has(path)) return;
      if (typeof value === "string") {
        const match = value.match(HAN);
        expect(match, `enExtensionCopy.${path} leaked Han "${match?.[0] ?? ""}" in: ${value}`).toBeNull();
        return;
      }
      if (Array.isArray(value)) {
        value.forEach((item, index) => walk(item, `${path}[${index}]`));
        return;
      }
      if (value && typeof value === "object") {
        for (const [key, nested] of Object.entries(value)) {
          walk(nested, path ? `${path}.${key}` : key);
        }
      }
    };
    walk(extensionCopyFor("en-US"), "");
  });
});
