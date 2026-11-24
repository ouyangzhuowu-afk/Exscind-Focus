import { describe, expect, it } from "vitest";
import { applyNavigationPlan, commitNavigation, planNavigation, watchHistory } from "./navigate";
import { defaultMirror, readMirror } from "../shared/mirror";

const active = {
  mirror: defaultMirror(),
  nowMs: 1_000,
};

describe("bootstrap navigation", () => {
  it("redirects YouTube Shorts to the watch url when purification is active", () => {
    const plan = planNavigation("https://www.youtube.com/shorts/dQw4w9WgXcQ", active);
    expect(plan.redirectUrl).toBe("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(plan.route).toBe("youtube.shorts");
    expect(plan.site).toBe("youtube");
    expect(plan.active).toBe(true);
  });

  it("does not redirect Shorts when purification is off or the page is temp-paused", () => {
    const off = planNavigation("https://www.youtube.com/shorts/dQw4w9WgXcQ", {
      mirror: { ...defaultMirror(), purificationEnabled: false },
      nowMs: 1_000,
    });
    expect(off.redirectUrl).toBeNull();
    expect(off.active).toBe(false);

    const paused = planNavigation("https://www.youtube.com/shorts/dQw4w9WgXcQ", {
      mirror: {
        ...defaultMirror(),
        pauses: [{ host: "www.youtube.com", path: "/shorts/dQw4w9WgXcQ", untilMs: 5_000 }],
      },
      nowMs: 1_000,
    });
    expect(paused.redirectUrl).toBeNull();
    expect(paused.active).toBe(false);
    expect(paused.route).toBe("youtube.shorts");
  });

  it("marks X home before paint and follows pushState, popstate, and yt-navigate-finish", () => {
    const plan = planNavigation("https://x.com/home", active);
    expect(plan.route).toBe("x.home");
    expect(plan.active).toBe(true);
    const root = document.createElement("html");
    applyNavigationPlan(root, plan);
    expect(root.dataset.aegisActive).toBe("1");
    expect(root.dataset.aegisSite).toBe("x");
    expect(root.dataset.aegisRoute).toBe("x.home");

    const replaced: string[] = [];
    const fake = {
      document: { documentElement: document.createElement("html") },
      location: {
        replace: (url: string) => replaced.push(url),
      },
    } as unknown as Window;
    commitNavigation(
      fake,
      planNavigation("https://m.youtube.com/shorts/abcdefghijk", active),
    );
    expect(replaced).toEqual(["https://www.youtube.com/watch?v=abcdefghijk"]);
    expect(fake.document.documentElement.dataset.aegisRoute).toBe("youtube.shorts");

    let hits = 0;
    watchHistory(window, () => {
      hits += 1;
    });
    history.pushState({}, "", "/home");
    history.replaceState({}, "", "/explore");
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.dispatchEvent(new Event("yt-navigate-finish"));
    expect(hits).toBe(4);
  });

  it("drops data-aegis-active for a degraded route and restores it when the route is clear", () => {
    const broken = planNavigation("https://x.com/home", {
      mirror: { ...defaultMirror(), degradedRoutes: ["x.home"] },
      nowMs: 1_000,
    });
    expect(broken.route).toBe("x.home");
    expect(broken.active).toBe(false);
    const root = document.createElement("html");
    applyNavigationPlan(root, broken);
    expect(root.dataset.aegisActive).toBeUndefined();

    const other = planNavigation("https://x.com/explore", {
      mirror: { ...defaultMirror(), degradedRoutes: ["x.home"] },
      nowMs: 1_000,
    });
    expect(other.route).toBe("x.explore");
    expect(other.active).toBe(true);

    const shorts = planNavigation("https://www.youtube.com/shorts/dQw4w9WgXcQ", {
      mirror: { ...defaultMirror(), degradedRoutes: ["youtube.shorts"] },
      nowMs: 1_000,
    });
    expect(shorts.active).toBe(false);
    expect(shorts.redirectUrl).toBeNull();

    const restored = planNavigation("https://x.com/home", active);
    applyNavigationPlan(root, restored);
    expect(restored.active).toBe(true);
    expect(root.dataset.aegisActive).toBe("1");
  });

  it("treats a mirror saved before degraded routes existed as fully active", () => {
    const mirror = readMirror({
      getItem: () =>
        JSON.stringify({
          purificationEnabled: true,
          enabledSites: ["x"],
          pauses: [],
        }),
    });
    expect(mirror.degradedRoutes).toEqual([]);
    const plan = planNavigation("https://x.com/home", { mirror, nowMs: 1_000 });
    expect(plan.active).toBe(true);
  });

  it("follows window.navigation when the browser provides it", () => {
    let hits = 0;
    let navListener: (() => void) | undefined;
    const win = {
      history: {
        pushState: () => undefined,
        replaceState: () => undefined,
      },
      addEventListener: () => undefined,
      navigation: {
        addEventListener: (_type: string, listener: () => void) => {
          navListener = listener;
        },
      },
    } as unknown as Window;
    watchHistory(win, () => {
      hits += 1;
    });
    navListener?.();
    expect(hits).toBe(1);
  });
});
