import type { SiteId } from "@aegis/core";
import { beforeEach, describe, expect, it } from "vitest";
import { BUNDLED_RULES_MANIFEST, SITE_CSS } from "./index";

const FIXTURES: Record<string, string> = {
  "bilibili.home": `
    <header class="bili-header">
      <form class="nav-search-form"><input class="nav-search-input" placeholder="热搜" /></form>
      <a href="https://t.bilibili.com/">动态</a>
      <a href="https://space.bilibili.com/1/favlist">收藏</a>
      <a href="https://www.bilibili.com/watchlater">稍后</a>
      <a href="https://www.bilibili.com/history">历史</a>
      <div class="header-avatar-wrap"><a href="https://space.bilibili.com/1">我</a></div>
      <a href="https://member.bilibili.com/platform/home">创作</a>
      <a class="header-upload-entry" href="https://member.bilibili.com/platform/upload/video/frame">投稿</a>
    </header>
    <div class="center-search-container"><div class="search-panel" data-fixture="hide"></div></div>
    <div class="recommended-container_floor-aside" data-fixture="hide"></div>
    <div class="recommended-swipe" data-fixture="hide"></div>
    <div class="bili-channel-floor" data-fixture="hide"></div>
    <div class="bili-video-card__cover"><video data-fixture="hide"></video></div>
  `,
  "bilibili.video": `
    <button class="bpx-player-ctrl-playbackrate">倍速</button>
    <button class="bpx-player-ctrl-subtitle">字幕</button>
    <button class="bpx-player-ctrl-quality">清晰度</button>
    <a class="video-episode-card" href="/video/BV1?p=2">P2</a>
    <div class="base-video-sections-v1"><a href="/video/BV1">合集</a></div>
    <h1 class="video-title">标题</h1>
    <div class="video-desc-container">简介</div>
    <div class="up-panel-container"><a class="up-name" href="https://space.bilibili.com/1">UP</a></div>
    <div class="video-toolbar-left"><button class="video-fav">收藏</button></div>
    <button class="video-note">笔记</button>
    <div id="commentapp"><bili-comments></bili-comments></div>
    <div id="reco_list" data-fixture="hide"></div>
    <div class="rec-footer" data-fixture="hide"></div>
    <div class="video-page-card-small" data-fixture="hide"></div>
    <div class="pop-live-small-mode" data-fixture="hide"></div>
    <div class="bpx-player-ending-wrap" data-fixture="hide"></div>
    <div class="bilibili-player-ending-panel" data-fixture="hide"></div>
    <button class="bpx-player-ctrl-setting-autonext" data-fixture="hide">连播</button>
  `,
  "bilibili.dynamic": `
    <div class="bili-dyn-list"><a href="https://t.bilibili.com/1">时间线</a></div>
    <div class="bili-dyn-up-list"><a href="https://space.bilibili.com/1">UP</a></div>
    <header class="bili-header"><div class="left-entry"><a href="https://www.bilibili.com/">首页</a></div></header>
    <input class="nav-search-input" />
    <div class="right-sidebar">
      <div class="trending-card" data-fixture="hide"></div>
      <div class="topic-panel" data-fixture="hide"></div>
    </div>
    <div class="bili-dyn-sidebar"><div class="recommend-card" data-fixture="hide"></div></div>
    <div class="bili-dyn-item"><span class="bili-badge" data-fixture="hide"></span></div>
    <div class="nav-search-content"><div class="search-panel" data-fixture="hide"></div></div>
  `,
  "bilibili.search": `
    <div class="search-input-container"><input /></div>
    <div class="search-condition-row"><button>综合排序</button><button>时长</button></div>
    <div class="video-list-body"><a href="/video/BV1">结果</a></div>
    <div class="pagination-container"><a href="?page=2">2</a></div>
    <div class="suggest-panel"><div class="trending-item" data-fixture="hide"></div></div>
    <div class="everyone-search" data-fixture="hide"></div>
    <div class="search-right-recommend" data-fixture="hide"></div>
    <div class="search-footer-recommend" data-fixture="hide"></div>
    <div class="ad-card" data-fixture="hide"></div>
  `,
  "youtube.home": `
    <ytd-searchbox><input id="search" /></ytd-searchbox>
    <ytd-guide-entry-renderer><a href="/feed/subscriptions">订阅</a></ytd-guide-entry-renderer>
    <ytd-guide-entry-renderer><a href="/feed/history">历史</a></ytd-guide-entry-renderer>
    <ytd-guide-entry-renderer><a href="/playlist?list=WL">稍后观看</a></ytd-guide-entry-renderer>
    <ytd-guide-collapsible-section-entry-renderer><a href="/playlist?list=PLabcdef">播放列表</a></ytd-guide-collapsible-section-entry-renderer>
    <a href="https://studio.youtube.com/">Studio</a>
    <ytd-browse page-subtype="home">
      <ytd-rich-grid-renderer data-fixture="hide"></ytd-rich-grid-renderer>
      <ytd-rich-shelf-renderer data-fixture="hide"></ytd-rich-shelf-renderer>
      <ytd-reel-shelf-renderer data-fixture="hide"></ytd-reel-shelf-renderer>
      <ytd-feed-filter-chip-bar-renderer data-fixture="hide"></ytd-feed-filter-chip-bar-renderer>
    </ytd-browse>
    <ytd-video-preview data-fixture="hide"></ytd-video-preview>
    <div id="mouseover-overlay" data-fixture="hide"></div>
  `,
  "youtube.watch": `
    <div id="movie_player"><video></video></div>
    <div class="ytp-progress-bar"></div>
    <button class="ytp-subtitles-button">字幕</button>
    <div class="ytp-chapter-container"><button>章节</button></div>
    <ytd-macro-markers-list-renderer><button>章节列表</button></ytd-macro-markers-list-renderer>
    <button class="ytp-settings-button">倍速</button>
    <ytd-playlist-panel-renderer><a href="/playlist?list=PL1">合集</a></ytd-playlist-panel-renderer>
    <ytd-watch-metadata>
      <h1>标题</h1>
      <button aria-label="Save to playlist">Save</button>
      <button aria-label="保存到播放列表">保存</button>
    </ytd-watch-metadata>
    <div id="description-inline-expander">简介 00:12</div>
    <ytd-video-owner-renderer><a href="/@channel">频道</a></ytd-video-owner-renderer>
    <div id="related" data-fixture="hide"></div>
    <ytd-watch-next-secondary-results-renderer data-fixture="hide"></ytd-watch-next-secondary-results-renderer>
    <div class="ytp-endscreen-content" data-fixture="hide"></div>
    <div class="ytp-ce-element" data-fixture="hide"></div>
    <div class="ytp-autonav-endscreen-countdown-container" data-fixture="hide"></div>
    <ytd-compact-autoplay-renderer data-fixture="hide"></ytd-compact-autoplay-renderer>
  `,
  "youtube.shorts": `
    <ytd-shorts>
      <video></video>
      <div class="ytp-chrome-bottom"><button>播放</button></div>
      <button id="navigation-button-down" data-fixture="hide">下一条</button>
      <button id="navigation-button-up" data-fixture="hide">上一条</button>
    </ytd-shorts>
    <ytd-reel-video-renderer><ytd-reel-player-overlay-renderer data-fixture="hide"></ytd-reel-player-overlay-renderer></ytd-reel-video-renderer>
    <ytd-searchbox><input id="search" /></ytd-searchbox>
    <ytd-guide-entry-renderer><a href="/feed/subscriptions">订阅</a></ytd-guide-entry-renderer>
    <ytd-guide-entry-renderer><a href="/feed/history">历史</a></ytd-guide-entry-renderer>
  `,
  "youtube.shorts.nav": `
    <ytd-searchbox><input id="search" /></ytd-searchbox>
    <ytd-guide-entry-renderer><a href="/feed/subscriptions">订阅</a></ytd-guide-entry-renderer>
    <ytd-guide-entry-renderer><a href="/feed/history">历史</a></ytd-guide-entry-renderer>
    <ytd-guide-entry-renderer><a href="/playlist?list=WL">稍后观看</a></ytd-guide-entry-renderer>
    <a href="https://studio.youtube.com/">Studio</a>
    <ytd-guide-entry-renderer><a href="/shorts" title="Shorts" data-fixture="hide">Shorts</a></ytd-guide-entry-renderer>
    <ytd-mini-guide-entry-renderer><a href="/shorts" title="Shorts" data-fixture="hide">Shorts</a></ytd-mini-guide-entry-renderer>
  `,
  "youtube.search": `
    <ytd-searchbox><input id="search" /></ytd-searchbox>
    <ytd-search-sub-menu-renderer><button>过滤器</button></ytd-search-sub-menu-renderer>
    <ytd-search>
      <ytd-video-renderer><a href="/watch?v=dQw4w9WgXcQ">视频</a></ytd-video-renderer>
      <ytd-channel-renderer><a href="/@channel">频道</a></ytd-channel-renderer>
      <ytd-reel-shelf-renderer data-fixture="hide"></ytd-reel-shelf-renderer>
      <ytd-shelf-renderer data-fixture="hide"></ytd-shelf-renderer>
    </ytd-search>
    <ytd-horizontal-card-list-renderer data-fixture="hide"></ytd-horizontal-card-list-renderer>
  `,
  "zhihu.home": `
    <form class="SearchBar"><input class="SearchBar-input" placeholder="热搜" /></form>
    <a class="AppHeader-tabsLink" href="/follow">关注</a>
    <a href="https://www.zhihu.com/collections">收藏</a>
    <a class="AppHeader-profile" href="/people/me">我</a>
    <a class="AppHeader-write" href="/write">写回答</a>
    <div class="Topstory-recommend" data-fixture="hide"></div>
    <div class="Topstory-hot" data-fixture="hide"></div>
    <div class="HotList" data-fixture="hide"></div>
    <a class="AppHeader-tabsLink" href="/hot" data-fixture="hide">热榜</a>
    <div class="GlobalSideBar"><div class="Card" data-fixture="hide"></div></div>
    <div class="ZhihuAd" data-fixture="hide"></div>
    <div class="RecommendUsers" data-fixture="hide"></div>
    <div class="SearchBar-dropdown" data-fixture="hide"></div>
  `,
  "zhihu.question": `
    <div class="QuestionHeader">问题</div>
    <div class="QuestionRichText">描述</div>
    <div class="AnswerItem"><div class="RichContent-inner">回答</div></div>
    <div class="Post-RichText">专栏正文</div>
    <div class="Catalog"><a href="#section">目录</a></div>
    <div class="AnswerTabs"><button>最新</button></div>
    <button class="VoteButton">赞同</button>
    <div class="ContentItem-actions"><button>评论</button></div>
    <div class="AuthorInfo"><a href="/people/author">作者</a></div>
    <button class="FavButton">收藏</button>
    <div class="Question-sideColumn"><div class="RelatedQuestions" data-fixture="hide"></div></div>
    <div class="RelatedReadings" data-fixture="hide"></div>
    <div class="Post-Recommend" data-fixture="hide"></div>
    <div class="Recommendations-Main" data-fixture="hide"></div>
    <div class="ExtraRecommend" data-fixture="hide"></div>
    <button class="OpenInAppButton" data-fixture="hide">打开 App</button>
    <div class="AppDownloadModal" data-fixture="hide"></div>
    <div class="Catalog-Recommend" data-fixture="hide"></div>
  `,
  "zhihu.search": `
    <input class="SearchBar-input" />
    <div class="SearchTabs"><a href="/search?type=content">综合</a><a href="/search?type=answer">回答</a></div>
    <div class="Search-filter"><button>时间</button><button>排序</button></div>
    <div class="SearchResult-Card"><a href="/question/1">结果</a></div>
    <div class="SearchSideBar" data-fixture="hide"></div>
    <div class="AutoComplete-menu"><div class="HotSearch" data-fixture="hide"></div></div>
    <div class="SearchResult-Card--ad" data-fixture="hide"></div>
    <div class="KfeCollection-PcSaltCard" data-fixture="hide"></div>
  `,
  "x.home": `
    <div data-testid="primaryColumn">
      <div role="tablist">
        <div role="presentation"><a role="tab" href="/home" aria-selected="true">For you</a></div>
        <div role="presentation"><a role="tab" href="/home" aria-selected="false">Following</a></div>
      </div>
      <section aria-label="Timeline: Your Home Timeline" data-fixture="hide">
        <div data-testid="cellInnerDiv"></div>
      </section>
      <section aria-label="Timeline: For you" data-fixture="hide"></section>
    </div>
    <input data-testid="SearchBox_Search_Input" />
    <a href="/i/bookmarks">书签</a>
    <a href="/alice/lists">Lists</a>
    <a data-testid="SideNav_NewTweet_Button" href="/compose/post">发帖</a>
    <div data-testid="sidebarColumn">
      <div data-testid="trend" data-fixture="hide"></div>
      <div data-testid="UserCell" data-fixture="hide"></div>
    </div>
  `,
  "x.status": `
    <div aria-label="Timeline: Conversation">
      <div data-testid="cellInnerDiv">
        <article data-testid="tweet" tabindex="-1">
          <div data-testid="User-Name"><a href="/alice">Alice</a></div>
          <button data-testid="reply">回复</button>
          <button data-testid="bookmark">书签</button>
        </article>
      </div>
      <div data-testid="cellInnerDiv">
        <article data-testid="tweet">直接回复</article>
      </div>
      <div data-testid="cellInnerDiv" data-fixture="hide"><h2 role="heading">More Tweets</h2></div>
      <div data-testid="cellInnerDiv" data-fixture="hide"><div class="more-tweet">推荐</div></div>
    </div>
    <div data-testid="sidebarColumn">
      <div data-testid="trend" data-fixture="hide"></div>
      <div data-testid="UserCell" data-fixture="hide"></div>
    </div>
  `,
  "x.explore": `
    <input data-testid="SearchBox_Search_Input" />
    <a role="tab" href="/search?q=cats&src=typed_query">Top</a>
    <a role="tab" href="/search?q=cats&src=typed_query&f=live">Latest</a>
    <a role="tab" href="/search?q=cats&src=typed_query&f=user">People</a>
    <a role="tab" href="/search?q=cats&src=typed_query&f=media">Media</a>
    <div aria-label="Timeline: Search timeline"><article data-testid="tweet"><a href="/alice/status/1">结果</a></article></div>
    <div aria-label="Timeline: Explore" data-fixture="hide"></div>
    <div data-testid="trend" data-fixture="hide"></div>
    <div data-testid="typeaheadDropdown" data-fixture="hide"></div>
  `,
  "xiaohongshu.explore": `
    <input class="search-input" placeholder="热点" />
    <a class="side-bar-link" href="/user/profile/abc">我</a>
    <a class="side-bar-link" href="/user/profile/abc/collection">收藏</a>
    <a class="side-bar-link" href="/notification">消息</a>
    <div class="publish-container"><a href="/publish">发布</a></div>
    <a href="https://creator.xiaohongshu.com/">创作服务</a>
    <div class="feeds-page"><section class="note-item" data-fixture="hide"></section></div>
    <div class="feeds-container" data-fixture="hide"></div>
    <div class="channel-scroll-container" data-fixture="hide"></div>
    <div class="search-dropdown" data-fixture="hide"></div>
  `,
  "xiaohongshu.note": `
    <div class="media-container"><video></video></div>
    <div class="note-content"><div class="desc">正文</div></div>
    <a class="tag" href="/search_result?keyword=tag">标签</a>
    <div class="comments-el"><button>评论</button></div>
    <div class="interact-container">
      <button class="collect-wrapper">收藏</button>
      <button class="like-wrapper">点赞</button>
    </div>
    <div class="author-container"><a href="/user/profile/abc">作者</a></div>
    <div class="related-feeds" data-fixture="hide"></div>
    <div class="recommend-list" data-fixture="hide"></div>
    <button class="player-next" data-fixture="hide">下一条</button>
    <button class="xgplayer-next" data-fixture="hide">连播</button>
  `,
  "xiaohongshu.search": `
    <input class="search-input" />
    <div class="filter-box">
      <div class="content-type"><button>图文</button><button>视频</button></div>
      <div class="sort-type"><button>最新</button><button>最热</button></div>
    </div>
    <div class="search-feeds"><section class="note-item"><a href="/explore/abc">笔记</a></section></div>
    <div class="guess-search" data-fixture="hide"></div>
    <div class="hot-queries" data-fixture="hide"></div>
    <div class="ads-card" data-fixture="hide"></div>
    <div class="commercial-card" data-fixture="hide"></div>
    <div class="unrelated-topic-card" data-fixture="hide"></div>
  `,
};

function siteOf(ruleId: string): SiteId {
  const siteId = ruleId.split(".")[0];
  switch (siteId) {
    case "bilibili":
    case "youtube":
    case "zhihu":
    case "x":
    case "xiaohongshu":
      return siteId;
    default:
      throw new Error(`Unknown site in ${ruleId}`);
  }
}

function mount(site: SiteId, route: string, html: string, active = true): void {
  document.head.replaceChildren();
  document.body.innerHTML = html;
  const root = document.documentElement;
  if (active) {
    root.setAttribute("data-aegis-active", "1");
  } else {
    root.removeAttribute("data-aegis-active");
  }
  root.setAttribute("data-aegis-site", site);
  root.setAttribute("data-aegis-route", route);
  const style = document.createElement("style");
  style.textContent = SITE_CSS[site];
  document.head.appendChild(style);
}

function fresh(element: Element): Element {
  const clone = element.cloneNode(true);
  if (!(clone instanceof Element)) {
    throw new Error("Expected an element clone");
  }
  element.replaceWith(clone);
  return clone;
}

function isHidden(element: Element): boolean {
  let current: Element | null = element;
  while (current !== null && current !== document.documentElement) {
    if (getComputedStyle(current).display === "none") {
      return true;
    }
    current = current.parentElement;
  }
  return false;
}

describe("declarative hide and preserve fixtures", () => {
  beforeEach(() => {
    document.head.replaceChildren();
    document.body.replaceChildren();
    document.documentElement.removeAttribute("data-aegis-active");
    document.documentElement.removeAttribute("data-aegis-site");
    document.documentElement.removeAttribute("data-aegis-route");
  });

  it("keeps preserved controls visible and hides only the marked targets", () => {
    for (const site of BUNDLED_RULES_MANIFEST.sites) {
      for (const rule of site.rules) {
        const html = FIXTURES[rule.id];
        expect(html, rule.id).toBeTypeOf("string");
        const route = rule.id === "youtube.shorts.nav" ? "youtube.home" : rule.page;
        expect(route, rule.id).toBeDefined();
        if (html === undefined || route === undefined) continue;
        mount(site.siteId, route, html);

        const preserved = rule.preserves
          .filter((selector) => !selector.includes("::"))
          .flatMap((selector) => [...document.querySelectorAll(selector)]);
        expect(preserved.length, rule.id).toBeGreaterThan(0);

        for (const selector of rule.hides) {
          if (selector.includes("::")) {
            expect(selector.endsWith("::placeholder")).toBe(true);
            continue;
          }
          const hidden = [...document.querySelectorAll(selector)];
          if (selector.includes(":has(") && hidden.length === 0) {
            expect(SITE_CSS[site.siteId]).toContain(selector);
            continue;
          }
          expect(hidden.length, `${rule.id} ${selector}`).toBeGreaterThan(0);
          for (const node of hidden) {
            expect(node.getAttribute("data-fixture"), `${rule.id} ${selector}`).toBe(
              "hide",
            );
            expect(isHidden(node), `${rule.id} ${selector}`).toBe(true);
          }
          for (const node of preserved) {
            expect(node.matches(selector), `${rule.id} preserve vs ${selector}`).toBe(
              false,
            );
            expect(isHidden(node), `${rule.id} preserve ${selector}`).toBe(false);
            expect(getComputedStyle(node).pointerEvents).not.toBe("none");
          }
        }
      }
    }
  });

  it("hides For You on first paint and shows the feed when Following is selected", () => {
    const forYou = FIXTURES["x.home"];
    expect(forYou).toBeDefined();
    mount("x", "x.home", forYou ?? "");
    const forYouCells = [...document.querySelectorAll("[data-testid='cellInnerDiv']")];
    const followingTab = document.querySelector(
      "[role='tablist'] > div:nth-child(2) [role='tab']",
    );
    const search = document.querySelector("[data-testid='SearchBox_Search_Input']");
    expect(forYouCells.length).toBeGreaterThan(0);
    expect(followingTab).not.toBeNull();
    expect(search).not.toBeNull();
    for (const cell of forYouCells) {
      expect(isHidden(cell)).toBe(true);
    }
    expect(isHidden(followingTab as Element)).toBe(false);
    expect(isHidden(search as Element)).toBe(false);

    expect(
      document.querySelector(
        "[role='presentation']:first-child:has(> [aria-selected='true'])",
      ),
    ).not.toBeNull();

    const following = (forYou ?? "")
      .replaceAll('aria-selected="true"', 'aria-selected="pending"')
      .replaceAll('aria-selected="false"', 'aria-selected="true"')
      .replaceAll('aria-selected="pending"', 'aria-selected="false"')
      .replaceAll(
        'aria-label="Timeline: Your Home Timeline"',
        'aria-label="Timeline: Following"',
      )
      .replaceAll('aria-label="Timeline: For you"', 'aria-label="Timeline: Following"');
    mount("x", "x.home", following);
    expect(
      document.querySelector(
        "[role='presentation']:first-child:has(> [aria-selected='true'])",
      ),
    ).toBeNull();
    const followingTimeline = document.querySelector("[aria-label='Timeline: Following']");
    expect(followingTimeline).not.toBeNull();
    expect(isHidden(followingTimeline as Element)).toBe(false);
    expect(
      isHidden(
        document.querySelector("[data-testid='SearchBox_Search_Input']") as Element,
      ),
    ).toBe(false);

    mount("x", "x.home", forYou ?? "", false);
    const pausedCells = [...document.querySelectorAll("[data-testid='cellInnerDiv']")];
    expect(pausedCells.length).toBeGreaterThan(0);
    for (const cell of pausedCells) {
      expect(isHidden(cell)).toBe(false);
    }
  });

  it("hides the Shorts nav entry on non-Shorts routes and restores it when paused", () => {
    const html = FIXTURES["youtube.shorts.nav"];
    expect(html).toBeDefined();
    mount("youtube", "youtube.watch", html ?? "");
    const shorts = document.querySelector("ytd-guide-entry-renderer a[href='/shorts']");
    const subscriptions = document.querySelector("a[href='/feed/subscriptions']");
    expect(shorts).not.toBeNull();
    expect(subscriptions).not.toBeNull();
    expect(isHidden(shorts as Element)).toBe(true);
    expect(isHidden(subscriptions as Element)).toBe(false);

    document.documentElement.removeAttribute("data-aegis-active");
    expect(isHidden(fresh(shorts as Element))).toBe(false);
    expect(isHidden(subscriptions as Element)).toBe(false);
  });
});
