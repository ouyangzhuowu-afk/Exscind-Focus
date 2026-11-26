import { describe, expect, it } from "vitest";
import { PRESET_SITE_HOSTS } from "../shared/hosts";
import { syncOptionalIntent, type OptionalIntentScript } from "./optionalIntent";

function api(input: {
  granted?: boolean;
  unregisterError?: boolean;
}) {
  const registered: OptionalIntentScript[] = [];
  const unregistered: string[][] = [];
  return {
    registered,
    unregistered,
    async contains() {
      return input.granted === true;
    },
    async unregister(ids: readonly string[]) {
      unregistered.push([...ids]);
      if (input.unregisterError) throw new Error("missing script");
    },
    async register(script: OptionalIntentScript) {
      registered.push(script);
    },
  };
}

describe("optional intent host script", () => {
  it("registers outside the six sites only after the existing optional permission is already granted", async () => {
    const granted = api({ granted: true, unregisterError: true });
    await syncOptionalIntent(granted, true);
    expect(granted.unregistered).toEqual([["exscind-optional-intent"]]);
    expect(granted.registered).toHaveLength(1);
    const script = granted.registered[0];
    if (!script) throw new Error("missing script");
    expect(script.matches).toEqual(["http://*/*", "https://*/*"]);
    expect(script.excludeMatches).toEqual([...PRESET_SITE_HOSTS]);
    expect(script.js).toEqual(["intent-host.js"]);
    expect(script.runAt).toBe("document_start");
    expect(script.allFrames).toBe(false);
  });

  it("does not register when the optional permission is absent or the switch is off", async () => {
    const denied = api({ granted: false });
    await syncOptionalIntent(denied, true);
    expect(denied.registered).toEqual([]);

    const off = api({ granted: true });
    await syncOptionalIntent(off, false);
    expect(off.registered).toEqual([]);
    expect(off.unregistered).toEqual([["exscind-optional-intent"]]);
  });
});
