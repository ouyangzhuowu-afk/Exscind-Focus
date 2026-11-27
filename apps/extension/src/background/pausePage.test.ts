import { PAGE_PAUSE_MS } from "@aegis/core";
import { BUNDLED_RULES_MANIFEST } from "@aegis/rules";
import { describe, expect, it } from "vitest";
import { handleCommand } from "./commands";
import type { ExtRequest } from "../shared/messages";
import { createPersisted, type Persisted } from "../shared/model";

const NOW = Date.parse("2026-11-25T03:00:00.000Z");

function client(): { fetch: typeof fetch; bodies: Record<string, unknown>[] } {
  const bodies: Record<string, unknown>[] = [];
  const fetchImpl: typeof fetch = async (_input, init) => {
    bodies.push(JSON.parse(String(init?.body)) as Record<string, unknown>);
    return new Response("{}", { status: 200 });
  };
  return { fetch: fetchImpl, bodies };
}

async function pause(state: Persisted) {
  const net = client();
  const command: ExtRequest = {
    type: "pause-page",
    feedback: true,
    url: "https://x.com/home",
    tabId: 3,
  };
  const outcome = await handleCommand(state, command, {
    nowMs: NOW,
    online: true,
    fetchImpl: net.fetch,
  });
  return { outcome, bodies: net.bodies };
}

describe("pause-page rule version", () => {
  it("reports the remote version that is actually in use", async () => {
    const state = { ...createPersisted(NOW, "UTC"), remoteVersion: "2.4.1" };
    const { bodies } = await pause(state);
    expect(bodies).toHaveLength(1);
    expect(bodies[0]?.ruleId).toBe("x.home");
    expect(bodies[0]?.ruleVersion).toBe("2.4.1");
  });

  it("reports the bundled version when no remote manifest has been stored", async () => {
    const { outcome, bodies } = await pause(createPersisted(NOW, "UTC"));
    expect(outcome.state.pauses[0]?.untilMs).toBe(NOW + PAGE_PAUSE_MS);
    expect(bodies[0]?.ruleId).toBe("x.home");
    expect(bodies[0]?.ruleVersion).toBe(BUNDLED_RULES_MANIFEST.version);
    expect(
      BUNDLED_RULES_MANIFEST.sites.some((site) =>
        site.rules.some((rule) => rule.id === "x.home" && rule.version === bodies[0]?.ruleVersion),
      ),
    ).toBe(true);
  });
});
