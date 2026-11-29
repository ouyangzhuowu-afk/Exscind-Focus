import { describe, expect, it } from "vitest";
import { handleCommand } from "./commands";
import { createPersisted } from "../shared/model";

const NOW = Date.parse("2026-11-25T03:00:00.000Z");
const fetchImpl: typeof fetch = async () => new Response(null, { status: 204 });

describe("growth & retention commands", () => {
  it("increments completedFocusLocks on natural expiry but not on early emergency pass release", async () => {
    const base = createPersisted(NOW, "UTC");

    const started = await handleCommand(base, { type: "start-lock", minutes: 25 }, {
      nowMs: NOW,
      online: true,
      fetchImpl,
    });
    expect(started.state.completedFocusLocks).toBe(0);

    // Natural completion 26 minutes later
    const completed = await handleCommand(started.state, { type: "get-snapshot" }, {
      nowMs: NOW + 26 * 60_000,
      online: true,
      fetchImpl,
    });
    expect(completed.state.completedFocusLocks).toBe(1);

    // Start another lock and break early using emergency pass
    const second = await handleCommand(completed.state, { type: "start-lock", minutes: 25 }, {
      nowMs: NOW + 30 * 60_000,
      online: true,
      fetchImpl,
    });
    const earlyReleased = await handleCommand(second.state, { type: "guard-pass" }, {
      nowMs: NOW + 35 * 60_000,
      online: true,
      fetchImpl,
    });
    expect(earlyReleased.state.completedFocusLocks).toBe(1);
  });

  it("persists review prompt status and trial reminder dismissal", async () => {
    const base = createPersisted(NOW, "UTC");
    const dismissed = await handleCommand(base, { type: "dismiss-trial-reminder" }, {
      nowMs: NOW,
      online: true,
      fetchImpl,
    });
    expect(dismissed.state.trialReminderDismissedAtMs).toBe(NOW);

    const rated = await handleCommand(dismissed.state, { type: "set-review-prompt", status: "rated" }, {
      nowMs: NOW,
      online: true,
      fetchImpl,
    });
    expect(rated.state.reviewPromptStatus).toBe("rated");
  });
});
