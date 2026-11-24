import { describe, expect, it, vi } from "vitest";
import { BYOK_PAYLOAD_KEYS } from "@aegis/core";
import { BYOK_TIMEOUT_MS, askByok, byokChatBody, payloadFromChatBody, testByokConnection } from "./byok";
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
});
