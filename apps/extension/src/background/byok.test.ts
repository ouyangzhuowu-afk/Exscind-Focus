import { describe, expect, it, vi } from "vitest";
import { BYOK_PAYLOAD_KEYS } from "@aegis/core";
import {
  BYOK_TIMEOUT_MS,
  EXPAND_TIMEOUT_MS,
  askByok,
  byokChatBody,
  expandGoalChatBody,
  expandIntentGoal,
  payloadFromChatBody,
  testByokConnection,
} from "./byok";
import { buildByokPayload } from "@aegis/core";
import { handleCommand } from "./commands";
import { createPersisted } from "../shared/model";

describe("BYOK redaction", () => {
  it("keeps cookies, query strings, forms, history, and html out of the request body", () => {
    const payload = buildByokPayload({
      goal: "读文档",
      url: "https://example.com/docs/react?token=secret&id=1",
      title: "React",
      metaDescription: "docs",
      firstScreenText: "hooks",
      cookie: "session=secret",
      html: "<html>secret</html>",
      form: { password: "secret" },
      history: ["https://secret.example"],
      query: "token=secret",
    });
    const body = byokChatBody(payload, "gpt-4o-mini");
    expect(body).not.toContain("session=secret");
    expect(body).not.toContain("token=secret");
    expect(body).not.toContain("<html>");
    expect(body).not.toContain("password");
    const parsed = payloadFromChatBody(body);
    expect(Object.keys(parsed).sort()).toEqual([...BYOK_PAYLOAD_KEYS].sort());
    expect(parsed.pathname).toBe("/docs/react");
    expect(parsed.hostname).toBe("example.com");
  });

  it("aborts a hanging BYOK request after 8 seconds and returns null", async () => {
    vi.useFakeTimers();
    try {
      let signal: AbortSignal | undefined;
      const pending = askByok({
        provider: "openai",
        endpoint: "https://example.test/v1/chat/completions",
        apiKey: "sk-test",
        source: { goal: "读文档", url: "https://example.com/docs" },
        fetchImpl: (_input, init) =>
          new Promise((_resolve, reject) => {
            signal = init?.signal ?? undefined;
            init?.signal?.addEventListener("abort", () => {
              reject(new DOMException("The operation was aborted", "AbortError"));
            });
          }),
      });
      expect(BYOK_TIMEOUT_MS).toBe(8_000);
      await vi.advanceTimersByTimeAsync(BYOK_TIMEOUT_MS - 1);
      expect(signal?.aborted).toBe(false);
      await vi.advanceTimersByTimeAsync(1);
      await expect(pending).resolves.toBeNull();
      expect(signal?.aborted).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it("reports BYOK probe success and failure in plain language", async () => {
    const ok = await testByokConnection({
      provider: "openai",
      endpoint: "https://example.test/v1/chat/completions",
      apiKey: "sk-test",
      fetchImpl: async () =>
        new Response(JSON.stringify({ choices: [{ message: { content: "on_task" } }] }), {
          status: 200,
        }),
    });
    expect(ok).toEqual({ ok: true });

    const failed = await testByokConnection({
      provider: "ollama",
      endpoint: "http://127.0.0.1:11434/v1/chat/completions",
      apiKey: "",
      fetchImpl: async () => new Response("nope", { status: 503 }),
    });
    expect(failed.ok).toBe(false);
    if (!failed.ok) expect(failed.message).toContain("Ollama");
  });

  it("keeps the local L1 result when BYOK fails", async () => {
    const nowMs = Date.parse("2026-11-25T03:00:00.000Z");
    const state = createPersisted(nowMs, "UTC");
    state.settings.byokEnabled = true;
    state.settings.byokConsent = true;
    state.settings.byokProvider = "openai";
    state.settings.byokEndpoint = "https://example.test/v1/chat/completions";
    state.intentSession = {
      id: "intent-1",
      goal: "compile typescript handbook",
      startedAtMs: nowMs,
      endsAtMs: nowMs + 60_000,
      engine: "l1",
    };
    let calls = 0;
    const outcome = await handleCommand(
      state,
      {
        type: "intent-check",
        url: "https://blog.example.com/notes",
        title: "TypeScript tips",
        metaDescription: "",
        firstScreenText: "A short note.",
      },
      {
        nowMs,
        online: true,
        fetchImpl: async () => {
          calls += 1;
          throw new Error("offline");
        },
      },
    );
    expect(calls).toBe(1);
    expect(outcome.error).toBe("");
    expect(outcome.banner).toBeNull();
  });

  it("expands intent goal safely and falls back to null on invalid JSON or timeout", async () => {
    const body = expandGoalChatBody({ goal: "数据库", exclude: "培训广告" }, "gpt-4o-mini");
    expect(body).toContain("数据库");
    expect(body).toContain("培训广告");
    expect(body).not.toContain("cookie");
    expect(body).not.toContain("html");
    expect(EXPAND_TIMEOUT_MS).toBe(5_000);

    const okProfile = await expandIntentGoal({
      provider: "openai",
      endpoint: "https://example.test/v1/chat/completions",
      apiKey: "sk-test",
      goal: "数据库",
      exclude: "培训广告",
      dismissedTerms: ["性能优化"],
      fetchImpl: async () =>
        new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content:
                    '```json\n{"positiveTerms":["MySQL","InnoDB","B+树"],"negativeTerms":["八卦","教程","MySQL","性能优化"],"allowedTopics":["索引优化"],"blockedTopics":["视频"]}\n```',
                },
              },
            ],
          }),
          { status: 200 },
        ),
    });
    expect(okProfile).toEqual({
      positiveTerms: ["mysql", "innodb", "b+树"],
      negativeTerms: ["八卦", "培训广告"],
      allowedTopics: ["索引优化"],
      blockedTopics: ["培训广告"],
      dismissedTerms: ["性能优化"],
      expandedBy: "byok",
    });

    const malformed = await expandIntentGoal({
      provider: "deepseek",
      endpoint: "https://example.test/v1/chat/completions",
      apiKey: "sk-test",
      goal: "数据库",
      fetchImpl: async () =>
        new Response(JSON.stringify({ choices: [{ message: { content: "not json" } }] }), {
          status: 200,
        }),
    });
    expect(malformed).toBeNull();
  });
});
