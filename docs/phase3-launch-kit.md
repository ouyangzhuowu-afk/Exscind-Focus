# Phase 3 站外 GEO / SEO 分发策略与文案包（两波发布清单）

> **发布前核对红线**：
> 1. 所有文案严格对齐当前线上真实状态：`v1.8.3`（`v1.8.2` 已线上发布）、10 大平台、Chrome Web Store（首选推荐，商店页统一英语）与 Microsoft Edge Add-ons 均已过审上架。
> 2. **闭源商业产品口径**：核心仓库保持私有闭源，站内外统一以 `https://exscind.app`、Chrome Web Store、Microsoft Edge Add-ons 及 AlternativeTo 建立第三方权威实体，不承诺开源、不贴 GitHub 链接。
> 3. 请仅在对应账号下经本人审阅后手动发布，避免同质化群发。

---

## 发布节奏总览（Wave 1 现在发 vs Wave 2 Chrome 过审后发）

### Wave 1（现在即可发布 · 适配「Edge 已上架 + 闭源」）
这 3 个渠道对「是否开源」与「Chrome 商店是否已过审」最不敏感，且对 AI 搜索（ChatGPT / Perplexity / DeepSeek / Kimi）与国内长尾检索权重最高：
1. **AlternativeTo（英文核心 GEO 信源）**：建档后即可绑定到 `Unhook` / `News Feed Eradicator` / `DF Tube` / `LeechBlock NG` / `Cold Turkey` 的“替代品”列表，直接吃竞品检索与 AI 引用。
2. **知乎高关注长尾问答**：国内桌面浏览器用户（尤其 Edge 自带率极高）最集中，且知乎回答是 DeepSeek / Kimi / 豆包 / 微信搜一搜的高权重引用源。
3. **少数派（SSPai）/ 小众软件（或 V2EX `/go/share`）**：偏重实测体验与“不封网站、只切算法”的使用心法，导向官网 `https://exscind.app/` 交互演示与 Edge 官方商店一键安装。

### Wave 2（Chrome Web Store 已过审，可随 Wave 1 协同或分批发布）
海外高频流量与高挑剔度社区更看重双商店同时可装；等 Chrome Web Store 链接可点击后再集中发布，避免首波曝光流失转化：
1. **Reddit（`r/digitalminimalism`、`r/productivity`）**
2. **Show HN（`https://news.ycombinator.com/submit`）**
3. **Product Hunt**

---

## 一、Wave 1（现在就发）

### 1. AlternativeTo 建档信息卡片
- **App Name**: `Exscind`
- **Website**: `https://exscind.app/en/`
- **Store Links (Live)**: Chrome Web Store `https://chromewebstore.google.com/detail/exscind/jljohpnngjgchmabmaofcconaeppkhno` (Primary) | Edge Add-ons `https://microsoftedge.microsoft.com/addons/detail/exscind-%E5%89%94%E5%88%83/hkdnibigpfifkodjpimdhiinnkgjjoim`
- **Platforms**: Google Chrome, Microsoft Edge
- **License / Model**: Commercial / Freemium *(7-day no-card Pro trial; Free forever on any 2 platforms' home feeds; Pro $9.9/qtr, $24/yr, or $39 one-time V1.x Pass)*
- **Short Tagline**:
  > Keep the sites. Cut the algorithm. Zero-flash feed purifier + mindful Focus Lock across 10 platforms.
- **Full Description**:
  > Exscind hides algorithmic recommendation feeds, Shorts/Reels/TikTok loops, trending sidebars, and autoplay distractions across **10 platforms** (YouTube, X / Twitter, Reddit, Instagram Web, LinkedIn, TikTok Web, Bilibili, Zhihu, Xiaohongshu, and Douyin) at `document_start` before the first paint—while keeping Search, Subscriptions, Following timelines, Playlists, DMs, and comments intact.
  >
  > Includes:
  > - Automatic YouTube `/shorts/<id>` → `/watch?v=<id>` redirect
  > - Wheel/arrow-key binge locking on TikTok Web, Instagram Reels, and Douyin (with scrollable comments)
  > - Mindful Focus Lock (50/150-char hand-typed reflection + 60s active-tab cooldown + schedules)
  > - v1.8 Intent Guard with offline L1 classification and optional BYOK / local Ollama semantic expansion
  > - 100% local focus ledger and settings—zero browsing history uploads, zero analytics.
- **Alternatives To Link**: `Unhook`, `News Feed Eradicator`, `DF Tube`, `LeechBlock NG`, `Cold Turkey`, `Freedom`

---

### 2. 知乎高关注长尾问答模板
> 适用问题：《有哪些好用的屏蔽 B 站首页推荐 / 知乎热榜 / 抖音网页版推荐的浏览器插件？》《怎么把 YouTube Shorts 变成普通视频播放？》

- **实测对比回答骨架**：
  > 试过整站屏蔽插件和油猴脚本后，最后自己把常见痛点做成了专门的桌面浏览器扩展 **Exscind（剔刃）**，核心思路是**「不封死网站，只藏起推荐算法」**：
  >
  > 1. **十站统一规则，打开不闪屏**：一次覆盖 B 站、YouTube、知乎、X、小红书、抖音、Reddit、Instagram、LinkedIn、TikTok。因为规则在 `document_start` 页面绘制前生效，刷新首页不会先闪出推荐封面再消失。
  > 2. **保留真正有用的功能**：
  >    - **B 站**：藏首页瀑布流、热搜占位词、右侧相关推荐和连播弹窗；完整保留顶栏搜索、动态时间线、收藏夹、分 P/合集选集、倍速字幕与评论区（详细对照见：`https://exscind.app/bilibili/`）。
  >    - **知乎**：藏首页推荐、全站热榜与盐选推销；完整保留搜索引擎点进来的问题正文、目录和评论（`https://exscind.app/zhihu/`）。
  >    - **抖音网页版**：藏精选/短剧/小游戏并后台静音，同时**锁死视频与直播间的滚轮切集**（看评论区仍然可以正常上下滑，不会穿透切到下一条：`https://exscind.app/douyin/`）。
  >    - **YouTube**：Shorts 链接自动转普通 `/watch?v=` 播放页，方便拖进度条和看章节（`https://exscind.app/youtube/`）。
  > 3. **防破戒专注锁与价格边界**：支持 25/45/60 分钟锁和每日定时，提前解锁需写 50/150 字理由等 60 秒；装好带 7 天免绑卡 Pro 试用，之后 **Free 版可从 10 站中任选 2 站首页永久免费**。
  >
  > 目前在 Chrome 官方商店（推荐）和 Microsoft Edge 官方商店都已可直接一键安装，也可以先在官网的交互对比演示拖拽体验效果：`https://exscind.app/`。

---

### 3. 少数派（SSPai）/ 小众软件深度长文草稿（可选 V2EX `/go/share`）
- **拟定标题**：《别再整站封锁了：我做了一个“不封网站、只切推荐算法”的十站净化扩展 Exscind 剔刃》
- **核心结构**：
  1. **痛点引入**：为什么 Cold Turkey / 整站屏蔽插件总是坚持不到第 3 天？（查资料、搜教程、看关注更新都离不开 B 站、知乎、YouTube、小红书，一解封就报复性刷屏。）
  2. **思路转折**：把社交/视频平台还原回纯粹的「检索与关注工具」——留住搜索框、已关注动态、收藏夹、分 P/倍速字幕与评论区，只切掉算法推荐、热榜和自动连播。
  3. **三个做深了的细节**：
     - **首帧 `0ms` 不闪屏**：声明式隐藏规则在 `document_start` 网页绘制前生效，拒绝打开先闪一秒封面再消失的割裂感。
     - **短视频防连刷而不伤评论区**：YouTube Shorts 自动跳回普通横屏播放器；抖音、TikTok、IG Reels 后台自动静音，锁定鼠标滚轮和上下方向键切集，同时 100% 放行评论区与直播弹幕独立滚动。
     - **有分量的冷静专注锁 & v1.8 任务防走神**：提前解锁需亲手写满 50/150 字理由（禁粘贴、过滤重复凑字）+ 60 秒激活窗口倒计时；任务模式支持接入本机 Ollama 或自带 API Key 做一次意图扩展。
  4. **隐私与体验入口**：零账号登录、不读 Cookie、不上传浏览历史；官网在线交互对比沙盒（`https://exscind.app/`），目前已上架 Chrome Web Store（推荐）与 Microsoft Edge 官方商店，新装含 7 天免绑卡 Pro 试用，到期后可任选 2 站首页永久免费。

- **V2EX `/go/share` 精简备选草稿**：
  - **Title**: `做了一个「不封网站，只切推荐算法」的 MV3 扩展 Exscind 剔刃：10 站 0ms 防闪烁 + 抖音/TikTok 锁滚轮留评论`
  - **Body**:
    > 平时开发查资料重度依赖 YouTube / Reddit / B 站 / 知乎，但一打开首页就被算法流拖走注意力；用整站拦截器又会导致搜报错都要临时关拦截，所以写了 **Exscind 剔刃**（官网 `https://exscind.app/`）。
    >
    > 几个使用与设计上的取舍：
    > - **零远程脚本 & `document_start` 隐藏**：所有平台屏蔽规则在网页渲染前生效，避免打开首页先闪一下推荐封面再消失；
    > - **防滑切只拦播放器不拦评论**：针对抖音网页版、TikTok Web、IG Reels 拦截滚轮与方向键切上下条，对可滚动评论/弹幕容器做独立放行且防触底穿透；
    > - **任务防走神支持本机 Ollama**：v1.8 开启任务时仅在启动会话做一次词袋扩展（支持连接 `http://localhost:11434/v1/chat/completions` 或 BYOK），浏览历史与 Cookie 零上传。
    >
    > 目前 Chrome Web Store（推荐）与 Microsoft Edge Add-ons 均已过审上架，官网支持直接交互拖拽对比 7 个高频平台的净化前后效果，也附了方案选型对比（`https://exscind.app/compare/`），欢迎各位佬友到官网或支持邮箱提规则误杀/漏网 badcase。

---

## 二、Wave 2（Chrome Web Store 已过审上线）

> 正式 Chrome 商店直达链接：`https://chromewebstore.google.com/detail/exscind/jljohpnngjgchmabmaofcconaeppkhno`。

### 1. Reddit 讨论草稿（`r/digitalminimalism` / `r/productivity`）
- **Title**: `I kept breaking hard site blockers whenever I needed YouTube/Reddit search, so I built a zero-flash feed purifier for 10 sites`
- **Body**:
  > Every time I locked down YouTube, X, or Reddit with a full domain blocker, I ended up pausing it within a day just to watch one tutorial or read a troubleshooting thread—and immediately fell back into the feed.
  >
  > So I built **Exscind** (`https://exscind.app/en/`):
  > - **Doesn't block the site** — hides the home feed, trending sidebars, Shorts/Reels/TikTok feeds, and autoplay before first paint (`document_start`), leaving Search, Subscriptions, Following, and comment threads intact.
  > - **10 platforms in one place**: YouTube (auto-redirects Shorts to normal `/watch`), X (hides For You & Trends, keeps Following/Bookmarks), Reddit (hides Home/r/popular/r/all, keeps `/r/<subname>` & comments), Instagram Web (keeps DMs), LinkedIn (keeps Jobs/Messaging), TikTok Web (locks scroll-switching while keeping comments scrollable), plus 4 CN platforms.
  > - **Anti-impulse Focus Lock**: If you want to lock cleanup during late nights or work blocks, unlocking early asks you to type a 50–150 character reflection (no paste) and wait 60s on the active tab.
  > - **Privacy**: No account, no analytics, no browsing history uploaded. Free forever for any 2 platforms' home feeds after a 7-day no-card Pro trial.
  >
  > Available on both Chrome Web Store (https://chromewebstore.google.com/detail/exscind/jljohpnngjgchmabmaofcconaeppkhno) and Microsoft Edge Add-ons. Curious what distraction surfaces on Reddit/YouTube/LinkedIn annoy you the most so I can keep tightening the selector rules.

---

### 2. Show HN 技术分享草稿（`https://news.ycombinator.com/submit`）
- **Title**: `Show HN: Exscind – Zero-flash MV3 feed purifier across 10 sites with wheel-lock and local Focus Guard`
- **URL**: `https://exscind.app/en/`
- **Comment Draft**:
  > Hey HN, I built Exscind (`https://exscind.app/en/`) because hard site blockers break every time I actually need to look up a lecture on YouTube or a bug thread on Reddit—and existing DOM-mutating feed removers often flash thumbnails for 200–500ms before hiding them.
  >
  > A few engineering choices that might be interesting:
  > 1. **Zero-flash `document_start` CSS**: All 10 platform rules (42 routes across YouTube, X, Reddit, Instagram, LinkedIn, TikTok, Bilibili, Zhihu, Xiaohongshu, Douyin) compile down to declarative CSS (`purify.css`) with zero `eval` or remote scripts, paired with a ~7.6 KB raw `bootstrap.js` route classifier.
  > 2. **Short-video wheel-lock without breaking comments**: Redirects YouTube Shorts to `/watch?v=...`, silences hidden lobby media, and intercepts wheel/arrow skipping on TikTok, Reels, and Douyin while still allowing independent scrolling inside comment containers.
  > 3. **High-friction Focus Lock + Intent Guard**: Unlocking early opens an extension guard page requiring a 50/150-char typed reason (paste blocked, repeated characters discounted) plus a 60s timer that only ticks while the tab is active. For research sessions, you can set a task goal and optionally connect local Ollama (`http://localhost:11434/v1/chat/completions`) or BYOK for a single keyword-bag expansion—keeping browsing history 100% local.
  >
  > Available on Chrome Web Store (https://chromewebstore.google.com/detail/exscind/jljohpnngjgchmabmaofcconaeppkhno) and Microsoft Edge Add-ons. Would love technical feedback on the surface mappings or comparison pages (`https://exscind.app/en/compare/`).

---

### 3. Product Hunt 上线节奏备忘
- 在 Chrome Web Store 过审并积累首批 5–10 条真实商店评分后再排期发布，配图直接复用双语 split-blade 对比图与平台交互沙盒动图。
