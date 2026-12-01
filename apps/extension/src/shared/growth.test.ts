import { describe, expect, it } from "vitest";
import {
  CHROME_STORE_REVIEW_URL,
  EDGE_STORE_REVIEW_URL,
  buildUninstallUrl,
  countActiveDays,
  pricingPageUrl,
  shouldShowReviewNudge,
  shouldShowTrialEndingBanner,
  storeReviewUrl,
  sumRecentHidden,
} from "./growth";

describe("growth & retention helpers", () => {
  it("routes store review URL to Edge or Chrome based on user agent", () => {
    expect(storeReviewUrl("Mozilla/5.0 Chrome/131.0.0.0 Safari/537.36")).toBe(CHROME_STORE_REVIEW_URL);
    expect(storeReviewUrl("Mozilla/5.0 Chrome/131.0.0.0 Edg/131.0.0.0")).toBe(EDGE_STORE_REVIEW_URL);
  });

  it("builds locale-aware uninstall and pricing URLs with sanitized version", () => {
    expect(buildUninstallUrl("zh-CN", "1.8.4", "https://exscind.app/")).toBe(
      "https://exscind.app/uninstall/?v=1.8.4",
    );
    expect(buildUninstallUrl("en-US", "1.8.4", "https://exscind.app")).toBe(
      "https://exscind.app/en/uninstall/?v=1.8.4",
    );
    expect(buildUninstallUrl("en-US", "bad version/??", "https://exscind.app")).toBe(
      "https://exscind.app/en/uninstall/?v=1.8.5",
    );
    expect(pricingPageUrl("zh-CN", "https://exscind.app/")).toBe("https://exscind.app/#pricing");
    expect(pricingPageUrl("en-US", "https://exscind.app/")).toBe("https://exscind.app/en/#pricing");
  });

  it("shows trial ending banner only on Day 6-7 for free non-beta non-dismissed users", () => {
    expect(
      shouldShowTrialEndingBanner({
        publicBeta: false,
        licenseTier: "free",
        trialActive: true,
        trialDaysRemaining: 2,
        dismissed: false,
      }),
    ).toBe(true);
    expect(
      shouldShowTrialEndingBanner({
        publicBeta: false,
        licenseTier: "free",
        trialActive: true,
        trialDaysRemaining: 1,
        dismissed: false,
      }),
    ).toBe(true);
    expect(
      shouldShowTrialEndingBanner({
        publicBeta: false,
        licenseTier: "free",
        trialActive: true,
        trialDaysRemaining: 3,
        dismissed: false,
      }),
    ).toBe(false);
    expect(
      shouldShowTrialEndingBanner({
        publicBeta: true,
        licenseTier: "free",
        trialActive: true,
        trialDaysRemaining: 1,
        dismissed: false,
      }),
    ).toBe(false);
    expect(
      shouldShowTrialEndingBanner({
        publicBeta: false,
        licenseTier: "pro",
        trialActive: true,
        trialDaysRemaining: 1,
        dismissed: false,
      }),
    ).toBe(false);
    expect(
      shouldShowTrialEndingBanner({
        publicBeta: false,
        licenseTier: "free",
        trialActive: true,
        trialDaysRemaining: 1,
        dismissed: true,
      }),
    ).toBe(false);
  });

  it("gates milestone review nudge on 3 locks or 5 active days and suppresses during locks or higher-priority nudges", () => {
    expect(
      shouldShowReviewNudge({
        locked: false,
        reviewPromptStatus: "pending",
        completedFocusLocks: 3,
        activeDaysCount: 2,
        streakDays: 2,
        suppressForHigherPriority: false,
      }),
    ).toBe(true);
    expect(
      shouldShowReviewNudge({
        locked: false,
        reviewPromptStatus: "pending",
        completedFocusLocks: 0,
        activeDaysCount: 5,
        streakDays: 1,
        suppressForHigherPriority: false,
      }),
    ).toBe(true);
    expect(
      shouldShowReviewNudge({
        locked: true,
        reviewPromptStatus: "pending",
        completedFocusLocks: 5,
        activeDaysCount: 7,
        streakDays: 7,
        suppressForHigherPriority: false,
      }),
    ).toBe(false);
    expect(
      shouldShowReviewNudge({
        locked: false,
        reviewPromptStatus: "pending",
        completedFocusLocks: 5,
        activeDaysCount: 7,
        streakDays: 7,
        suppressForHigherPriority: true,
      }),
    ).toBe(false);
    expect(
      shouldShowReviewNudge({
        locked: false,
        reviewPromptStatus: "rated",
        completedFocusLocks: 5,
        activeDaysCount: 7,
        streakDays: 7,
        suppressForHigherPriority: false,
      }),
    ).toBe(false);
  });

  it("counts active days and sums recent 7-day hidden distractions", () => {
    const days = [
      { date: "2026-11-20", purifiedVisits: 2, elementsHidden: 10, focusMinutes: 0, impulseResistedCount: 0, tempReleases: 0 },
      { date: "2026-11-24", purifiedVisits: 1, elementsHidden: 12, focusMinutes: 25, impulseResistedCount: 1, tempReleases: 0 },
      { date: "2026-11-29", purifiedVisits: 0, elementsHidden: 0, focusMinutes: 0, impulseResistedCount: 0, tempReleases: 0 },
      { date: "2026-11-30", purifiedVisits: 3, elementsHidden: 18, focusMinutes: 45, impulseResistedCount: 2, tempReleases: 0 },
    ] as const;
    expect(countActiveDays(days)).toBe(3);
    expect(sumRecentHidden(days, "2026-11-30", 7)).toBe(30);
  });
});
