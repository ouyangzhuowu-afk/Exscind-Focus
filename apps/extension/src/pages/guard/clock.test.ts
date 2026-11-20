import { describe, expect, it } from "vitest";
import { createGuardRunner, runGuardFrame } from "./clock";

describe("guard focus clock", () => {
  it("pauses while away and resumes with 40 seconds left after 20 visible and 30 hidden", () => {
    let runner = createGuardRunner(60_000, 0);
    runner = runGuardFrame(runner, 0, true);
    runner = runGuardFrame(runner, 20_000, true);
    expect(runner.clock.elapsedMs).toBe(20_000);
    expect(runner.clock.paused).toBe(false);
    runner = runGuardFrame(runner, 50_000, false);
    expect(runner.clock.paused).toBe(true);
    expect(runner.clock.elapsedMs).toBe(20_000);
    runner = runGuardFrame(runner, 50_000, true);
    expect(runner.clock.elapsedMs).toBe(20_000);
    expect(60_000 - runner.clock.elapsedMs).toBe(40_000);
    runner = runGuardFrame(runner, 55_000, true);
    expect(runner.clock.elapsedMs).toBe(25_000);
  });
});
