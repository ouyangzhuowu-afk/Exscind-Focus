import type { ByokSanitizedPayload, ByokSource, CopyLocale, IntentVerdictKind } from "@aegis/core";
import { BYOK_PAYLOAD_KEYS, buildByokPayload } from "@aegis/core";
import type { ByokProvider } from "../shared/model";
import { ollamaDefaultEndpoint } from "../shared/ollama";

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

export const OLLAMA_DEFAULT_ENDPOINT = ollamaDefaultEndpoint();

function byokErrors(locale: CopyLocale) {
  return locale === "en-US"
    ? {
        pickProvider: "Select an endpoint provider first.",
        fillEndpoint: "Enter the endpoint URL first.",
        probeGoal: "Connection probe",
        ollamaUnreachable: "Cannot reach local Ollama. Make sure it is running with a valid address and model.",
        endpointBadStatus: "The endpoint returned an error. Check the URL, API key, and model permissions.",
        ollamaBadFormat: "Ollama responded, but the output format was unrecognized. Check the chat model.",
        endpointBadFormat: "Endpoint responded, but the output format was unrecognized. Use an OpenAI-compatible chat endpoint.",
        ollamaTimeout: "Cannot reach local Ollama. Make sure it is running on port 11434.",
        endpointTimeout: "Connection timed out or failed. Check network access and try again.",
      }
    : {
        pickProvider: "先选择端点类型。",
        fillEndpoint: "先填写端点地址。",
        probeGoal: "连接探测",
        ollamaUnreachable: "当前连不上本地 Ollama。请确认它已启动，地址与模型名称正确。",
        endpointBadStatus: "端点没有正常响应。请检查地址、密钥与模型权限。",
        ollamaBadFormat: "Ollama 已响应，但返回格式无法识别。请确认已加载兼容的聊天模型。",
        endpointBadFormat: "端点已响应，但返回格式无法识别。请确认模型与接口兼容 OpenAI Chat。",
        ollamaTimeout: "当前连不上本地 Ollama。请确认它已启动，默认地址为本机 11434 端口。",
        endpointTimeout: "连接超时或网络中断。请稍后重试，或先确认本机可以访问该地址。",
      };
}

export async function testByokConnection(input: {
  provider: ByokProvider;
  endpoint: string;
  apiKey: string;
  fetchImpl: typeof fetch;
  locale?: CopyLocale;
}): Promise<{ ok: true } | { ok: false; message: string }> {
  const msg = byokErrors(input.locale ?? "zh-CN");
  if (input.provider === "off") {
    return { ok: false, message: msg.pickProvider };
  }
  const endpoint = input.endpoint.trim();
  if (endpoint.length === 0) {
    return { ok: false, message: msg.fillEndpoint };
  }
  const probe = buildByokPayload({
    goal: msg.probeGoal,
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
        message: input.provider === "ollama" ? msg.ollamaUnreachable : msg.endpointBadStatus,
      };
    }
    const verdict = verdictFromByokResponse(await response.json());
    if (verdict === null) {
      return {
        ok: false,
        message: input.provider === "ollama" ? msg.ollamaBadFormat : msg.endpointBadFormat,
      };
    }
    return { ok: true };
  } catch {
    return {
      ok: false,
      message: input.provider === "ollama" ? msg.ollamaTimeout : msg.endpointTimeout,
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
