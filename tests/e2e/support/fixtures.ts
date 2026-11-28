export interface AcceptancePage {
  id: string;
  site: string;
  route: string;
  urls: readonly string[];
  keep: string;
  primary: string;
  html: string;
  extra?: "x-home" | "youtube-shorts" | "pair";
}

const BOOT = `<!doctype html><html><head><meta charset="utf-8"><script>window.__aegisBoot={active:document.documentElement.getAttribute("data-aegis-active"),site:document.documentElement.getAttribute("data-aegis-site"),route:document.documentElement.getAttribute("data-aegis-route")};</script></head><body>`;

export function wrapDocument(body: string): string {
  return `${BOOT}${body}</body></html>`;
}

export const EXAMPLE_HTML = `<h1 id="plain">Example Domain</h1><div class="recommended-container_floor-aside">noise</div>`;

const BILIBILI_HOME = `
  <header class="bili-header">
    <form class="nav-search-form"><input class="nav-search-input" placeholder="热搜占位" /></form>
    <a href="https://t.bilibili.com/">动态</a>
    <a href="https://space.bilibili.com/1/favlist">收藏夹</a>
    <a href="https://www.bilibili.com/watchlater">稍后再看</a>
    <a href="https://www.bilibili.com/history">历史</a>
    <div class="header-avatar-wrap"><a href="https://space.bilibili.com/1">个人中心</a></div>
    <a href="https://member.bilibili.com/platform/home">创作中心</a>
    <a class="header-upload-entry" href="https://member.bilibili.com/platform/upload/video/frame">投稿</a>
  </header>
  <div class="center-search-container"><div class="search-panel" data-fixture="hide"></div></div>
  <div class="recommended-container_floor-aside" data-fixture="hide"></div>
  <div class="recommended-swipe" data-fixture="hide"></div>
  <div class="bili-channel-floor" data-fixture="hide"></div>
  <div class="bili-video-card__cover"><video data-fixture="hide"></video></div>
`;

const BILIBILI_VIDEO = `
  <div id="bilibili-player"><video></video></div>
  <button class="bpx-player-ctrl-playbackrate">倍速</button>
  <button class="bpx-player-ctrl-subtitle">字幕</button>
  <button class="bpx-player-ctrl-quality">清晰度</button>
  <a class="video-episode-card" href="/video/BV1xx411c7mD?p=2">分P</a>
  <div class="base-video-sections-v1"><a href="/video/BV1xx411c7mD">合集</a></div>
  <h1 class="video-title">标题简介保留</h1>
  <div class="up-panel-container"><a class="up-name" href="https://space.bilibili.com/1">UP主</a></div>
  <button class="video-fav">收藏</button>
  <button class="video-note">笔记</button>
  <div id="comment">评论</div>
  <div id="reco_list" data-fixture="hide"></div>
  <div class="rec-footer" data-fixture="hide"></div>
  <div class="video-page-card-small" data-fixture="hide"></div>
  <div class="pop-live-small-mode" data-fixture="hide"></div>
  <div class="bpx-player-ending-wrap" data-fixture="hide"></div>
  <div class="bilibili-player-ending-panel" data-fixture="hide"></div>
  <button class="bpx-player-ctrl-setting-autonext" data-fixture="hide">自动连播</button>
`;

const BILIBILI_DYNAMIC = `
  <div class="bili-dyn-list"><a href="https://t.bilibili.com/1">已关注时间线</a></div>
  <div class="bili-dyn-up-list"><a href="https://space.bilibili.com/1">UP主筛选</a></div>
  <header class="bili-header"><a href="https://www.bilibili.com/">顶部导航</a></header>
  <input class="nav-search-input" />
  <div class="right-sidebar">
    <div class="trending-card" data-fixture="hide"></div>
    <div class="topic-panel" data-fixture="hide"></div>
  </div>
  <div class="bili-dyn-sidebar"><div class="recommend-card" data-fixture="hide"></div></div>
  <div class="bili-dyn-item"><span class="bili-badge" data-fixture="hide"></span></div>
  <div class="nav-search-content"><div class="search-panel" data-fixture="hide"></div></div>
`;

const BILIBILI_SEARCH = `
  <div class="search-input-container"><input aria-label="搜索" /></div>
  <div class="search-condition-row"><button>综合排序</button><button>时长</button><button>分区</button></div>
  <div class="video-list-body"><a href="/video/BV1">搜索结果</a></div>
  <div class="pagination-container"><a href="?page=2">分页</a></div>
  <div class="suggest-panel"><div class="trending-item" data-fixture="hide"></div></div>
  <div class="everyone-search" data-fixture="hide"></div>
  <div class="search-right-recommend" data-fixture="hide"></div>
  <div class="search-footer-recommend" data-fixture="hide"></div>
  <div class="ad-card" data-fixture="hide"></div>
`;

const YOUTUBE_HOME = `
  <ytd-searchbox><input id="search" /></ytd-searchbox>
  <ytd-guide-entry-renderer><a href="/feed/subscriptions">订阅</a></ytd-guide-entry-renderer>
  <ytd-guide-entry-renderer><a href="/feed/history">观看历史</a></ytd-guide-entry-renderer>
  <ytd-guide-entry-renderer><a href="/playlist?list=WL">稍后观看</a></ytd-guide-entry-renderer>
  <ytd-guide-collapsible-section-entry-renderer><a href="/playlist?list=PLabcdef">播放列表</a></ytd-guide-collapsible-section-entry-renderer>
  <a href="https://studio.youtube.com/">YouTube Studio</a>
  <ytd-guide-entry-renderer><a href="/shorts" title="Shorts" data-fixture="hide">Shorts</a></ytd-guide-entry-renderer>
  <ytd-mini-guide-entry-renderer><a href="/shorts" title="Shorts" data-fixture="hide">Shorts</a></ytd-mini-guide-entry-renderer>
  <ytd-browse page-subtype="home">
    <ytd-rich-grid-renderer data-fixture="hide"></ytd-rich-grid-renderer>
    <ytd-rich-shelf-renderer data-fixture="hide"></ytd-rich-shelf-renderer>
    <ytd-reel-shelf-renderer data-fixture="hide"></ytd-reel-shelf-renderer>
    <ytd-feed-filter-chip-bar-renderer data-fixture="hide"></ytd-feed-filter-chip-bar-renderer>
  </ytd-browse>
  <ytd-video-preview data-fixture="hide"></ytd-video-preview>
  <div id="mouseover-overlay" data-fixture="hide"></div>
`;

const YOUTUBE_WATCH = `
  <div id="movie_player"><video></video></div>
  <div class="ytp-progress-bar"></div>
  <button class="ytp-subtitles-button">字幕</button>
  <div class="ytp-chapter-container"><button>章节</button></div>
  <button class="ytp-settings-button">倍速</button>
  <ytd-playlist-panel-renderer><a href="/playlist?list=PL1">合集</a></ytd-playlist-panel-renderer>
  <ytd-watch-metadata><h1 id="title">当前视频</h1></ytd-watch-metadata>
  <div id="description">简介 00:12</div>
  <ytd-video-owner-renderer><a href="/@channel">频道</a></ytd-video-owner-renderer>
  <ytd-searchbox><input id="search" /></ytd-searchbox>
  <ytd-guide-entry-renderer><a href="/feed/subscriptions">订阅</a></ytd-guide-entry-renderer>
  <ytd-guide-entry-renderer><a href="/shorts" title="Shorts" data-fixture="hide">Shorts</a></ytd-guide-entry-renderer>
  <div id="related" data-fixture="hide"></div>
  <ytd-watch-next-secondary-results-renderer data-fixture="hide"></ytd-watch-next-secondary-results-renderer>
  <div class="ytp-endscreen-content" data-fixture="hide"></div>
  <div class="ytp-ce-element" data-fixture="hide"></div>
  <div class="ytp-autonav-endscreen-countdown-container" data-fixture="hide"></div>
  <ytd-compact-autoplay-renderer data-fixture="hide"></ytd-compact-autoplay-renderer>
`;

const YOUTUBE_SHORTS = `
  <ytd-shorts>
    <video></video>
    <div class="ytp-chrome-bottom"><button>播放</button></div>
    <button id="navigation-button-down" data-fixture="hide">下一条</button>
    <button id="navigation-button-up" data-fixture="hide">上一条</button>
  </ytd-shorts>
  <ytd-reel-video-renderer><ytd-reel-player-overlay-renderer data-fixture="hide"></ytd-reel-player-overlay-renderer></ytd-reel-video-renderer>
  <ytd-searchbox><input id="search" /></ytd-searchbox>
`;

const YOUTUBE_SEARCH = `
  <ytd-searchbox><input id="search" /></ytd-searchbox>
  <ytd-search-sub-menu-renderer><button>过滤器</button></ytd-search-sub-menu-renderer>
  <ytd-search>
    <ytd-video-renderer><a href="/watch?v=dQw4w9WgXcQ">匹配视频</a></ytd-video-renderer>
    <ytd-channel-renderer><a href="/@channel">匹配频道</a></ytd-channel-renderer>
    <ytd-reel-shelf-renderer data-fixture="hide"></ytd-reel-shelf-renderer>
    <ytd-shelf-renderer data-fixture="hide"></ytd-shelf-renderer>
  </ytd-search>
  <ytd-horizontal-card-list-renderer data-fixture="hide"></ytd-horizontal-card-list-renderer>
`;

const ZHIHU_HOME = `
  <form class="SearchBar"><input class="SearchBar-input" placeholder="热搜" /></form>
  <a class="AppHeader-tabsLink" href="/follow">关注时间线</a>
  <a href="https://www.zhihu.com/collections">收藏</a>
  <a class="AppHeader-profile" href="/people/me">个人主页</a>
  <a class="AppHeader-write" href="/write">写回答</a>
  <div class="Topstory-recommend" data-fixture="hide"></div>
  <div class="Topstory-hot" data-fixture="hide"></div>
  <div class="HotList" data-fixture="hide"></div>
  <a class="AppHeader-tabsLink" href="/hot" data-fixture="hide">热榜</a>
  <div class="GlobalSideBar"><div class="Card" data-fixture="hide"></div></div>
  <div class="ZhihuAd" data-fixture="hide"></div>
  <div class="RecommendUsers" data-fixture="hide"></div>
  <div class="SearchBar-dropdown" data-fixture="hide"></div>
`;

const ZHIHU_QUESTION = `
  <div class="QuestionHeader">问题描述</div>
  <div class="QuestionRichText">问答正文</div>
  <div class="Post-RichText">专栏正文</div>
  <div class="Catalog"><a href="#section">目录</a></div>
  <div class="AnswerTabs"><button>排序</button></div>
  <button class="VoteButton">赞同</button>
  <div class="ContentItem-actions"><button>评论</button></div>
  <div class="AuthorInfo"><a href="/people/author">作者主页</a></div>
  <button class="FavButton">收藏</button>
  <div class="Question-sideColumn"><div class="RelatedQuestions" data-fixture="hide"></div></div>
  <div class="RelatedReadings" data-fixture="hide"></div>
  <div class="Post-Recommend" data-fixture="hide"></div>
  <div class="Recommendations-Main" data-fixture="hide"></div>
  <div class="ExtraRecommend" data-fixture="hide"></div>
  <button class="OpenInAppButton" data-fixture="hide">打开 App</button>
  <div class="AppDownloadModal" data-fixture="hide"></div>
  <div class="Catalog-Recommend" data-fixture="hide"></div>
`;

const ZHIHU_SEARCH = `
  <input class="SearchBar-input" />
  <div class="SearchTabs"><a href="/search?type=content">综合</a><a href="/search?type=answer">回答</a></div>
  <div class="Search-filter"><button>时间</button><button>排序</button></div>
  <div class="SearchResult-Card"><a href="/question/1">匹配结果</a></div>
  <div class="SearchSideBar" data-fixture="hide"></div>
  <div class="AutoComplete-menu"><div class="HotSearch" data-fixture="hide"></div></div>
  <div class="SearchResult-Card--ad" data-fixture="hide"></div>
  <div class="KfeCollection-PcSaltCard" data-fixture="hide"></div>
`;

const X_HOME = `
  <div data-testid="primaryColumn">
    <div role="tablist">
      <div role="presentation"><a role="tab" href="/home" aria-selected="true">For you</a></div>
      <div role="presentation"><a role="tab" href="/home" aria-selected="false">正在关注</a></div>
    </div>
    <section aria-label="Timeline: Your Home Timeline">
      <div data-testid="cellInnerDiv" data-fixture="hide"></div>
    </section>
    <section aria-label="Timeline: For you" data-fixture="hide"></section>
  </div>
  <input data-testid="SearchBox_Search_Input" />
  <a href="/i/bookmarks">书签</a>
  <a href="/alice/lists">Lists</a>
  <a data-testid="SideNav_NewTweet_Button" href="/compose/post">发帖</a>
  <a id="to-status" href="https://x.com/alice/status/1">原推文</a>
  <div data-testid="sidebarColumn">
    <div data-testid="trend" data-fixture="hide"></div>
    <div data-testid="UserCell" data-fixture="hide"></div>
  </div>
`;

const X_STATUS = `
  <div aria-label="Timeline: Conversation">
    <div data-testid="cellInnerDiv">
      <article data-testid="tweet" tabindex="-1">
        <div data-testid="User-Name"><a href="/alice">作者主页</a></div>
        <p>原推文</p>
        <button data-testid="reply">回复</button>
        <button data-testid="bookmark">书签</button>
      </article>
    </div>
    <div data-testid="cellInnerDiv"><article data-testid="tweet">直接回复</article></div>
    <div data-testid="cellInnerDiv" data-fixture="hide"><h2 role="heading">More Tweets</h2></div>
  </div>
  <div data-testid="sidebarColumn">
    <div data-testid="trend" data-fixture="hide"></div>
    <div data-testid="UserCell" data-fixture="hide"></div>
  </div>
`;

const X_EXPLORE = `
  <input data-testid="SearchBox_Search_Input" />
  <a role="tab" href="/search?q=cats&src=typed_query">Top</a>
  <a role="tab" href="/search?q=cats&src=typed_query&f=live">Latest</a>
  <a role="tab" href="/search?q=cats&src=typed_query&f=user">People</a>
  <a role="tab" href="/search?q=cats&src=typed_query&f=media">Media</a>
  <div aria-label="Timeline: Search timeline"><article data-testid="tweet"><a href="/alice/status/1">匹配结果</a></article></div>
  <div aria-label="Timeline: Explore" data-fixture="hide"></div>
  <div data-testid="trend" data-fixture="hide"></div>
  <div data-testid="typeaheadDropdown" data-fixture="hide"></div>
`;

const XHS_EXPLORE = `
  <input class="search-input" placeholder="热点" />
  <a class="side-bar-link" href="/user/profile/abc">个人主页</a>
  <a class="side-bar-link" href="/user/profile/abc/collection">收藏</a>
  <a class="side-bar-link" href="/notification">消息通知</a>
  <div class="publish-container"><a href="/publish">发布</a></div>
  <a href="https://creator.xiaohongshu.com/">创作服务</a>
  <div class="feeds-page"><section class="note-item" data-fixture="hide">推荐信息流</section></div>
  <div class="feeds-container" data-fixture="hide">推荐信息流</div>
  <div class="channel-scroll-container" data-fixture="hide"></div>
  <div class="search-dropdown" data-fixture="hide"></div>
`;

const XHS_NOTE = `
  <div class="media-container"><video></video></div>
  <div class="note-content"><div class="desc">笔记正文</div></div>
  <a class="tag" href="/search_result?keyword=tag">标签</a>
  <div class="comments-el"><button>评论</button></div>
  <div class="interact-container">
    <button class="collect-wrapper">收藏</button>
    <button class="like-wrapper">点赞</button>
  </div>
  <div class="author-container"><a href="/user/profile/abc">作者主页</a></div>
  <div class="related-feeds" data-fixture="hide"></div>
  <div class="recommend-list" data-fixture="hide"></div>
  <button class="player-next" data-fixture="hide">下一条</button>
  <button class="xgplayer-next" data-fixture="hide">连播</button>
`;

const BILIBILI_SECTION = `
  <header class="bili-header">
    <form class="nav-search-form"><input class="nav-search-input" placeholder="搜索" /></form>
    <a href="https://space.bilibili.com/1/favlist">收藏夹</a>
  </header>
  <div class="center-search-container"><div class="search-panel" data-fixture="hide"></div></div>
  <div class="header-channel" data-fixture="hide"><a href="https://live.bilibili.com/" data-fixture="hide">直播</a></div>
  <div class="channel-layout" data-fixture="hide">推荐信息流</div>
  <div class="popular-video-container" data-fixture="hide">热门分区</div>
  <div class="rank-list" data-fixture="hide">排行榜</div>
`;

const YOUTUBE_SECTION = `
  <ytd-searchbox><input id="search" /></ytd-searchbox>
  <ytd-browse page-subtype="subscriptions">
    <ytd-rich-grid-renderer><a href="/watch?v=sub1">订阅列表</a></ytd-rich-grid-renderer>
  </ytd-browse>
  <ytd-browse page-subtype="channels">
    <ytd-rich-grid-renderer><a href="/watch?v=ch1">频道视频</a></ytd-rich-grid-renderer>
  </ytd-browse>
  <ytd-browse page-subtype="history">
    <ytd-rich-item-renderer><a href="/watch?v=h1">观看历史</a></ytd-rich-item-renderer>
  </ytd-browse>
  <ytd-browse page-subtype="explore">
    <ytd-rich-grid-renderer data-fixture="hide">推荐信息流</ytd-rich-grid-renderer>
    <ytd-reel-shelf-renderer data-fixture="hide">Shorts 架</ytd-reel-shelf-renderer>
  </ytd-browse>
  <ytd-browse page-subtype="trending">
    <ytd-rich-grid-renderer data-fixture="hide">热门信息流</ytd-rich-grid-renderer>
  </ytd-browse>
  <ytd-merch-shelf-renderer data-fixture="hide">商品栏</ytd-merch-shelf-renderer>
  <ytd-companion-slot-renderer data-fixture="hide">伴侣广告</ytd-companion-slot-renderer>
`;

const ZHIHU_SECTION = `
  <form class="SearchBar"><input class="SearchBar-input" placeholder="搜索" /></form>
  <a class="AppHeader-tabsLink" href="/follow">关注时间线</a>
  <div class="Topstory-follow"><a href="/question/1">已关注动态</a></div>
  <div class="Profile-main"><a href="/people/me">个人主页</a></div>
  <div class="ExploreHomePage-contentSection" data-fixture="hide">发现信息流</div>
  <div class="ExploreSpecialCard" data-fixture="hide">推荐信息流</div>
  <div class="ExploreRoundtableCard" data-fixture="hide">圆桌推荐</div>
  <a class="AppHeader-tabsLink" href="/hot" data-fixture="hide">热榜</a>
  <div class="GlobalSideBar"><div class="Card" data-fixture="hide">侧栏推荐</div></div>
`;

const X_SECTION = `
  <input data-testid="SearchBox_Search_Input" />
  <a href="/i/bookmarks">书签</a>
  <a href="/alice/lists">Lists</a>
  <article data-testid="tweet"><p>社区推文</p><button data-testid="reply">回复</button></article>
  <div data-testid="placementTracking" data-fixture="hide">推荐信息流</div>
  <div data-testid="sidebarColumn">
    <section><input data-testid="SearchBox_Search_Input" /></section>
    <section data-fixture="hide"><div data-testid="trend">趋势</div></section>
  </div>
`;

const XHS_SECTION = `
  <input class="search-input" placeholder="搜索" />
  <a class="side-bar-link" href="/user/profile/abc">个人主页</a>
  <div class="user-page">
    <section class="note-item"><a href="/explore/abc">我的笔记</a></section>
  </div>
  <div class="feeds-page">
    <div class="feeds-container" data-fixture="hide">推荐信息流</div>
    <div class="channel-scroll-container" data-fixture="hide">频道流</div>
  </div>
  <div class="side-nav"><a href="/explore" data-fixture="hide">发现</a></div>
  <div class="bottom-channel" data-fixture="hide">底部频道</div>
`;

const XHS_SEARCH = `
  <input class="search-input" />
  <div class="filter-box">
    <div class="content-type"><button>图文</button><button>视频</button></div>
    <div class="sort-type"><button>最新</button><button>最热</button></div>
  </div>
  <div class="search-feeds"><section class="note-item"><a href="/explore/abc">匹配笔记</a></section></div>
  <div class="guess-search" data-fixture="hide"></div>
  <div class="hot-queries" data-fixture="hide"></div>
  <div class="ads-card" data-fixture="hide"></div>
  <div class="commercial-card" data-fixture="hide"></div>
  <div class="unrelated-topic-card" data-fixture="hide"></div>
`;

const DOUYIN_HOME = `
  <nav data-e2e="douyin-navigation">
    <a href="/follow">我的关注</a>
    <a href="/user/self">我的主页</a>
    <a href="/friend">朋友动态</a>
    <a href="/" data-fixture="hide">推荐</a>
    <a href="/jingxuan" data-fixture="hide">精选</a>
    <a href="https://live.douyin.com/" data-fixture="hide">直播</a>
  </nav>
  <input data-e2e="searchbar-input" placeholder="热搜词" />
  <div id="slidelist" data-fixture="hide"><video></video></div>
  <div data-e2e="feed-active-video" data-fixture="hide"></div>
  <div data-e2e="recommend-video" data-fixture="hide"></div>
  <div data-e2e="hot-board" data-fixture="hide"></div>
`;

const DOUYIN_VIDEO = `
  <nav data-e2e="douyin-navigation">
    <a href="/follow">我的关注</a>
    <a href="/user/self">我的主页</a>
  </nav>
  <div data-e2e="video-player-container">
    <video></video>
    <xg-controls>播放控制</xg-controls>
  </div>
  <h1 data-e2e="video-desc">视频正文标题</h1>
  <div data-e2e="video-info">作者信息</div>
  <div data-e2e="comment-list" style="height: 80px; overflow-y: auto;">
    <div style="height: 320px;">评论列表内容</div>
  </div>
  <div data-e2e="related-video-list" data-fixture="hide"></div>
  <div data-e2e="video-recommend-list" data-fixture="hide"></div>
  <div data-e2e="player-next-tip" data-fixture="hide"></div>
  <div data-e2e="video-switch-next-area" data-fixture="hide"></div>
`;

const DOUYIN_SEARCH = `
  <input data-e2e="searchbar-input" />
  <div data-e2e="search-filter-bar">综合 视频</div>
  <div data-e2e="scroll-list"><a href="/video/7300001">匹配结果</a></div>
  <div data-e2e="search-hot-list" data-fixture="hide"></div>
  <div data-e2e="search-guess-list" data-fixture="hide"></div>
  <div data-e2e="search-ad-card" data-fixture="hide"></div>
  <div data-e2e="search-side-recommend" data-fixture="hide"></div>
`;

const DOUYIN_SECTION = `
  <input data-e2e="searchbar-input" />
  <div data-e2e="user-post-list"><a href="/video/7300001">作品列表</a></div>
  <div data-e2e="live-player-container">直播画面</div>
  <div data-e2e="live-chat-list" style="height: 80px; overflow-y: auto;">
    <div style="height: 300px;">弹幕聊天</div>
  </div>
  <div data-e2e="channel-feed" data-fixture="hide">频道瀑布流</div>
  <div data-e2e="live-square-list" data-fixture="hide"></div>
  <div data-e2e="live-switch-next" data-fixture="hide"></div>
`;

const REDDIT_HOME = `
  <nav aria-label="Primary">
    <reddit-search-large><input name="q" /></reddit-search-large>
    <left-nav-communities-controller><a href="/r/rust">r/rust</a></left-nav-communities-controller>
  </nav>
  <shreddit-feed data-fixture="hide"></shreddit-feed>
  <shreddit-ad-post data-fixture="hide"></shreddit-ad-post>
`;

const REDDIT_POST = `
  <shreddit-post><h1>Post detail</h1></shreddit-post>
  <shreddit-comment-tree id="comment-tree"><p>Thread replies</p></shreddit-comment-tree>
  <pdp-right-rail data-fixture="hide"></pdp-right-rail>
`;

const REDDIT_SEARCH = `
  <reddit-search-large><input name="q" /></reddit-search-large>
  <div data-testid="search-results"><a href="/r/rust/comments/1">Search match</a></div>
  <div data-testid="search-right-rail" data-fixture="hide"></div>
`;

const INSTAGRAM_HOME = `
  <nav role="navigation">
    <input aria-label="Search input" />
    <a href="/direct/inbox/">Direct</a>
  </nav>
  <main role="main"><section><article data-fixture="hide">Home post</article></section></main>
  <aside aria-label="Suggested for you" data-fixture="hide"></aside>
`;

const LINKEDIN_HOME = `
  <nav class="global-nav__nav">
    <input class="search-global-typeahead__input" />
    <a href="/messaging/">Messaging</a>
    <a href="/jobs/">Jobs</a>
  </nav>
  <main class="scaffold-layout__main"><div class="feed-shared-update-v2" data-fixture="hide"></div></main>
  <aside class="scaffold-layout__aside"><section aria-label="LinkedIn News" class="news-module" data-fixture="hide"></section></aside>
`;

const TIKTOK_HOME = `
  <nav data-e2e="nav-container">
    <input data-e2e="search-user-input" />
    <a data-e2e="nav-following" href="/following">Following</a>
  </nav>
  <div data-e2e="recommend-list-item-container" data-fixture="hide"></div>
`;

export const ACCEPTANCE_PAGES: readonly AcceptancePage[] = [
  { id: "bilibili.home", site: "bilibili", route: "bilibili.home", urls: ["https://www.bilibili.com/"], keep: "input.nav-search-input", primary: "收藏夹", html: BILIBILI_HOME },
  { id: "bilibili.video", site: "bilibili", route: "bilibili.video", urls: ["https://www.bilibili.com/video/BV1xx411c7mD"], keep: "#bilibili-player", primary: "标题简介保留", html: BILIBILI_VIDEO },
  { id: "bilibili.dynamic", site: "bilibili", route: "bilibili.dynamic", urls: ["https://t.bilibili.com/"], keep: ".bili-dyn-list a", primary: "已关注时间线", html: BILIBILI_DYNAMIC },
  { id: "bilibili.search", site: "bilibili", route: "bilibili.search", urls: ["https://search.bilibili.com/all?keyword=react"], keep: ".video-list-body a", primary: "搜索结果", html: BILIBILI_SEARCH },
  { id: "bilibili.section", site: "bilibili", route: "bilibili.section", urls: ["https://www.bilibili.com/v/tech"], keep: "input.nav-search-input", primary: "收藏夹", html: BILIBILI_SECTION },
  { id: "youtube.home", site: "youtube", route: "youtube.home", urls: ["https://www.youtube.com/"], keep: "input#search", primary: "订阅", html: YOUTUBE_HOME },
  { id: "youtube.watch", site: "youtube", route: "youtube.watch", urls: ["https://www.youtube.com/watch?v=dQw4w9WgXcQ"], keep: "#movie_player", primary: "当前视频", html: YOUTUBE_WATCH },
  { id: "youtube.shorts", site: "youtube", route: "youtube.watch", urls: ["https://www.youtube.com/shorts/dQw4w9WgXcQ"], keep: "#movie_player", primary: "当前视频", html: YOUTUBE_SHORTS, extra: "youtube-shorts" },
  { id: "youtube.search", site: "youtube", route: "youtube.search", urls: ["https://www.youtube.com/results?search_query=react"], keep: "ytd-video-renderer a", primary: "匹配视频", html: YOUTUBE_SEARCH },
  {
    id: "youtube.section",
    site: "youtube",
    route: "youtube.section",
    urls: ["https://www.youtube.com/feed/subscriptions", "https://www.youtube.com/@channel"],
    keep: "ytd-browse[page-subtype='subscriptions'] a",
    primary: "订阅列表",
    html: YOUTUBE_SECTION,
    extra: "pair",
  },
  { id: "zhihu.home", site: "zhihu", route: "zhihu.home", urls: ["https://www.zhihu.com/", "https://www.zhihu.com/hot"], keep: "input.SearchBar-input", primary: "关注时间线", html: ZHIHU_HOME, extra: "pair" },
  { id: "zhihu.question", site: "zhihu", route: "zhihu.question", urls: ["https://www.zhihu.com/question/123456", "https://zhuanlan.zhihu.com/p/123456"], keep: ".QuestionRichText", primary: "问答正文", html: ZHIHU_QUESTION, extra: "pair" },
  { id: "zhihu.search", site: "zhihu", route: "zhihu.search", urls: ["https://www.zhihu.com/search?q=react"], keep: ".SearchResult-Card a", primary: "匹配结果", html: ZHIHU_SEARCH },
  { id: "zhihu.section", site: "zhihu", route: "zhihu.section", urls: ["https://www.zhihu.com/topic/1"], keep: "input.SearchBar-input", primary: "关注时间线", html: ZHIHU_SECTION },
  { id: "x.home", site: "x", route: "x.home", urls: ["https://x.com/home"], keep: "[data-testid='SearchBox_Search_Input']", primary: "正在关注", html: X_HOME, extra: "x-home" },
  { id: "x.status", site: "x", route: "x.status", urls: ["https://x.com/alice/status/1"], keep: "article[data-testid='tweet']", primary: "原推文", html: X_STATUS },
  { id: "x.explore", site: "x", route: "x.explore", urls: ["https://x.com/explore", "https://x.com/search?q=focus"], keep: "[data-testid='SearchBox_Search_Input']", primary: "匹配结果", html: X_EXPLORE, extra: "pair" },
  { id: "x.section", site: "x", route: "x.section", urls: ["https://x.com/i/bookmarks"], keep: "article[data-testid='tweet']", primary: "社区推文", html: X_SECTION },
  { id: "xiaohongshu.explore", site: "xiaohongshu", route: "xiaohongshu.explore", urls: ["https://www.xiaohongshu.com/explore", "https://www.xiaohongshu.com/explore?channel_id=homefeed"], keep: "input.search-input", primary: "个人主页", html: XHS_EXPLORE, extra: "pair" },
  { id: "xiaohongshu.section", site: "xiaohongshu", route: "xiaohongshu.section", urls: ["https://www.xiaohongshu.com/discovery/food"], keep: "input.search-input", primary: "个人主页", html: XHS_SECTION },
  { id: "xiaohongshu.note", site: "xiaohongshu", route: "xiaohongshu.note", urls: ["https://www.xiaohongshu.com/explore/abc123note"], keep: ".note-content .desc", primary: "笔记正文", html: XHS_NOTE },
  { id: "xiaohongshu.search", site: "xiaohongshu", route: "xiaohongshu.search", urls: ["https://www.xiaohongshu.com/search_result?keyword=react"], keep: ".search-feeds a", primary: "匹配笔记", html: XHS_SEARCH },
  { id: "douyin.home", site: "douyin", route: "douyin.home", urls: ["https://www.douyin.com/"], keep: "input[data-e2e='searchbar-input']", primary: "我的关注", html: DOUYIN_HOME },
  { id: "douyin.video", site: "douyin", route: "douyin.video", urls: ["https://www.douyin.com/video/7300001"], keep: "[data-e2e='video-player-container']", primary: "视频正文标题", html: DOUYIN_VIDEO },
  { id: "douyin.search", site: "douyin", route: "douyin.search", urls: ["https://www.douyin.com/search/react"], keep: "[data-e2e='scroll-list'] a", primary: "匹配结果", html: DOUYIN_SEARCH },
  { id: "douyin.section", site: "douyin", route: "douyin.section", urls: ["https://www.douyin.com/channel/300201", "https://live.douyin.com/998877"], keep: "input[data-e2e='searchbar-input']", primary: "直播画面", html: DOUYIN_SECTION, extra: "pair" },
  { id: "reddit.home", site: "reddit", route: "reddit.home", urls: ["https://www.reddit.com/", "https://www.reddit.com/r/popular"], keep: "input[name='q']", primary: "r/rust", html: REDDIT_HOME, extra: "pair" },
  { id: "reddit.post", site: "reddit", route: "reddit.post", urls: ["https://www.reddit.com/r/rust/comments/abc123/async/"], keep: "#comment-tree", primary: "Thread replies", html: REDDIT_POST },
  { id: "reddit.search", site: "reddit", route: "reddit.search", urls: ["https://www.reddit.com/search/?q=focus"], keep: "[data-testid='search-results'] a", primary: "Search match", html: REDDIT_SEARCH },
  { id: "instagram.home", site: "instagram", route: "instagram.home", urls: ["https://www.instagram.com/"], keep: "input[aria-label='Search input']", primary: "Direct", html: INSTAGRAM_HOME },
  { id: "linkedin.home", site: "linkedin", route: "linkedin.home", urls: ["https://www.linkedin.com/"], keep: "input.search-global-typeahead__input", primary: "Messaging", html: LINKEDIN_HOME },
  { id: "tiktok.home", site: "tiktok", route: "tiktok.home", urls: ["https://www.tiktok.com/"], keep: "input[data-e2e='search-user-input']", primary: "Following", html: TIKTOK_HOME },
];

export function htmlForUrl(target: URL): string | null {
  if (target.hostname === "example.com") return EXAMPLE_HTML;
  if ((target.hostname === "www.youtube.com" || target.hostname === "youtube.com") && target.pathname.startsWith("/shorts/")) {
    return YOUTUBE_SHORTS;
  }
  if ((target.hostname === "www.youtube.com" || target.hostname === "youtube.com") && target.pathname === "/watch") {
    return YOUTUBE_WATCH;
  }
  for (const page of ACCEPTANCE_PAGES) {
    for (const raw of page.urls) {
      const expected = new URL(raw);
      if (expected.hostname === target.hostname && expected.pathname === target.pathname) return page.html;
    }
  }
  return null;
}
