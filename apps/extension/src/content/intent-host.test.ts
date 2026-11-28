import { afterEach, describe, expect, it, vi } from "vitest";
import { unmountDeviationBanner } from "./banner";
import { startOptionalIntent } from "./intent-host";

afterEach(() => {
  unmountDeviationBanner(document);
  vi.restoreAllMocks();
});

function fakeWindow() {
  const listeners = new Map<string, Array<() => void>>();
  return {
    location: { href: "https://www.zhihu.com/question/123" },
    document,
    history: {
      pushState: () => undefined,
      replaceState: () => undefined,
    },
    addEventListener: (type: string, listener: () => void) => {
      const list = listeners.get(type) ?? [];
      list.push(listener);
      listeners.set(type, list);
    },
  } as unknown as Window & {
    __exscindIntentHost?: boolean;
    __exscindBootstrap?: boolean;
  };
}

describe("intent-host loop prevention and banner messaging", () => {
  it("does not re-send intent-check when re-injected or when bootstrap owns the page", () => {
    const win = fakeWindow();
    win.__exscindBootstrap = true;

    const sent: unknown[] = [];
    const messageListeners: Array<
      (msg: unknown, sender: unknown, sendResponse: (res?: unknown) => void) => boolean
    > = [];
    const previous = globalThis.chrome;
    globalThis.chrome = {
      runtime: {
        lastError: undefined,
        sendMessage: (msg: unknown, cb?: () => void) => {
          sent.push(msg);
          cb?.();
        },
        onMessage: {
          addListener: (fn: (typeof messageListeners)[number]) => {
            messageListeners.push(fn);
          },
        },
      },
    } as unknown as typeof chrome;

    try {
      startOptionalIntent(win);
      startOptionalIntent(win);
      expect(sent).toEqual([]);
      expect(messageListeners).toHaveLength(1);

      const listener = messageListeners[0];
      if (!listener) throw new Error("missing message listener");
      listener(
        {
          type: "intent-banner",
          banner: {
            body: "检测到当前页面与《数据库》关联度较低。",
            primary: "回到刚才的思路",
            secondary: "与任务相关，放行本域 15 分钟",
            dismiss: "结束本次意图会话",
          },
        },
        {},
        () => undefined,
      );

      const host = document.getElementById("aegis-l1-host");
      expect(host).not.toBeNull();
      host?.shadowRoot?.querySelector<HTMLButtonElement>("[data-a=allow]")?.click();
      expect(sent).toEqual([
        { type: "intent-action", action: "allow", host: "www.zhihu.com" },
      ]);
      expect(document.getElementById("aegis-l1-host")).toBeNull();
    } finally {
      globalThis.chrome = previous;
    }
  });

  it("reports once on non-bootstrap sites and stays silent on repeated injection", () => {
    const win = fakeWindow();
    win.location.href = "https://news.example.com/post";

    const sent: unknown[] = [];
    const previous = globalThis.chrome;
    globalThis.chrome = {
      runtime: {
        lastError: undefined,
        sendMessage: (msg: unknown, cb?: (res?: unknown) => void) => {
          sent.push(msg);
          cb?.({
            banner: {
              body: "偏离提醒",
              primary: "回到刚才的思路",
              secondary: "放行 15 分钟",
              dismiss: "结束会话",
            },
          });
        },
        onMessage: { addListener: () => undefined },
      },
    } as unknown as typeof chrome;

    try {
      startOptionalIntent(win);
      startOptionalIntent(win);
      startOptionalIntent(win);
      expect(sent).toHaveLength(1);
      expect(sent[0]).toMatchObject({
        type: "intent-check",
        url: "https://news.example.com/post",
      });
      expect(document.getElementById("aegis-l1-host")).not.toBeNull();
    } finally {
      globalThis.chrome = previous;
    }
  });
});
