import type { ByokSanitizedPayload, ByokSource, IntentVerdictKind } from "@aegis/core";
import { BYOK_PAYLOAD_KEYS, buildByokPayload } from "@aegis/core";
import type { ByokProvider } from "../shared/model";

export function byokModel(provider: ByokProvider): string {
  switch (provider) {
    case "openai":
      return "gpt-4o-mini";
    case "deepseek":
      return "deepseek-chat";
    case "ollama":
      return "llama3.2";
    case "off":
      return "";
    default: {
      const unexpected: never = provider;
      return unexpected;
    }
  }
}

/** Chat body whose user content is only the redacted payload. */
export function byokChatBody(payload: ByokSanitizedPayload, model: string): string {
  return JSON.stringify({
    model,
    temperature: 0,
    messages: [
      {
        role: "system",
        content: "Reply with only on_task, drift, or uncertain.",
      },
      { role: "user", content: JSON.stringify(payload) },
    ],
  });
}

export function payloadFromChatBody(body: string): ByokSanitizedPayload {
  const parsed: unknown = JSON.parse(body);
  if (typeof parsed !== "object" || parsed === null) throw new Error("Invalid BYOK body");
  const messages = (parsed as { messages?: unknown }).messages;
  if (!Array.isArray(messages)) throw new Error("Invalid BYOK body");
  const user = messages.find(
    (item) => typeof item === "object" && item !== null && (item as { role?: string }).role === "user",
  ) as { content?: string } | undefined;
  if (!user || typeof user.content !== "string") throw new Error("Invalid BYOK body");
  const content: unknown = JSON.parse(user.content);
  if (typeof content !== "object" || content === null) throw new Error("Invalid BYOK body");
  const record = content as Record<string, unknown>;
  const keys = Object.keys(record);
  for (const key of keys) {
    if (!BYOK_PAYLOAD_KEYS.includes(key as (typeof BYOK_PAYLOAD_KEYS)[number])) {
      throw new Error(`Unexpected BYOK field ${key}`);
    }
  }
  return content as ByokSanitizedPayload;
}

export function verdictFromByokResponse(json: unknown): IntentVerdictKind | null {
  if (typeof json !== "object" || json === null) return null;
  const choices = (json as { choices?: unknown }).choices;
  if (!Array.isArray(choices)) return null;
  const first = choices[0];
  if (typeof first !== "object" || first === null) return null;
  const message = (first as { message?: { content?: unknown } }).message;
  const content = message?.content;
  if (typeof content !== "string") return null;
  const token = content.trim().toLowerCase();
  if (token === "on_task" || token === "drift" || token === "uncertain") return token;
  return null;
}

export const BYOK_TIMEOUT_MS = 8_000;

const OLLAMA_DEFAULT_ENDPOINT = "http://localhost:11434/v1/chat/completions";

export { OLLAMA_DEFAULT_ENDPOINT };

export async function testByokConnection(input: {
  provider: ByokProvider;
  endpoint: string;
  apiKey: string;
  fetchImpl: typeof fetch;
}): Promise<{ ok: true } | { ok: false; message: string }> {
  if (input.provider === "off") {
    return { ok: false, message: "先选择端点类型。" };
  }
  const endpoint = input.endpoint.trim();
  if (endpoint.length === 0) {
    return { ok: false, message: "先填写端点地址。" };
  }
  const probe = buildByokPayload({
    goal: "连接探测",
    url: "https://example.test/",
    title: "probe",
    metaDescription: "",
    firstScreenText: "probe",
  });
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (input.apiKey.trim().length > 0) headers.authorization = `Bearer ${input.apiKey.trim()}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), BYOK_TIMEOUT_MS);
  try {
    const response = await input.fetchImpl(endpoint, {
      method: "POST",
      headers,
      body: byokChatBody(probe, byokModel(input.provider)),
      signal: controller.signal,
    });
    if (!response.ok) {
      return {
        ok: false,
        message:
          input.provider === "ollama"
            ? "当前连不上本地 Ollama。请确认它已启动，地址与模型名称正确。"
            : "端点没有正常响应。请检查地址、密钥与模型权限。",
      };
    }
    const verdict = verdictFromByokResponse(await response.json());
    if (verdict === null) {
      return {
        ok: false,
        message:
          input.provider === "ollama"
            ? "Ollama 已响应，但返回格式无法识别。请确认已加载兼容的聊天模型。"
            : "端点已响应，但返回格式无法识别。请确认模型与接口兼容 OpenAI Chat。",
      };
    }
    return { ok: true };
  } catch {
    return {
      ok: false,
      message:
        input.provider === "ollama"
          ? "当前连不上本地 Ollama。请确认它已启动，地址为 http://localhost:11434。"
          : "连接超时或网络中断。请稍后重试，或先确认本机可以访问该地址。",
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function askByok(input: {
  provider: ByokProvider;
  endpoint: string;
  apiKey: string;
  source: ByokSource;
  fetchImpl: typeof fetch;
}): Promise<IntentVerdictKind | null> {
  if (input.provider === "off" || input.endpoint.trim().length === 0) return null;
  const payload = buildByokPayload(input.source);
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (input.apiKey.trim().length > 0) headers.authorization = `Bearer ${input.apiKey.trim()}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), BYOK_TIMEOUT_MS);
  try {
    const response = await input.fetchImpl(input.endpoint, {
      method: "POST",
      headers,
      body: byokChatBody(payload, byokModel(input.provider)),
      signal: controller.signal,
    });
    if (!response.ok) return null;
    return verdictFromByokResponse(await response.json());
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
