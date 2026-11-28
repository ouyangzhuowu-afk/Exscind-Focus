import { describe, expect, it } from "vitest";
import {
  BYOK_PAYLOAD_KEYS,
  buildByokPayload,
  classifyL1,
  hostAllowed,
  isIntentSessionActive,
  normalizeIntentSession,
  scoreIntent,
  sessionRemainingMs,
  startIntentSession,
  toIntentPageInput,
} from "./l1Classifier";

const EMPTY_PAGE = {
  hostname: "example.com",
  pathname: "/",
  title: "",
  metaDescription: "",
  firstScreenText: "",
};

describe("L1 intent firewall", () => {
  it("treats an allowlisted domain as on task", () => {
    expect(hostAllowed("docs.example.com", ["example.com"])).toBe(true);
    expect(hostAllowed("example.com.evil.test", ["example.com"])).toBe(false);
    const verdict = classifyL1({
      goal: "完成数学作业",
      page: {
        ...EMPTY_PAGE,
        hostname: "notes.example.com",
        title: "明星八卦热搜",
        firstScreenText: "演唱会 热榜 短视频",
      },
      allowlist: ["example.com"],
    });
    expect(verdict).toEqual({ kind: "on_task", engine: "l1", needsHigherTier: false });
  });

  it("accepts a page that covers the goal and abstains on a thin overlap", () => {
    const onTask = classifyL1({
      goal: "compile typescript handbook",
      page: {
        ...EMPTY_PAGE,
        hostname: "typescriptlang.org",
        pathname: "/docs/handbook",
        title: "TypeScript handbook",
        metaDescription: "Compiling TypeScript applications",
        firstScreenText: "The handbook explains the compiler.",
      },
    });
    expect(onTask.kind).toBe("on_task");
    expect(onTask.needsHigherTier).toBe(false);

    const chinese = classifyL1({
      goal: "阅读文档",
      page: {
        ...EMPTY_PAGE,
        hostname: "react.dev",
        pathname: "/docs/react",
        title: "React documentation",
        firstScreenText: "Reading the React document.",
      },
    });
    expect(chinese.kind).toBe("on_task");

    const partial = classifyL1({
      goal: "compile typescript handbook",
      page: {
        ...EMPTY_PAGE,
        hostname: "blog.example.com",
        pathname: "/notes",
        title: "TypeScript tips",
        firstScreenText: "A short note.",
      },
    });
    expect(scoreIntent("compile typescript handbook", partial.kind ? {
      ...EMPTY_PAGE,
      hostname: "blog.example.com",
      pathname: "/notes",
      title: "TypeScript tips",
      firstScreenText: "A short note.",
    } : EMPTY_PAGE).shared).toBe(1);
    expect(partial).toEqual({ kind: "uncertain", engine: "l1", needsHigherTier: true });
  });

  it("marks an unrelated page as drift and ignores text past 500 characters", () => {
    const drift = classifyL1({
      goal: "完成数学作业",
      page: {
        ...EMPTY_PAGE,
        hostname: "hot.example.com",
        pathname: "/hot",
        title: "今日热搜",
        firstScreenText: "明星八卦 演唱会 短视频热榜",
      },
    });
    expect(drift).toEqual({ kind: "drift", engine: "l1", needsHigherTier: false });

    const buried = classifyL1({
      goal: "zebraunique",
      page: {
        ...EMPTY_PAGE,
        firstScreenText: `${"闲".repeat(500)} zebraunique`,
      },
    });
    expect(buried.kind).toBe("drift");
  });

  it("limits free intent sessions to one per day and 45 minutes", () => {
    const today = "2026-11-19";
    const now = Date.UTC(2026, 10, 19, 9, 0, 0);
    const first = startIntentSession({
      tier: "free",
      goal: "读文档",
      nowMs: now,
      today,
      quota: { date: today, used: 0 },
      id: "s1",
    });
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.session.endsAtMs).toBe(now + 45 * 60 * 1000);
    expect(sessionRemainingMs(first.session, now + 5 * 60 * 1000)).toBe(40 * 60 * 1000);
    expect(isIntentSessionActive(first.session, now + 45 * 60 * 1000 - 1)).toBe(true);
    expect(isIntentSessionActive(first.session, now + 45 * 60 * 1000)).toBe(false);

    const second = startIntentSession({
      tier: "free",
      goal: "再来一次",
      nowMs: now + 1000,
      today,
      quota: first.quota,
      id: "s2",
    });
    expect(second).toMatchObject({ ok: false, reason: "daily_limit" });

    const tomorrow = startIntentSession({
      tier: "free",
      goal: "第二天",
      nowMs: now + 86_400_000,
      today: "2026-11-20",
      quota: first.quota,
      id: "s3",
    });
    expect(tomorrow.ok).toBe(true);

    const pro = startIntentSession({
      tier: "pro",
      goal: "无限",
      nowMs: now,
      today,
      quota: { date: today, used: 4 },
      id: "pro",
    });
    expect(pro.ok).toBe(true);
    if (!pro.ok) return;
    expect(pro.session.endsAtMs).toBeNull();
    expect(sessionRemainingMs(pro.session, now)).toBeNull();
    expect(isIntentSessionActive(pro.session, now + 100 * 60 * 60 * 1000)).toBe(true);

    const legacy = normalizeIntentSession({
      id: "legacy",
      goal: "数据库",
      startedAtMs: now,
      endsAtMs: now + 10 * 365 * 24 * 60 * 60 * 1000,
      engine: "l1",
    });
    expect(legacy?.endsAtMs).toBeNull();
    expect(normalizeIntentSession(first.session)).toEqual(first.session);
  });

  it("strips query strings and every sensitive field from the BYOK payload", () => {
    const secretQuery = "token=super-secret-query";
    const cookie = "session=abc123secret";
    const payload = buildByokPayload({
      goal: "read the docs",
      url: `https://user:pass@example.com/a/b?${secretQuery}&email=a@b.c#frag-sentinel`,
      title: "Hello",
      metaDescription: "Meta",
      firstScreenText: "字".repeat(800),
      cookie,
      cookies: [cookie],
      authorization: "Bearer sekrit-token",
      html: "<html>SECRET_HTML_BODY</html>",
      fullHtml: "<html>FULL_HTML_BODY</html>",
      form: { password: "p@ssw0rd" },
      forms: [{ password: "p@ssw0rd" }],
      history: ["https://secret.example/history"],
      query: secretQuery,
      headers: { cookie },
    });
    const json = JSON.stringify(payload);
    expect(Object.keys(payload).sort()).toEqual([...BYOK_PAYLOAD_KEYS].sort());
    expect(payload.hostname).toBe("example.com");
    expect(payload.pathname).toBe("/a/b");
    expect(payload.pathname.includes("?")).toBe(false);
    expect(payload.excerpt).toHaveLength(500);
    for (const leaked of [
      "super-secret-query",
      "abc123secret",
      "sekrit-token",
      "SECRET_HTML_BODY",
      "FULL_HTML_BODY",
      "p@ssw0rd",
      "secret.example",
      "frag-sentinel",
      "user:pass",
      "cookie",
      "authorization",
      "history",
    ]) {
      expect(json.includes(leaked)).toBe(false);
    }
    expect(toIntentPageInput({
      goal: "read the docs",
      url: "https://example.com/docs?q=hidden-query",
      firstScreenText: "docs",
    }).pathname).toBe("/docs");
    expect(() => buildByokPayload({ goal: "x", url: "not a url" })).toThrow(/Invalid BYOK url/);
  });
});
