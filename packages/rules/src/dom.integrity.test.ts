import type { SiteId } from "@aegis/core";
import { beforeEach, describe, expect, it } from "vitest";
import { BUNDLED_RULES_MANIFEST, SITE_CSS } from "./index";

const FIXTURES: Record<string, string> = {
  "bilibili.home": `
    <div class="bili-feed4">
      <header class="bili-header">
        <div class="bili-header__bar">
          <form class="nav-search-form"><input class="nav-search-input" placeholder="热搜" /></form>
          <a href="https://t.bilibili.com/">动态</a>
          <a href="https://space.bilibili.com/1/favlist">收藏</a>
          <a href="https://www.bilibili.com/watchlater">稍后</a>
          <a href="https://www.bilibili.com/history">历史</a>
          <div class="header-avatar-wrap"><a href="https://space.bilibili.com/1">我</a></div>
          <a href="https://member.bilibili.com/platform/home">创作</a>
          <a class="header-upload-entry" href="https://member.bilibili.com/platform/upload/video/frame">投稿</a>
        </div>
        <div class="bili-header__banner" data-fixture="hide"></div>
        <div class="bili-header__channel" data-fixture="hide"></div>
      </header>
      <div class="center-search-container"><div class="search-panel" data-fixture="hide"></div></div>
      <main class="bili-feed4-layout" data-fixture="hide">
        <div class="recommended-container_floor-aside" data-fixture="hide"></div>
        <div class="recommended-swipe" data-fixture="hide"></div>
        <div class="bili-channel-floor" data-fixture="hide"></div>
        <div class="bili-video-card__cover"><video data-fixture="hide"></video></div>
        <div class="feed2" data-fixture="hide"></div>
        <div class="floor-single-card" data-fixture="hide"></div>
      </main>
    </div>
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
    <div class="recommend-list-v1" data-fixture="hide"></div>
    <div class="next-play" data-fixture="hide"></div>
    <div class="bpx-player-ending-related" data-fixture="hide"></div>
    <div class="ad-report" data-fixture="hide"></div>
    <div class="video-card-ad-small" data-fixture="hide"></div>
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
    <div class="trending" data-fixture="hide"></div>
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
      <ytm-reel-shelf-renderer data-fixture="hide"></ytm-reel-shelf-renderer>
      <ytm-shorts-lockup-view-model data-fixture="hide"></ytm-shorts-lockup-view-model>
      <ytm-shorts-lockup-view-model-v2 data-fixture="hide"></ytm-shorts-lockup-view-model-v2>
      <grid-shelf-view-model data-fixture="hide"><a href="/shorts/abc">Shorts</a></grid-shelf-view-model>
      <yt-lockup-view-model data-fixture="hide"><a href="/shorts/abc">Short</a></yt-lockup-view-model>
      <ytd-rich-section-renderer data-fixture="hide"><a href="/playables">Playables</a></ytd-rich-section-renderer>
      <ytd-rich-section-renderer data-fixture="hide"><ytd-rich-item-renderer is-mini-game-card-shelf></ytd-rich-item-renderer></ytd-rich-section-renderer>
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
    <ytm-pivot-bar-item-renderer data-fixture="hide"><div class="pivot-shorts">Shorts</div></ytm-pivot-bar-item-renderer>
    <ytd-guide-entry-renderer data-fixture="hide"><a href="/playables">Playables</a></ytd-guide-entry-renderer>
    <ytd-mini-guide-entry-renderer data-fixture="hide"><a href="/playables">Playables</a></ytd-mini-guide-entry-renderer>
    <ytd-guide-entry-renderer><a href="/feed/explore" data-fixture="hide">探索</a></ytd-guide-entry-renderer>
    <ytd-guide-entry-renderer><a href="/feed/trending" data-fixture="hide">热门</a></ytd-guide-entry-renderer>
    <ytd-mini-guide-entry-renderer><a href="/feed/explore" data-fixture="hide">探索</a></ytd-mini-guide-entry-renderer>
    <ytd-guide-section-renderer data-fixture="hide"><a href="/feed/explore">探索分区</a></ytd-guide-section-renderer>
  `,
  "youtube.search": `
    <ytd-searchbox><input id="search" /></ytd-searchbox>
    <ytd-search-sub-menu-renderer><button>过滤器</button></ytd-search-sub-menu-renderer>
    <ytd-search>
      <ytd-video-renderer><a href="/watch?v=dQw4w9WgXcQ">视频</a></ytd-video-renderer>
      <ytd-channel-renderer><a href="/@channel">频道</a></ytd-channel-renderer>
      <ytd-reel-shelf-renderer data-fixture="hide"></ytd-reel-shelf-renderer>
      <ytd-shelf-renderer data-fixture="hide"></ytd-shelf-renderer>
      <grid-shelf-view-model data-fixture="hide"><a href="/shorts/abc">Shorts</a></grid-shelf-view-model>
      <yt-lockup-view-model data-fixture="hide"><a href="/shorts/abc">Short</a></yt-lockup-view-model>
      <ytm-shorts-lockup-view-model data-fixture="hide"></ytm-shorts-lockup-view-model>
      <ytm-shorts-lockup-view-model-v2 data-fixture="hide"></ytm-shorts-lockup-view-model-v2>
    </ytd-search>
    <ytd-horizontal-card-list-renderer data-fixture="hide"></ytd-horizontal-card-list-renderer>
  `,
  "zhihu.home": `
    <header class="AppHeader">
      <form class="SearchBar"><input class="SearchBar-input" placeholder="热搜" /></form>
      <a class="AppHeader-tabsLink" href="/follow">关注</a>
      <a href="https://www.zhihu.com/collections">收藏</a>
      <a class="AppHeader-profile" href="/people/me">我</a>
      <a class="AppHeader-write" href="/write">写回答</a>
      <a class="AppHeader-tabsLink" href="/hot" data-fixture="hide">热榜</a>
      <div class="SearchBar-dropdown" data-fixture="hide"></div>
    </header>
    <div class="Topstory-container">
      <div class="Topstory-mainColumn" data-fixture="hide">
        <div id="TopstoryContent" data-fixture="hide">
          <div class="TopstoryMain" data-fixture="hide">
            <div class="Topstory-recommend" data-fixture="hide"></div>
            <div class="Topstory-hot" data-fixture="hide"></div>
            <div class="HotList" data-fixture="hide"></div>
          </div>
        </div>
      </div>
      <div class="GlobalSideBar" data-fixture="hide"><div class="Card" data-fixture="hide"></div></div>
    </div>
    <div class="ZhihuAd" data-fixture="hide"></div>
    <div class="RecommendUsers" data-fixture="hide"></div>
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
    <div class="Question-sideColumn">
      <div class="RelatedQuestions" data-fixture="hide"></div>
      <div class="Card" data-fixture="hide">推广</div>
      <div class="Card Catalog"><a href="#section">目录</a></div>
    </div>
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
    <div class="Pc-card" data-fixture="hide"></div>
    <div class="Pc-word" data-fixture="hide"></div>
  `,
  "x.home": `
    <div data-testid="primaryColumn">
      <div class="sticky-header">
        <div role="tablist">
          <div role="presentation"><a role="tab" href="/home" aria-selected="true">For you</a></div>
          <div role="presentation"><a role="tab" href="/home" aria-selected="false">Following</a></div>
        </div>
      </div>
      <section aria-label="时间线：为你推荐" data-fixture="hide"></section>
      <section aria-label="Timeline: For you" data-fixture="hide">
        <div data-testid="cellInnerDiv" data-fixture="hide"></div>
      </section>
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
    <div id="exploreFeeds" data-fixture="hide"></div>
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
    <div class="note-scroller"><div class="related-note" data-fixture="hide"></div></div>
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
    <div class="hot-list" data-fixture="hide"></div>
    <div class="trending-wrapper" data-fixture="hide"></div>
  `,
  "bilibili.section": `
    <form class="nav-search-form"><input class="nav-search-input" /></form>
    <div class="bili-dyn-list"><a href="https://t.bilibili.com/1">动态</a></div>
    <div class="fav-list"><a href="/favlist">收藏</a></div>
    <div class="history-list"><a href="/history">历史</a></div>
    <div class="bpx-player-container"><video></video></div>
    <div id="commentapp"><bili-comments></bili-comments></div>
    <div class="channel-layout" data-fixture="hide"></div>
    <div class="popular-video-container" data-fixture="hide"></div>
    <div class="rank-list" data-fixture="hide"></div>
  `,
  "bilibili.site.search": `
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
  `,
  "bilibili.site.nav": `
    <header class="bili-header">
      <form class="nav-search-form"><input class="nav-search-input" /></form>
      <a href="https://t.bilibili.com/">动态</a>
      <a href="https://space.bilibili.com/1/favlist">收藏</a>
      <a href="https://www.bilibili.com/watchlater">稍后</a>
      <a href="https://www.bilibili.com/history">历史</a>
      <div class="header-avatar-wrap"><a href="https://space.bilibili.com/1">我</a></div>
      <a href="https://member.bilibili.com/platform/home">创作</a>
      <a class="header-upload-entry" href="https://member.bilibili.com/platform/upload/video/frame">投稿</a>
    </header>
    <div class="bili-header__channel" data-fixture="hide"></div>
    <div class="header-channel" data-fixture="hide">
      <a href="https://live.bilibili.com/" data-fixture="hide">直播</a>
    </div>
  `,
  "youtube.section": `
    <ytd-searchbox><input id="search" /></ytd-searchbox>
    <ytd-browse page-subtype="subscriptions"><ytd-rich-grid-renderer><a href="/watch?v=1">订阅</a></ytd-rich-grid-renderer></ytd-browse>
    <ytd-browse page-subtype="history"><ytd-rich-item-renderer><a href="/watch?v=2">历史</a></ytd-rich-item-renderer></ytd-browse>
    <ytd-browse page-subtype="channels"><ytd-rich-grid-renderer><a href="/watch?v=3">频道</a></ytd-rich-grid-renderer></ytd-browse>
    <ytd-playlist-panel-renderer><a href="/playlist?list=PL1">列表</a></ytd-playlist-panel-renderer>
    <ytd-browse page-subtype="explore">
      <ytd-rich-grid-renderer data-fixture="hide"></ytd-rich-grid-renderer>
      <ytd-reel-shelf-renderer data-fixture="hide"></ytd-reel-shelf-renderer>
      <ytm-shorts-lockup-view-model data-fixture="hide"></ytm-shorts-lockup-view-model>
    </ytd-browse>
    <ytd-browse page-subtype="trending">
      <ytd-rich-grid-renderer data-fixture="hide"></ytd-rich-grid-renderer>
    </ytd-browse>
  `,
  "youtube.site": `
    <ytd-searchbox><input id="search" /></ytd-searchbox>
    <ytd-browse page-subtype="subscriptions"><ytd-rich-grid-renderer><a href="/watch?v=1">订阅</a></ytd-rich-grid-renderer></ytd-browse>
    <div id="movie_player"><video></video></div>
    <ytd-merch-shelf-renderer data-fixture="hide"></ytd-merch-shelf-renderer>
    <ytd-companion-slot-renderer data-fixture="hide"></ytd-companion-slot-renderer>
  `,
  "zhihu.section": `
    <form class="SearchBar"><input class="SearchBar-input" /></form>
    <a class="AppHeader-tabsLink" href="/follow">关注</a>
    <div class="Topstory-follow"><a href="/question/1">关注流</a></div>
    <div class="Profile-main"><a href="/people/me">主页</a></div>
    <div class="ExploreHomePage-contentSection" data-fixture="hide"></div>
    <div class="ExploreSpecialCard" data-fixture="hide"></div>
    <div class="ExploreRoundtableCard" data-fixture="hide"></div>
  `,
  "zhihu.site.nav": `
    <form class="SearchBar"><input class="SearchBar-input" /></form>
    <a class="AppHeader-tabsLink" href="/follow">关注</a>
    <a href="https://www.zhihu.com/collections">收藏</a>
    <a class="AppHeader-profile" href="/people/me">我</a>
    <a class="AppHeader-write" href="/write">写回答</a>
    <a class="AppHeader-tabsLink" href="/hot" data-fixture="hide">热榜</a>
    <div class="Modal-wrapper" data-fixture="hide"><div class="signFlowModal">登录</div></div>
  `,
  "zhihu.site.sidebar": `
    <form class="SearchBar"><input class="SearchBar-input" /></form>
    <a class="AppHeader-tabsLink" href="/follow">关注</a>
    <div class="Topstory-follow"><a href="/question/1">关注流</a></div>
    <div class="GlobalSideBar"><div class="Card" data-fixture="hide"></div></div>
    <div class="ZhihuAd" data-fixture="hide"></div>
    <div class="RecommendUsers" data-fixture="hide"></div>
  `,
  "zhihu.site.search": `
    <form class="SearchBar"><input class="SearchBar-input" placeholder="热搜" /></form>
    <a class="AppHeader-tabsLink" href="/follow">关注</a>
    <div class="SearchBar-dropdown" data-fixture="hide"></div>
  `,
  "x.section": `
    <input data-testid="SearchBox_Search_Input" />
    <a href="/i/bookmarks">书签</a>
    <a href="/alice/lists">Lists</a>
    <article data-testid="tweet">
      <a href="/alice/status/1">推文</a>
      <button data-testid="reply">回复</button>
      <button data-testid="bookmark">收藏</button>
    </article>
    <div data-testid="placementTracking" data-fixture="hide">推广</div>
  `,
  "x.site.sidebar": `
    <a href="/i/bookmarks">书签</a>
    <a href="/alice/lists">Lists</a>
    <a data-testid="SideNav_NewTweet_Button" href="/compose/post">发帖</a>
    <div data-testid="sidebarColumn">
      <section><input data-testid="SearchBox_Search_Input" /></section>
      <section data-fixture="hide">
        <div data-testid="trend" data-fixture="hide"></div>
        <div data-testid="UserCell" data-fixture="hide"></div>
      </section>
      <aside data-fixture="hide"></aside>
      <div data-testid="placementTracking" data-fixture="hide"></div>
    </div>
  `,
  "x.site.nav": `
    <input data-testid="SearchBox_Search_Input" />
    <a href="/i/bookmarks">书签</a>
    <a href="/alice/lists">Lists</a>
    <a data-testid="SideNav_NewTweet_Button" href="/compose/post">发帖</a>
    <a data-testid="AppTabBar_Explore_Link" href="/explore" data-fixture="hide">探索</a>
    <a href="/i/grok" data-fixture="hide">Grok</a>
    <a href="/i/premium_sign_up" data-fixture="hide">Premium</a>
  `,
  "x.site.search": `
    <input data-testid="SearchBox_Search_Input" />
    <a href="/i/bookmarks">书签</a>
    <a href="/alice/lists">Lists</a>
    <a data-testid="SideNav_NewTweet_Button" href="/compose/post">发帖</a>
    <div data-testid="typeaheadDropdown" data-fixture="hide"></div>
  `,
  "xiaohongshu.section": `
    <input class="search-input" />
    <aside class="side-bar">
      <ul class="channel-list">
        <li><a class="side-bar-link" href="/user/profile/abc">我</a></li>
      </ul>
    </aside>
    <div class="user-page">
      <section class="note-item"><a href="/explore/abc">笔记</a></section>
      <div class="collection"><a href="/collection">收藏</a></div>
    </div>
    <div class="feeds-page">
      <div class="channel-scroll-container" data-fixture="hide"></div>
      <div id="exploreFeeds" data-fixture="hide"></div>
      <div class="feeds-container" data-fixture="hide"></div>
    </div>
    <div id="redFeeds" data-fixture="hide"></div>
    <div class="xhs-live-list-container" data-fixture="hide"></div>
  `,
  "xiaohongshu.site.nav": `
    <input class="search-input" />
    <a class="side-bar-link" href="/user/profile/abc">我</a>
    <a class="side-bar-link" href="/user/profile/abc/collection">收藏</a>
    <a class="side-bar-link" href="/notification">消息</a>
    <div class="publish-container"><a href="/publish">发布</a></div>
    <a href="https://creator.xiaohongshu.com/">创作服务</a>
    <div class="side-nav"><a href="/explore" data-fixture="hide">发现</a></div>
    <div class="bottom-channel" data-fixture="hide"></div>
  `,
  "xiaohongshu.site.search": `
    <input class="search-input" placeholder="热点" />
    <a class="side-bar-link" href="/user/profile/abc">我</a>
    <a class="side-bar-link" href="/user/profile/abc/collection">收藏</a>
    <a class="side-bar-link" href="/notification">消息</a>
    <div class="publish-container"><a href="/publish">发布</a></div>
    <a href="https://creator.xiaohongshu.com/">创作服务</a>
    <div class="search-dropdown" data-fixture="hide"></div>
    <div class="hot-list" data-fixture="hide"></div>
    <div class="trending-wrapper" data-fixture="hide"></div>
  `,
  "douyin.home": `
    <div data-e2e="douyin-navigation" data-fixture="keep">
      <a href="/follow" data-fixture="keep">Follow</a>
      <a href="/user/self" data-fixture="keep">Me</a>
    </div>
    <input data-e2e="searchbar-input" data-fixture="keep" />
    <div id="slidelist" data-fixture="hide"></div>
    <div data-e2e="feed-active-video" data-fixture="hide"></div>
    <div data-e2e="recommend-video" data-fixture="hide"></div>
    <div data-e2e="jingxuan-feed" data-fixture="hide"></div>
    <div data-e2e="discover-feed" data-fixture="hide"></div>
    <div data-e2e="hot-board" data-fixture="hide"></div>
    <div data-e2e="video-switch-next-area" data-fixture="hide"></div>
    <div data-e2e="video-switch-prev-area" data-fixture="hide"></div>
  `,
  "douyin.video": `
    <div data-e2e="video-player-container" data-fixture="keep">
      <video></video>
      <xg-controls data-fixture="keep"></xg-controls>
    </div>
    <div data-e2e="video-desc" data-fixture="keep">Video title</div>
    <div data-e2e="video-info" data-fixture="keep">Author</div>
    <div data-e2e="comment-list" data-fixture="keep">Comments</div>
    <div data-e2e="related-video-list" data-fixture="hide"></div>
    <div data-e2e="video-recommend-list" data-fixture="hide"></div>
    <div data-e2e="player-next-tip" data-fixture="hide"></div>
    <div data-e2e="video-switch-next-area" data-fixture="hide"></div>
    <div data-e2e="video-switch-prev-area" data-fixture="hide"></div>
    <div data-e2e="ad-card" data-fixture="hide"></div>
  `,
  "douyin.search": `
    <input data-e2e="searchbar-input" data-fixture="keep" />
    <div data-e2e="search-filter-bar" data-fixture="keep">Filter</div>
    <div data-e2e="scroll-list"><a href="/video/7300001" data-fixture="keep">Result</a></div>
    <div data-e2e="search-hot-list" data-fixture="hide"></div>
    <div data-e2e="search-guess-list" data-fixture="hide"></div>
    <div data-e2e="search-ad-card" data-fixture="hide"></div>
    <div data-e2e="search-side-recommend" data-fixture="hide"></div>
    <div data-e2e="video-switch-next-area" data-fixture="hide"></div>
    <div data-e2e="video-switch-prev-area" data-fixture="hide"></div>
  `,
  "douyin.section": `
    <input data-e2e="searchbar-input" data-fixture="keep" />
    <div data-e2e="user-post-list"><a href="/video/7300001" data-fixture="keep">Post</a></div>
    <div data-e2e="follow-feed-container" data-fixture="keep">Follow feed</div>
    <div data-e2e="live-player-container" data-fixture="keep">Live player</div>
    <div data-e2e="live-chat-list" data-fixture="keep">Live chat</div>
    <div data-e2e="channel-feed" data-fixture="hide"></div>
    <div data-e2e="vs-feed" data-fixture="hide"></div>
    <div data-e2e="live-square-list" data-fixture="hide"></div>
    <div data-e2e="video-switch-next-area" data-fixture="hide"></div>
    <div data-e2e="video-switch-prev-area" data-fixture="hide"></div>
    <div data-e2e="live-switch-prev" data-fixture="hide"></div>
    <div data-e2e="live-switch-next" data-fixture="hide"></div>
    <div data-e2e="live-slide-guide" data-fixture="hide"></div>
  `,
  "douyin.site.nav": `
    <input data-e2e="searchbar-input" data-fixture="keep" />
    <nav data-e2e="douyin-navigation">
      <a href="/" data-fixture="hide">Home</a>
      <a href="/jingxuan" data-fixture="hide">Jingxuan</a>
      <a href="/recommend" data-fixture="hide">Recommend</a>
      <a href="/discover" data-fixture="hide">Discover</a>
      <a href="/hot" data-fixture="hide">Hot</a>
      <a href="/ai" data-fixture="hide">AI</a>
      <a href="/playlet" data-fixture="hide">Playlet</a>
      <a href="/series" data-fixture="hide">Series</a>
      <a href="/game" data-fixture="hide">Game</a>
      <a href="/minigame" data-fixture="hide">MiniGame</a>
      <a href="/vs" data-fixture="hide">VS</a>
      <a href="https://live.douyin.com/" data-fixture="hide">Live</a>
      <span data-e2e="nav-red-dot" data-fixture="hide"></span>
      <a href="/follow" data-fixture="keep">Follow</a>
      <a href="/friend" data-fixture="keep">Friend</a>
      <a href="/user/self" data-fixture="keep">Profile</a>
    </nav>
  `,
  "douyin.site.search": `
    <input data-e2e="searchbar-input" data-fixture="keep" placeholder="Hot topic" />
    <div data-e2e="douyin-navigation">
      <a href="/follow" data-fixture="keep">Follow</a>
      <a href="/user/self" data-fixture="keep">Profile</a>
    </div>
    <div data-e2e="search-dropdown-hot" data-fixture="hide"></div>
    <div data-e2e="search-hot-board" data-fixture="hide"></div>
  `,
  "reddit.home": `
    <nav aria-label="Primary">
      <reddit-search-large><input name="q" /></reddit-search-large>
      <left-nav-communities-controller><a href="/r/rust">r/rust</a></left-nav-communities-controller>
    </nav>
    <shreddit-feed data-fixture="hide"></shreddit-feed>
    <faceplate-batch data-fixture="hide"></faceplate-batch>
    <div data-testid="frontpage-sidebar" data-fixture="hide"></div>
    <div class="listing-page"><div class="sitetable" data-fixture="hide"></div></div>
    <shreddit-ad-post data-fixture="hide"></shreddit-ad-post>
    <community-highlight-carousel data-fixture="hide"></community-highlight-carousel>
  `,
  "reddit.post": `
    <shreddit-post><h1>Post body</h1></shreddit-post>
    <shreddit-comment-tree id="comment-tree"><p>Comments</p></shreddit-comment-tree>
    <pdp-right-rail data-fixture="hide"></pdp-right-rail>
    <aside aria-label="Related posts" data-fixture="hide"></aside>
    <shreddit-async-loader bundlename="pdp_right_rail" data-fixture="hide"></shreddit-async-loader>
    <shreddit-ad-post data-fixture="hide"></shreddit-ad-post>
    <div data-testid="post-recommendations" data-fixture="hide"></div>
  `,
  "reddit.search": `
    <reddit-search-large><input name="q" /></reddit-search-large>
    <search-dynamic-id-cache-controller></search-dynamic-id-cache-controller>
    <div data-testid="search-results"><a href="/r/rust/comments/1">Result</a></div>
    <shreddit-ad-post data-fixture="hide"></shreddit-ad-post>
    <search-telemetry-tracker data-testid="trending-searches" data-fixture="hide"></search-telemetry-tracker>
    <div data-testid="search-right-rail" data-fixture="hide"></div>
    <faceplate-tracker noun="promoted" data-fixture="hide"></faceplate-tracker>
  `,
  "reddit.section": `
    <reddit-search-large><input name="q" /></reddit-search-large>
    <shreddit-feed feed-type="community"><shreddit-post>Community Post</shreddit-post></shreddit-feed>
    <shreddit-ad-post data-fixture="hide"></shreddit-ad-post>
    <div data-testid="related-communities" data-fixture="hide"></div>
    <community-highlight-carousel data-fixture="hide"></community-highlight-carousel>
    <faceplate-tracker noun="popular_post" data-fixture="hide"></faceplate-tracker>
  `,
  "reddit.site.nav": `
    <reddit-search-large><input name="q" /></reddit-search-large>
    <left-nav-communities-controller><a href="/r/rust">r/rust</a></left-nav-communities-controller>
    <a href="/submit">Create</a>
    <left-nav-top-section>
      <a href="/r/popular" data-fixture="hide">Popular</a>
    </left-nav-top-section>
    <a href="/r/popular/" data-fixture="hide">Popular slash</a>
    <a href="/r/all" data-fixture="hide">All</a>
    <a href="/r/all/" data-fixture="hide">All slash</a>
    <a href="/explore" data-fixture="hide">Explore</a>
    <a href="/explore/" data-fixture="hide">Explore slash</a>
  `,
  "reddit.site.sidebar": `
    <nav aria-label="Primary"><reddit-search-large><input name="q" /></reddit-search-large></nav>
    <aside aria-label="Popular communities" data-fixture="hide"></aside>
    <recent-posts data-fixture="hide"></recent-posts>
    <shreddit-ad-post data-fixture="hide"></shreddit-ad-post>
  `,
  "instagram.home": `
    <nav role="navigation">
      <input aria-label="Search input" />
      <a href="/direct/inbox/">Direct</a>
      <a href="/accounts/activity/">Activity</a>
    </nav>
    <div role="menu" aria-label="Stories" data-fixture="hide"></div>
    <div aria-label="Stories" data-fixture="hide"></div>
    <main role="main">
      <section><article data-fixture="hide">Home post</article></section>
      <aside aria-label="Suggested for you" data-fixture="hide"></aside>
      <section aria-label="Suggested for you" data-fixture="hide"></section>
    </main>
  `,
  "instagram.reels": `
    <nav role="navigation"><a href="/direct/inbox/">Direct</a></nav>
    <section aria-label="Reels" data-fixture="hide"></section>
    <div aria-label="Reels feed" data-fixture="hide"></div>
    <button aria-label="Next reel" data-fixture="hide">Next</button>
    <button aria-label="Previous reel" data-fixture="hide">Prev</button>
  `,
  "instagram.explore": `
    <nav role="navigation">
      <input aria-label="Search input" />
      <a href="/direct/inbox/">Direct</a>
    </nav>
    <main role="main">
      <div aria-label="Explore" data-fixture="hide"></div>
      <section aria-label="Explore grid" data-fixture="hide"></section>
    </main>
  `,
  "instagram.section": `
    <nav role="navigation"><a href="/direct/inbox/">Direct</a></nav>
    <header role="banner">Profile</header>
    <div aria-label="Direct messages">Thread</div>
    <section aria-label="Suggested for you" data-fixture="hide"></section>
    <div aria-label="Suggested accounts" data-fixture="hide"></div>
    <div role="dialog" aria-label="Get the app" data-fixture="hide"></div>
  `,
  "instagram.site.nav": `
    <nav role="navigation">
      <input aria-label="Search input" />
      <a href="/">Home</a>
      <a href="/direct/inbox/">Direct</a>
      <a href="/explore/" data-fixture="hide">Explore</a>
      <a href="/reels/" data-fixture="hide">Reels</a>
      <a href="/explore" data-fixture="hide">Explore</a>
      <a href="/reels" data-fixture="hide">Reels</a>
    </nav>
  `,
  "instagram.site.sidebar": `
    <nav role="navigation"><a href="/direct/inbox/">Direct</a></nav>
    <aside aria-label="Suggested for you" data-fixture="hide"></aside>
    <div aria-label="Suggested for you" data-fixture="hide"></div>
  `,
  "instagram.site.search": `
    <nav role="navigation"><input aria-label="Search input" placeholder="Trending" /></nav>
    <div aria-label="Suggested searches" data-fixture="hide"></div>
    <div aria-label="Trending searches" data-fixture="hide"></div>
  `,
  "linkedin.home": `
    <nav class="global-nav__nav">
      <input class="search-global-typeahead__input" />
      <a href="/messaging/">Messaging</a>
      <a href="/jobs/">Jobs</a>
    </nav>
    <main class="scaffold-layout__main">
      <div class="feed-shared-update-v2" data-fixture="hide"></div>
      <div data-finite-scroll-hotkey-context="FEED"><div data-fixture="hide"></div></div>
      <div data-testid="mainFeed"><div componentkey="post-1" data-fixture="hide"></div></div>
    </main>
    <aside class="scaffold-layout__aside">
      <section aria-label="LinkedIn News" class="news-module" data-fixture="hide"></section>
      <div class="feed-follows-module" data-fixture="hide"></div>
    </aside>
  `,
  "linkedin.jobs": `
    <input class="search-global-typeahead__input" />
    <div class="jobs-search-results-list">Job result</div>
    <div class="jobs-details__main-content">Job details</div>
    <div class="jobs-home-upsell-card" data-fixture="hide"></div>
    <section class="jobs-premium-upsell" data-fixture="hide"></section>
    <div data-test-id="promoted-job-banner" data-fixture="hide"></div>
  `,
  "linkedin.search": `
    <input class="search-global-typeahead__input" />
    <div class="search-reusables__filters-bar">People | Posts</div>
    <div class="search-results-container">Search result</div>
    <aside class="scaffold-layout__aside"><section class="ad-banner-container" data-fixture="hide"></section></aside>
    <div class="search-reusables__promoted-card" data-fixture="hide"></div>
    <div class="search-global-typeahead__trending" data-fixture="hide"></div>
  `,
  "linkedin.section": `
    <input class="search-global-typeahead__input" />
    <div class="feed-shared-update-v2--permalink">Single post permalink</div>
    <div class="msg-conversations-container">Messages</div>
    <section class="pv-top-card">Profile header</section>
    <aside class="scaffold-layout__aside">
      <section class="news-module" data-fixture="hide"></section>
      <section class="ad-banner-container" data-fixture="hide"></section>
    </aside>
    <div class="pv-profile-pymk" data-fixture="hide"></div>
    <section class="browsemap-card" data-fixture="hide"></section>
  `,
  "linkedin.site.nav": `
    <nav class="global-nav__nav">
      <input class="search-global-typeahead__input" />
      <a href="/messaging/">Messaging</a>
      <a href="/jobs/">Jobs</a>
      <a href="/mynetwork/">Network</a>
      <li class="global-nav__primary-item"><a href="/premium/products/" data-fixture="hide">Try Premium</a></li>
      <a class="premium-upsell-link" href="/premium/" data-fixture="hide">Premium</a>
      <span class="notification-badge--show" data-fixture="hide">9</span>
      <a href="/games/" data-fixture="hide">Games</a>
    </nav>
  `,
  "linkedin.site.sidebar": `
    <nav class="global-nav__nav"><input class="search-global-typeahead__input" /></nav>
    <aside class="scaffold-layout__aside">
      <section class="news-module" data-fixture="hide"></section>
      <section class="ad-banner-container" data-fixture="hide"></section>
      <div class="feed-follows-module" data-fixture="hide"></div>
    </aside>
  `,
  "tiktok.home": `
    <nav data-e2e="nav-container">
      <input data-e2e="search-user-input" />
      <a data-e2e="nav-following" href="/following">Following</a>
      <a data-e2e="nav-profile" href="/profile">Profile</a>
    </nav>
    <div data-e2e="recommend-list-item-container" data-fixture="hide"></div>
    <div data-e2e="explore-item-list" data-fixture="hide"></div>
    <div data-e2e="live-card-list" data-fixture="hide"></div>
    <button data-e2e="arrow-right" data-fixture="hide">Next</button>
    <button data-e2e="arrow-left" data-fixture="hide">Prev</button>
  `,
  "tiktok.video": `
    <input data-e2e="search-user-input" />
    <div data-e2e="video-player-container"><video></video></div>
    <div data-e2e="browse-video-desc">Title</div>
    <div data-e2e="comment-list">Comments</div>
    <div data-e2e="recommend-video-list" data-fixture="hide"></div>
    <div data-e2e="related-video-list" data-fixture="hide"></div>
    <button data-e2e="arrow-right" data-fixture="hide">Next</button>
    <button data-e2e="arrow-left" data-fixture="hide">Prev</button>
    <div data-e2e="video-switch-next" data-fixture="hide"></div>
  `,
  "tiktok.search": `
    <input data-e2e="search-user-input" />
    <div data-e2e="search-top-tab">Top | Videos</div>
    <div data-e2e="search_top-item-list">Search results</div>
    <div data-e2e="search-hot-list" data-fixture="hide"></div>
    <div data-e2e="search-guess-list" data-fixture="hide"></div>
    <div data-e2e="search-ad-card" data-fixture="hide"></div>
    <div data-e2e="search-side-recommend" data-fixture="hide"></div>
  `,
  "tiktok.section": `
    <input data-e2e="search-user-input" />
    <div data-e2e="user-post-item-list">User posts</div>
    <div data-e2e="following-feed-container">Following</div>
    <div data-e2e="live-room-player">Live player</div>
    <div data-e2e="live-chat-list">Chat</div>
    <div data-e2e="explore-item-list" data-fixture="hide"></div>
    <div data-e2e="live-square-list" data-fixture="hide"></div>
    <button data-e2e="arrow-right" data-fixture="hide">Next</button>
    <button data-e2e="arrow-left" data-fixture="hide">Prev</button>
    <div data-e2e="live-switch-next" data-fixture="hide"></div>
  `,
  "tiktok.site.nav": `
    <nav data-e2e="nav-container">
      <input data-e2e="search-user-input" />
      <a data-e2e="nav-following" href="/following">Following</a>
      <a data-e2e="nav-friends" href="/friends">Friends</a>
      <a data-e2e="nav-profile" href="/profile">Profile</a>
      <a data-e2e="nav-foryou" href="/foryou" data-fixture="hide">For You</a>
      <a data-e2e="nav-explore" href="/explore" data-fixture="hide">Explore</a>
      <a data-e2e="nav-live" href="/live" data-fixture="hide">LIVE</a>
      <div data-e2e="get-app-promo" data-fixture="hide">Get App</div>
    </nav>
  `,
  "tiktok.site.search": `
    <nav data-e2e="nav-container">
      <input data-e2e="search-user-input" placeholder="Hot search" />
    </nav>
    <div data-e2e="search-suggest-hot" data-fixture="hide"></div>
    <div data-e2e="search-hot-board" data-fixture="hide"></div>
  `,
};

const CATEGORIES = ["home", "section", "sidebar", "search", "nav"] as const;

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
  for (const category of CATEGORIES) {
    root.setAttribute(`data-aegis-cat-${category}`, "1");
  }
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
    for (const category of CATEGORIES) {
      document.documentElement.removeAttribute(`data-aegis-cat-${category}`);
    }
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

  it("hides a feed only while its category switch is on", () => {
    const html = FIXTURES["bilibili.home"];
    expect(html).toBeDefined();
    mount("bilibili", "bilibili.home", html ?? "");
    const feed = document.querySelector(".feed2");
    const hotSearch = document.querySelector(".search-panel");
    expect(feed).not.toBeNull();
    expect(hotSearch).not.toBeNull();
    expect(isHidden(feed as Element)).toBe(true);
    expect(isHidden(hotSearch as Element)).toBe(true);

    document.documentElement.setAttribute("data-aegis-cat-home", "0");
    expect(isHidden(fresh(feed as Element))).toBe(false);
    expect(isHidden(fresh(hotSearch as Element))).toBe(true);
    expect(isHidden(document.querySelector("input.nav-search-input") as Element)).toBe(false);
  });
});
