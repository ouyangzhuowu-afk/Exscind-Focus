import { describe, expect, it } from "vitest";
import { startBootstrap } from "./bootstrap";
import { MIRROR_STORAGE_KEY } from "../shared/mirror";

describe("bootstrap watchers", () => {
  it("does not watch the document tree and rechecks the url once a second", () => {
    let constructed = 0;
    class FakeObserver {
      constructor() {
        constructed += 1;
      }
      observe(): void {}
      disconnect(): void {}
      takeRecords(): MutationRecord[] {
        return [];
      }
    }
    const previous = globalThis.MutationObserver;
    globalThis.MutationObserver = FakeObserver as unknown as typeof MutationObserver;
    const delays: number[] = [];
    const root = document.createElement("html");
    const win = {
      location: { href: "https://example.com/", replace: () => undefined },
      document: {
        documentElement: root,
        title: "",
        body: document.createElement("body"),
        querySelector: () => null,
      },
      localStorage: {
        getItem: () => null,
        setItem: () => undefined,
      },
      history: {
        pushState: () => undefined,
        replaceState: () => undefined,
      },
      addEventListener: () => undefined,
      setInterval: (_callback: () => void, delay: number) => {
        delays.push(delay);
        return 1;
      },
    } as unknown as Window;
    try {
      startBootstrap(win);
    } finally {
      globalThis.MutationObserver = previous;
    }
    expect(constructed).toBe(0);
    expect(delays).toEqual([1000]);
  });

  it("overwrites the cold cache with the validated extension mirror", () => {
    const stored = new Map<string, string>();
    const win = {
      location: { href: "https://example.com/", replace: () => undefined },
      document: {
        documentElement: document.createElement("html"),
        title: "",
        body: document.createElement("body"),
        querySelector: () => null,
      },
      localStorage: {
        getItem: (key: string) => stored.get(key) ?? null,
        setItem: (key: string, value: string) => {
          stored.set(key, value);
        },
      },
      history: {
        pushState: () => undefined,
        replaceState: () => undefined,
      },
      addEventListener: () => undefined,
      setInterval: () => 1,
    } as unknown as Window;
    const previous = globalThis.chrome;
    globalThis.chrome = {
      storage: {
        local: {
          get: (_key: string, callback: (items: Record<string, unknown>) => void) => {
            callback({
              [MIRROR_STORAGE_KEY]: JSON.stringify({
                purificationEnabled: false,
                enabledSites: ["x"],
                pauses: [],
                degradedRoutes: ["not-a-route", "x.home"],
                extra: true,
              }),
            });
          },
        },
      },
      runtime: { onMessage: { addListener: () => undefined } },
    } as unknown as typeof chrome;
    try {
      startBootstrap(win);
    } finally {
      globalThis.chrome = previous;
    }
    const saved = JSON.parse(stored.get(MIRROR_STORAGE_KEY) ?? "{}") as {
      purificationEnabled: boolean;
      enabledSites: string[];
      siteCategories: Record<string, string[]>;
      degradedRoutes: string[];
      extra?: boolean;
    };
    expect(saved.purificationEnabled).toBe(false);
    expect(saved.enabledSites).toEqual(["x"]);
    expect(saved.siteCategories.youtube).toEqual(["home", "section", "sidebar", "search", "nav"]);
    expect(saved.degradedRoutes).toEqual(["not-a-route", "x.home"]);
    expect(saved.extra).toBeUndefined();
  });
});
