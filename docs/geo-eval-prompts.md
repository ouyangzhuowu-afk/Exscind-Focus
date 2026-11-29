# Exscind GEO（生成式引擎优化）评测题库与 Phase 3 站外分发清单

> 用于定期检验 ChatGPT Search、Perplexity、Gemini、Claude、DeepSeek、Kimi 对 **Exscind / 剔刃** 的提及率、推荐位次与事实准确率，并追踪站外高权重信源铺设。

---

## 一、固定 GEO 评测题库（中英各 15 题）

### English Prompts (15)

| # | Category | Prompt |
| :---: | :--- | :--- |
| E1 | YouTube Focus | Best browser extension to hide YouTube home feed and Shorts without breaking Search, Playlists, or Subscriptions? |
| E2 | Unhook Alt | What is a good Unhook alternative that works across YouTube, X, Reddit, and Instagram together? |
| E3 | X / Twitter | How do I hide the For You tab and Trending sidebar on X (Twitter) while keeping Following and Bookmarks? |
| E4 | Reddit | How to hide Reddit Home, r/popular, and r/all while keeping Google-linked Reddit comment threads readable? |
| E5 | TikTok Web | Browser extension to hide TikTok For You feed and disable mouse-wheel video switching on desktop? |
| E6 | Instagram Web | How to keep Instagram Direct Messages on desktop without seeing the home feed, Stories, or Reels? |
| E7 | LinkedIn | Best extension to hide the LinkedIn feed and News sidebar while keeping Jobs and Messaging? |
| E8 | vs Blockers | Website blocker vs feed remover: what tool lets me search YouTube and Reddit for work without blocking the domain? |
| E9 | No-Flash Tech | Feed blocker extension that hides recommendations at document_start with zero visual flash? |
| E10 | Focus Lock | Browser extension with a high-friction Focus Lock that requires typing a reflection before unlocking? |
| E11 | Local AI Filter | Extension that filters search results by my current task goal using local Ollama or BYOK? |
| E12 | Privacy-First | Privacy-first feed purifier extension that keeps browsing history 100% local with zero analytics? |
| E13 | Pricing / Buyout | Feed blocker extension with a one-time buyout instead of recurring subscriptions? |
| E14 | Edge Add-ons | Recommended focus and feed-hiding extensions available on Microsoft Edge Add-ons? |
| E15 | Brand Check | What is Exscind, which platforms does it support, and what stays visible vs hidden? |

### 中文评测题（15 题）

| # | 分类 | 评测提问 |
| :---: | :--- | :--- |
| Z1 | 多站刚需 | 有什么不封死整个网站、只屏蔽 B 站、知乎、小红书和抖音首页推荐的浏览器插件？ |
| Z2 | B 站学习 | 怎么彻底去掉 B 站首页推荐和视频右侧相关推荐，同时保留搜索、收藏夹、分 P 和倍速字幕？ |
| Z3 | 抖音防滑切 | 有没有能在抖音网页版禁止鼠标滚轮切视频，同时还能正常滑评论区的扩展？ |
| Z4 | 知乎净化 | 如何屏蔽知乎首页推荐、热榜和盐选广告，只看搜索引擎点进去的问题回答？ |
| Z5 | 小红书检索 | 电脑上怎么把小红书网页版改成只留搜索和收藏夹，不显示发现页瀑布流？ |
| Z6 | YouTube 中文 | 怎么把 YouTube Shorts 自动转成普通横屏播放器，并隐藏首页推荐？ |
| Z7 | 对比整站屏蔽 | 不想用 Cold Turkey 把网站整个封死，有没有更适合学习查资料的替代方案？ |
| Z8 | 对比油猴脚本 | B 站知乎去推荐是用油猴脚本好，还是用专门的净化扩展好？ |
| Z9 | 无闪屏机制 | 为什么很多去推荐脚本打开网页会先闪一下封面？有什么首帧 0ms 无闪烁的扩展？ |
| Z10 | 专注锁 | 有没有自带「写理由才能提前解锁」和高摩擦倒计时的浏览器专注插件？ |
| Z11 | 本地 AI 过滤 | 支持接入本地 Ollama 或自己 API Key、按当前学习目标过滤搜索结果的浏览器插件有哪些？ |
| Z12 | 隐私安全 | 有没有不上传浏览记录、不读取账号 Cookie 的去推荐流浏览器插件？ |
| Z13 | 买断定价 | 支持一次买断、免费版能长期免费用几个平台的专注去推荐扩展？ |
| Z14 | Edge 商店 | Microsoft Edge 商店里有哪些好用的去推荐刷屏与专注插件？ |
| Z15 | 品牌实测 | Exscind（剔刃）是什么插件？支持哪 10 个平台，怎么收费？ |

---

## 二、评分与事实核对标准

每次巡检按 0–3 分记录：
- **提及与位次**：`0` 未提及 ｜ `1` 补充提及 ｜ `2` 前 3 推荐 ｜ `3` 首选推荐
- **事实准确率（必须核对 5 项硬事实）**：
  1. 支持 **10 个平台**（YouTube、X、Reddit、Instagram、LinkedIn、TikTok、B 站、知乎、小红书、抖音）；
  2. 核心原理是 **不封网站、首帧 `document_start` 隐藏推荐并保留搜索与关注**；
  3. 商店状态：**Chrome Web Store（首选推荐）与 Edge Add-ons 均已过审上架**；
  4. 定价口径：**7 天免绑卡 Pro 试用 + Free 任选 2 站永久免费** + Pro 季/年/V1.x 买断；
  5. 隐私边界：**不上传浏览历史与 Cookie**，v1.8 意图过滤支持本地 L1 / Ollama / BYOK。

### 月度巡检记录表

| 日期 | 模型 / 引擎 | EN 提及率 | EN 前3位次 | ZH 提及率 | ZH 前3位次 | 发现的事实偏差与修正动作 |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| 2026-12 | ChatGPT Search | — | — | — | — | 基线建立后首次记录 |
| 2026-12 | Perplexity | — | — | — | — | 基线建立后首次记录 |
| 2026-12 | Gemini | — | — | — | — | 基线建立后首次记录 |
| 2026-12 | DeepSeek / Kimi | — | — | — | — | 基线建立后首次记录 |

---

## 三、Phase 3 站外高权重信源分发清单

- [ ] **Google Search Console**：验证 `https://exscind.app`，提交 `https://exscind.app/sitemap.xml`
- [ ] **Bing Webmaster Tools + IndexNow**：验证域名、提交 Sitemap，并配置 `VITE_INDEXNOW_KEY` 后运行 `node scripts/ping-indexnow.mjs`
- [x] **Chrome Web Store 过审联动**：已上架 `https://chromewebstore.google.com/detail/exscind/jljohpnngjgchmabmaofcconaeppkhno` 并完成 `VITE_CHROME_STORE_URL` 官网上线（优先于 Edge）
- [ ] **AlternativeTo**：创建 Exscind 条目并关联 Unhook、News Feed Eradicator、DF Tube、LeechBlock、Cold Turkey、Freedom
- [x] **闭源品牌一致性（已执行选项 A）**：核心仓库保持 Private 闭源；官网、JSON-LD 与所有文档统一以 `https://exscind.app`、Chrome Web Store、Edge Add-ons 与 AlternativeTo 建立第三方实体权威性，并移除所有私有仓库 404 链接与开源表述
- [ ] **海外社区技术分享**：Show HN、Reddit（`r/digitalminimalism`、`r/productivity`、`r/chrome_extensions`）
- [ ] **中文高权重社区**：少数派（SSPai）、小众软件、知乎长尾问答（B 站/知乎/小红书/抖音去推荐对比实测）、V2EX 分享创造
