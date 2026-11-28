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

  it("classifies all 20 acceptance routes", () => {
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

    expect(classifyUrl("https://www.douyin.com/")).toEqual({
      site: "douyin",
      route: "douyin.home",
    });
    expect(classifyUrl("https://www.douyin.com/video/7300001")).toEqual({
      site: "douyin",
      route: "douyin.video",
    });
    expect(classifyUrl("https://www.douyin.com/search/test")).toEqual({
      site: "douyin",
      route: "douyin.search",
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

  it("sends malformed Shorts paths to the section fallback without a redirect", () => {
    for (const url of [
      "https://www.youtube.com/shorts/",
      "https://www.youtube.com/shorts/short",
      `https://www.youtube.com/shorts/${SHORTS_ID}/extra`,
    ]) {
      expect(classifyUrl(url)).toEqual({ site: "youtube", route: "youtube.section" });
    }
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
    expect(classifyUrl("https://www.bilibili.com/popular")).toEqual({
      site: "bilibili",
      route: "bilibili.section",
    });
    expect(classifyUrl("https://space.bilibili.com/1")).toEqual({
      site: "bilibili",
      route: "bilibili.section",
    });
    expect(classifyUrl("https://www.bilibili.com/video/BV1/extra")).toEqual({
      site: "bilibili",
      route: "bilibili.video",
    });
    expect(classifyUrl("https://www.bilibili.com/list/ml123")).toEqual({
      site: "bilibili",
      route: "bilibili.video",
    });
    expect(classifyUrl("https://live.bilibili.com/")).toEqual({
      site: "bilibili",
      route: "bilibili.section",
    });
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
    expect(classifyUrl("https://www.zhihu.com/people/me")).toEqual({
      site: "zhihu",
      route: "zhihu.section",
    });
    expect(classifyUrl("https://www.zhihu.com/question/not-numeric")).toEqual({
      site: "zhihu",
      route: "zhihu.section",
    });
    expect(classifyUrl("https://www.zhihu.com/question/waiting")).toEqual({
      site: "zhihu",
      route: "zhihu.section",
    });
    expect(classifyUrl("https://www.zhihu.com/follow")).toEqual({
      site: "zhihu",
      route: "zhihu.section",
    });
  });

  it("keeps X home, status, explore, and search apart", () => {
    expect(classifyUrl("https://x.com/")).toEqual({
      site: "x",
      route: "x.home",
    });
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
    expect(classifyUrl("https://x.com/alice")).toEqual({ site: "x", route: "x.section" });
    expect(classifyUrl("https://x.com/settings")).toEqual({ site: "x", route: "x.section" });
    expect(classifyUrl("https://x.com/i/bookmarks")).toEqual({ site: "x", route: "x.section" });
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
    expect(classifyUrl("https://www.xiaohongshu.com/")).toEqual({
      site: "xiaohongshu",
      route: "xiaohongshu.explore",
    });
    expect(classifyUrl("https://www.xiaohongshu.com/user/profile/abc")).toEqual({
      site: "xiaohongshu",
      route: "xiaohongshu.section",
    });
    expect(
      classifyUrl("https://www.xiaohongshu.com/explore/64f0aabbccdd"),
    ).not.toHaveProperty("redirectUrl");
    expect(classifyUrl("https://www.xiaohongshu.com/explore")?.route).not.toBe(
      "xiaohongshu.note",
    );
  });

  it("keeps Douyin home, video, search, live, and section pages apart", () => {
    expect(classifyUrl("https://www.douyin.com/")).toEqual({
      site: "douyin",
      route: "douyin.home",
    });
    expect(classifyUrl("https://www.douyin.com/jingxuan")).toEqual({
      site: "douyin",
      route: "douyin.home",
    });
    expect(classifyUrl("https://www.douyin.com/discover/")).toEqual({
      site: "douyin",
      route: "douyin.home",
    });
    expect(classifyUrl("https://www.douyin.com/hot")).toEqual({
      site: "douyin",
      route: "douyin.home",
    });
    expect(classifyUrl("https://www.douyin.com/recommend")).toEqual({
      site: "douyin",
      route: "douyin.home",
    });
    expect(classifyUrl("https://www.douyin.com/ai")).toEqual({
      site: "douyin",
      route: "douyin.home",
    });
    expect(classifyUrl("https://www.douyin.com/playlet")).toEqual({
      site: "douyin",
      route: "douyin.home",
    });
    expect(classifyUrl("https://www.douyin.com/minigame")).toEqual({
      site: "douyin",
      route: "douyin.home",
    });
    expect(classifyUrl("https://www.douyin.com/video/7300001234")).toEqual({
      site: "douyin",
      route: "douyin.video",
    });
    expect(classifyUrl("https://www.douyin.com/note/7300005678")).toEqual({
      site: "douyin",
      route: "douyin.video",
    });
    expect(classifyUrl("https://www.douyin.com/search/aegis?type=video")).toEqual({
      site: "douyin",
      route: "douyin.search",
    });
    expect(classifyUrl("https://www.douyin.com/channel/300201")).toEqual({
      site: "douyin",
      route: "douyin.section",
    });
    expect(classifyUrl("https://www.douyin.com/vs")).toEqual({
      site: "douyin",
      route: "douyin.section",
    });
    expect(classifyUrl("https://www.douyin.com/follow")).toEqual({
      site: "douyin",
      route: "douyin.section",
    });
    expect(classifyUrl("https://www.douyin.com/friend")).toEqual({
      site: "douyin",
      route: "douyin.section",
    });
    expect(classifyUrl("https://www.douyin.com/user/MS4wLjABAAAA")).toEqual({
      site: "douyin",
      route: "douyin.section",
    });
    expect(classifyUrl("https://live.douyin.com/")).toEqual({
      site: "douyin",
      route: "douyin.section",
    });
    expect(classifyUrl("https://live.douyin.com/123456789")).toEqual({
      site: "douyin",
      route: "douyin.section",
    });
    expect(classifyUrl("https://creator.douyin.com/")).toEqual({
      site: "douyin",
      route: "douyin.section",
    });
  });

  it("keeps Reddit, Instagram, LinkedIn, and TikTok routes accurately classified", () => {
    expect(classifyUrl("https://www.reddit.com/")).toEqual({ site: "reddit", route: "reddit.home" });
    expect(classifyUrl("https://old.reddit.com/r/popular")).toEqual({ site: "reddit", route: "reddit.home" });
    expect(classifyUrl("https://www.reddit.com/r/all/top")).toEqual({ site: "reddit", route: "reddit.home" });
    expect(classifyUrl("https://www.reddit.com/r/rust/comments/abc123/async/")).toEqual({
      site: "reddit",
      route: "reddit.post",
    });
    expect(classifyUrl("https://www.reddit.com/search/?q=focus")).toEqual({
      site: "reddit",
      route: "reddit.search",
    });
    expect(classifyUrl("https://www.reddit.com/r/typescript")).toEqual({
      site: "reddit",
      route: "reddit.section",
    });

    expect(classifyUrl("https://www.instagram.com/")).toEqual({
      site: "instagram",
      route: "instagram.home",
    });
    expect(classifyUrl("https://www.instagram.com/reels/")).toEqual({
      site: "instagram",
      route: "instagram.reels",
    });
    expect(classifyUrl("https://www.instagram.com/reel/Cx123/")).toEqual({
      site: "instagram",
      route: "instagram.reels",
    });
    expect(classifyUrl("https://www.instagram.com/explore/")).toEqual({
      site: "instagram",
      route: "instagram.explore",
    });
    expect(classifyUrl("https://www.instagram.com/direct/inbox/")).toEqual({
      site: "instagram",
      route: "instagram.section",
    });
    expect(classifyUrl("https://www.instagram.com/alice/")).toEqual({
      site: "instagram",
      route: "instagram.section",
    });

    expect(classifyUrl("https://www.linkedin.com/")).toEqual({
      site: "linkedin",
      route: "linkedin.home",
    });
    expect(classifyUrl("https://www.linkedin.com/feed/")).toEqual({
      site: "linkedin",
      route: "linkedin.home",
    });
    expect(classifyUrl("https://www.linkedin.com/feed/update/urn:li:activity:123/")).toEqual({
      site: "linkedin",
      route: "linkedin.section",
    });
    expect(classifyUrl("https://www.linkedin.com/jobs/view/123")).toEqual({
      site: "linkedin",
      route: "linkedin.jobs",
    });
    expect(classifyUrl("https://www.linkedin.com/search/results/all/?keywords=ts")).toEqual({
      site: "linkedin",
      route: "linkedin.search",
    });
    expect(classifyUrl("https://www.linkedin.com/in/alice/")).toEqual({
      site: "linkedin",
      route: "linkedin.section",
    });

    expect(classifyUrl("https://www.tiktok.com/")).toEqual({
      site: "tiktok",
      route: "tiktok.home",
    });
    expect(classifyUrl("https://www.tiktok.com/foryou")).toEqual({
      site: "tiktok",
      route: "tiktok.home",
    });
    expect(classifyUrl("https://www.tiktok.com/explore")).toEqual({
      site: "tiktok",
      route: "tiktok.home",
    });
    expect(classifyUrl("https://www.tiktok.com/live")).toEqual({
      site: "tiktok",
      route: "tiktok.home",
    });
    expect(classifyUrl("https://www.tiktok.com/@alice/video/7300001")).toEqual({
      site: "tiktok",
      route: "tiktok.video",
    });
    expect(classifyUrl("https://www.tiktok.com/@alice/photo/7300002")).toEqual({
      site: "tiktok",
      route: "tiktok.video",
    });
    expect(classifyUrl("https://www.tiktok.com/search?q=focus")).toEqual({
      site: "tiktok",
      route: "tiktok.search",
    });
    expect(classifyUrl("https://www.tiktok.com/following")).toEqual({
      site: "tiktok",
      route: "tiktok.section",
    });
    expect(classifyUrl("https://www.tiktok.com/friends")).toEqual({
      site: "tiktok",
      route: "tiktok.section",
    });
    expect(classifyUrl("https://www.tiktok.com/@alice/live")).toEqual({
      site: "tiktok",
      route: "tiktok.section",
    });
    expect(classifyUrl("https://www.tiktok.com/@alice")).toEqual({
      site: "tiktok",
      route: "tiktok.section",
    });
    expect(classifyUrl("https://www.tiktok.com/tiktokstudio/upload")).toEqual({
      site: "tiktok",
      route: "tiktok.section",
    });
  });

  it("keeps every preset host on a route, including section pages", () => {
    const cases = [
      ["https://bangumi.bilibili.com/anime", "bilibili", "bilibili.section"],
      ["https://www.bilibili.com/v/tech", "bilibili", "bilibili.section"],
      ["https://www.bilibili.com/popular/rank", "bilibili", "bilibili.section"],
      ["https://studio.youtube.com/", "youtube", "youtube.home"],
      ["https://music.youtube.com/watch", "youtube", "youtube.watch"],
      ["https://www.youtube.com/feed/subscriptions", "youtube", "youtube.section"],
      ["https://www.youtube.com/feed/history", "youtube", "youtube.section"],
      ["https://www.youtube.com/feed/explore", "youtube", "youtube.section"],
      ["https://www.youtube.com/feed/trending", "youtube", "youtube.section"],
      ["https://www.youtube.com/@channel", "youtube", "youtube.section"],
      ["https://www.youtube.com/playlist?list=PL1", "youtube", "youtube.section"],
      ["https://www.zhihu.com/explore", "zhihu", "zhihu.section"],
      ["https://www.zhihu.com/topic/1", "zhihu", "zhihu.section"],
      ["https://x.com/notifications", "x", "x.section"],
      ["https://www.xiaohongshu.com/discovery/food", "xiaohongshu", "xiaohongshu.section"],
      ["https://www.xiaohongshu.com/board/1", "xiaohongshu", "xiaohongshu.section"],
      ["https://www.xiaohongshu.com/red_video", "xiaohongshu", "xiaohongshu.section"],
      ["https://www.xiaohongshu.com/livelist", "xiaohongshu", "xiaohongshu.section"],
      ["https://www.xiaohongshu.com/livestream/123", "xiaohongshu", "xiaohongshu.section"],
    ] as const;
    for (const [url, site, route] of cases) {
      expect(classifyUrl(url), url).toEqual({ site, route });
    }
    expect(classifyUrl("https://example.com/")).toBeNull();
    expect(classifyUrl("https://notbilibili.com/")).toBeNull();
  });
});
