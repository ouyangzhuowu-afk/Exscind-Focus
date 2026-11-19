import { describe, expect, it } from "vitest";
import { classifyUrl } from "./routeClassifier";

const SHORTS_ID = "dQw4w9WgXcQ";
const WATCH = `https://www.youtube.com/watch?v=${SHORTS_ID}`;

describe("classifyUrl", () => {
  it("returns null for empty, relative, and non-http URLs", () => {
    expect(classifyUrl("")).toBeNull();
    expect(classifyUrl("not a url")).toBeNull();
    expect(classifyUrl("/home")).toBeNull();
    expect(classifyUrl("ftp://www.youtube.com/")).toBeNull();
    expect(classifyUrl("https://example.com/")).toBeNull();
  });

  it("classifies all 17 acceptance routes", () => {
    expect(classifyUrl("https://www.bilibili.com/")).toEqual({
      site: "bilibili",
      route: "bilibili.home",
    });
    expect(classifyUrl("https://www.bilibili.com/video/BV1xx411c7mD")).toEqual({
      site: "bilibili",
      route: "bilibili.video",
    });
    expect(classifyUrl("https://t.bilibili.com/")).toEqual({
      site: "bilibili",
      route: "bilibili.dynamic",
    });
    expect(classifyUrl("https://www.bilibili.com/search?keyword=aegis")).toEqual({
      site: "bilibili",
      route: "bilibili.search",
    });

    expect(classifyUrl("https://www.youtube.com/")).toEqual({
      site: "youtube",
      route: "youtube.home",
    });
    expect(classifyUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toEqual({
      site: "youtube",
      route: "youtube.watch",
    });
    expect(classifyUrl(`https://www.youtube.com/shorts/${SHORTS_ID}`)).toEqual({
      site: "youtube",
      route: "youtube.shorts",
      redirectUrl: WATCH,
    });
    expect(classifyUrl("https://www.youtube.com/results?search_query=aegis")).toEqual({
      site: "youtube",
      route: "youtube.search",
    });

    expect(classifyUrl("https://www.zhihu.com/")).toEqual({
      site: "zhihu",
      route: "zhihu.home",
    });
    expect(classifyUrl("https://www.zhihu.com/hot")).toEqual({
      site: "zhihu",
      route: "zhihu.home",
    });
    expect(classifyUrl("https://www.zhihu.com/question/19550225")).toEqual({
      site: "zhihu",
      route: "zhihu.question",
    });
    expect(classifyUrl("https://zhuanlan.zhihu.com/p/12345")).toEqual({
      site: "zhihu",
      route: "zhihu.question",
    });
    expect(classifyUrl("https://www.zhihu.com/search?q=aegis")).toEqual({
      site: "zhihu",
      route: "zhihu.search",
    });

    expect(classifyUrl("https://x.com/home")).toEqual({
      site: "x",
      route: "x.home",
    });
    expect(classifyUrl("https://x.com/alice/status/20")).toEqual({
      site: "x",
      route: "x.status",
    });
    expect(classifyUrl("https://x.com/explore")).toEqual({
      site: "x",
      route: "x.explore",
    });
    expect(classifyUrl("https://x.com/search?q=aegis")).toEqual({
      site: "x",
      route: "x.explore",
    });

    expect(classifyUrl("https://www.xiaohongshu.com/explore")).toEqual({
      site: "xiaohongshu",
      route: "xiaohongshu.explore",
    });
    expect(classifyUrl("https://www.xiaohongshu.com/explore/64f0aabbccdd")).toEqual({
      site: "xiaohongshu",
      route: "xiaohongshu.note",
    });
    expect(
      classifyUrl("https://www.xiaohongshu.com/search_result?keyword=aegis"),
    ).toEqual({
      site: "xiaohongshu",
      route: "xiaohongshu.search",
    });
  });

  it("extracts a clean YouTube Shorts id for direct loads and SPA urls", () => {
    const direct = classifyUrl(
      `https://m.youtube.com/shorts/${SHORTS_ID}?si=tracking&feature=share#t=1s`,
    );
    const spa = classifyUrl(
      `https://www.youtube.com/shorts/abc-DEF_123/?utm_source=share`,
    );
    const encoded = classifyUrl("https://www.youtube.com/shorts/dQw4w9WgXc%51");
    const upper = classifyUrl(
      `https://WWW.YouTube.com/shorts/${SHORTS_ID}`,
    );

    expect(direct).toEqual({
      site: "youtube",
      route: "youtube.shorts",
      redirectUrl: WATCH,
    });
    expect(spa).toEqual({
      site: "youtube",
      route: "youtube.shorts",
      redirectUrl: "https://www.youtube.com/watch?v=abc-DEF_123",
    });
    expect(encoded?.redirectUrl).toBe(WATCH);
    expect(upper?.redirectUrl).toBe(WATCH);
    expect(direct?.redirectUrl).not.toContain("si=");
    expect(direct?.redirectUrl).not.toContain("feature");
    expect(spa?.redirectUrl).not.toContain("utm_source");

    expect(classifyUrl("https://www.youtube.com/")).toEqual({
      site: "youtube",
      route: "youtube.home",
    });
    expect(
      classifyUrl(`https://www.youtube.com/shorts/${SHORTS_ID}`)?.route,
    ).toBe("youtube.shorts");
  });

  it("rejects malformed Shorts paths instead of keeping extra segments", () => {
    expect(classifyUrl("https://www.youtube.com/shorts/")).toBeNull();
    expect(classifyUrl("https://www.youtube.com/shorts/short")).toBeNull();
    expect(
      classifyUrl(`https://www.youtube.com/shorts/${SHORTS_ID}/extra`),
    ).toBeNull();
    expect(classifyUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).not.toHaveProperty(
      "redirectUrl",
    );
  });

  it("keeps Bilibili hosts and lookalike paths apart", () => {
    expect(classifyUrl("https://www.bilibili.com/?spm_id_from=333")).toEqual({
      site: "bilibili",
      route: "bilibili.home",
    });
    expect(classifyUrl("https://t.bilibili.com/1?tab=video")).toEqual({
      site: "bilibili",
      route: "bilibili.dynamic",
    });
    expect(classifyUrl("https://m.bilibili.com/video/av170001/")).toEqual({
      site: "bilibili",
      route: "bilibili.video",
    });
    expect(classifyUrl("https://search.bilibili.com/all?keyword=a")).toEqual({
      site: "bilibili",
      route: "bilibili.search",
    });
    expect(classifyUrl("https://www.bilibili.com/popular")).toBeNull();
    expect(classifyUrl("https://space.bilibili.com/1")).toBeNull();
    expect(classifyUrl("https://www.bilibili.com/video/BV1/extra")).toBeNull();
  });

  it("keeps Zhihu home, hot, questions, and columns apart", () => {
    expect(classifyUrl("https://zhihu.com/hot/")).toEqual({
      site: "zhihu",
      route: "zhihu.home",
    });
    expect(classifyUrl("https://www.zhihu.com/hot/daily")).toEqual({
      site: "zhihu",
      route: "zhihu.home",
    });
    expect(
      classifyUrl("https://www.zhihu.com/question/19550225/answer/9"),
    ).toEqual({
      site: "zhihu",
      route: "zhihu.question",
    });
    expect(classifyUrl("https://zhuanlan.zhihu.com/")).toEqual({
      site: "zhihu",
      route: "zhihu.question",
    });
    expect(classifyUrl("https://www.zhihu.com/people/me")).toBeNull();
    expect(classifyUrl("https://www.zhihu.com/question/not-numeric")).toBeNull();
  });

  it("keeps X home, status, explore, and search apart", () => {
    expect(classifyUrl("https://x.com/home/")).toEqual({
      site: "x",
      route: "x.home",
    });
    expect(classifyUrl("https://twitter.com/home?lang=en")).toEqual({
      site: "x",
      route: "x.home",
    });
    expect(classifyUrl("https://mobile.twitter.com/alice/status/20/photo/1")).toEqual({
      site: "x",
      route: "x.status",
    });
    expect(classifyUrl("https://x.com/explore/tabs/trending")).toEqual({
      site: "x",
      route: "x.explore",
    });
    expect(classifyUrl("https://www.x.com/search?q=cats&src=typed_query")).toEqual({
      site: "x",
      route: "x.explore",
    });
    expect(classifyUrl("https://x.com/alice")).toBeNull();
    expect(classifyUrl("https://x.com/settings")).toBeNull();
    expect(classifyUrl("https://x.com/home")?.route).not.toBe("x.status");
    expect(classifyUrl("https://x.com/alice/status/20")?.route).not.toBe("x.home");
    expect(classifyUrl("https://x.com/explore")?.route).not.toBe("x.home");
    expect(classifyUrl("https://x.com/search")?.route).toBe("x.explore");
  });

  it("keeps Xiaohongshu discover, notes, and search apart", () => {
    expect(classifyUrl("https://www.xiaohongshu.com/explore/")).toEqual({
      site: "xiaohongshu",
      route: "xiaohongshu.explore",
    });
    expect(
      classifyUrl(
        "https://xiaohongshu.com/explore/64f0aabbccdd?xsec_token=abc",
      ),
    ).toEqual({
      site: "xiaohongshu",
      route: "xiaohongshu.note",
    });
    expect(
      classifyUrl("https://www.xiaohongshu.com/search_result/?keyword=cat"),
    ).toEqual({
      site: "xiaohongshu",
      route: "xiaohongshu.search",
    });
    expect(classifyUrl("https://www.xiaohongshu.com/user/profile/abc")).toBeNull();
    expect(
      classifyUrl("https://www.xiaohongshu.com/explore/64f0aabbccdd"),
    ).not.toHaveProperty("redirectUrl");
    expect(classifyUrl("https://www.xiaohongshu.com/explore")?.route).not.toBe(
      "xiaohongshu.note",
    );
  });

  it("ignores studio and other unmatched subdomains", () => {
    expect(classifyUrl("https://studio.youtube.com/")).toBeNull();
    expect(classifyUrl("https://music.youtube.com/")).toBeNull();
    expect(classifyUrl("https://www.youtube.com/feed/subscriptions")).toBeNull();
  });
});
