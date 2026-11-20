import { describe, expect, it } from "vitest";
import { BYOK_PAYLOAD_KEYS } from "@aegis/core";
import { byokChatBody, payloadFromChatBody } from "./byok";
import { buildByokPayload } from "@aegis/core";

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
});
