# Exscind（剔刃）

**Exscind**（中文名：**剔刃**）是一款面向 B 站、YouTube、知乎、X、小红书、抖音、Reddit、Instagram、LinkedIn 与 TikTok 的 **浏览器净化扩展**。其目标是**精准剔除推荐流、广告卡片、热搜干扰与无关弹窗，同时保留搜索、关注、播放、阅读等核心操作能力**，让信息获取回归主动。

> 新手上手？请直接阅读 **[新人使用指南（docs/user-guide.md）](docs/user-guide.md)**。


## 功能特性

### 十站净化，保留核心操作

Exscind V1（`v1.7.0`）支持 **B 站、YouTube、知乎、X（Twitter）、小红书、抖音、Reddit、Instagram Web、LinkedIn、TikTok Web** 十站的首页、侧栏和连播净化（Free 版含 7 天全功能试用，到期后任选 2 站首页永久免费；Pro 解锁全部 10 站深清）。每条规则验收时同时检查净化结果，以及保留入口是否可实际操作，共 **32** 条页面验收项。

| 站点与页面 | 净化范围 | 保留能力 |
| --- | --- | --- |
| B 站首页 `/` | 推荐瀑布流、顶部轮播、分区推荐、封面悬停预览、搜索框热搜占位词和下拉热搜 | 搜索、已关注动态、收藏夹、稍后再看、历史、个人中心、创作中心及投稿 |
| B 站视频 `/video/*` | 接下来播放、侧栏相关推荐、直播和广告卡片、播完推荐弹窗、自动连播 | 倍速、字幕、清晰度、分 P 和合集选集、标题简介、UP 主主页、收藏、笔记、评论 |
| B 站动态 `t.bilibili.com` | 右栏热门话题与热搜、无关推荐、冗余红点 | 已关注时间线、UP 主筛选、顶部导航和搜索 |
| B 站搜索 `/search` | 下拉热搜、大家都在搜、侧边及底部无关推荐 | 搜索、排序、时长和分区筛选、结果与分页 |
| YouTube 首页 `/` | 推荐网格、Shorts 架、推荐分类标签、悬停自动预览 | 搜索、订阅、观看历史、稍后观看、自定义播放列表、YouTube Studio |
| YouTube 观看 `/watch` | 侧栏相关推荐、片尾推荐卡片、自动连播 | 播放器、进度条、字幕、章节、倍速、当前合集或播放列表、标题简介与时间戳、频道、保存到列表 |
| YouTube Shorts `/shorts/{id}` | 隐藏导航中的 Shorts 入口。直接打开或站内进入时转到 `/watch?v={id}`，复用观看页规则 | 同一视频、普通播放器控制、搜索及订阅或历史入口 |
| YouTube 搜索 `/results` | 混排的 Shorts 推荐架、为你推荐、其他人也在看 | 搜索、过滤器、匹配的视频及频道结果 |
| 知乎首页和热榜 `/`、`/hot` | 推荐流、热榜及入口、右栏盐选推广和广告、推荐关注、搜索热词 | 搜索、关注时间线、收藏、个人主页、写回答和文章 |
| 知乎问答和专栏 `/question/*`、`zhuanlan` | 相关问题、推荐阅读、更多推荐、触底加载的无关内容、悬浮导流弹窗 | 问题描述、回答或专栏正文、目录、排序、收藏、赞同、评论、作者主页 |
| 知乎搜索 `/search` | 侧栏热搜、下拉推荐热词、穿插广告、盐选推销 | 搜索、综合／回答／专栏切换、时间与排序筛选、匹配结果 |
| X 首页 `/home` | 从首帧隐藏「为你推荐」主流及右栏趋势、热搜、推荐关注 | 搜索、书签、Lists、发帖和「正在关注」入口。由用户手动进入「正在关注」或 Lists |
| X 推文详情 `/*/status/*` | 更多推文、右栏趋势和推荐关注 | 原推文、完整串推、直接回复、书签、回复操作、作者主页 |
| X 探索和搜索 `/explore`、`/search` | 探索趋势及算法流、搜索聚焦时的热搜下拉 | 搜索、Top／Latest／People／Media 切换、匹配结果 |
| 小红书发现 `/explore` | 推荐瀑布流、分类推荐、搜索热点占位词及下拉热搜 | 搜索、个人主页、收藏及赞过、消息通知、发布与创作服务平台 |
| 小红书笔记 `/explore/*` | 详情下方相关推荐、视频笔记播完自动切下一条 | 主图文或视频、正文、标签、评论、收藏、点赞、作者主页 |
| 小红书搜索 `/search_result` | 猜你想搜及热点、商业推广、无关话题卡片 | 搜索、图文和视频筛选、最新和最热排序、匹配笔记 |
| 小红书 RED `/red_video` 与直播广场 `/livelist` | RED 推荐视频流、直播广场。单场直播间不在此列 | 顶部搜索、个人主页、收藏及赞过、消息通知、发布与创作服务平台 |
| 抖音首页 `/`、`/jingxuan`、`/discover`、`/hot` | 推荐视频流、热榜、切集导流并静默媒体（带 `?modal_id=` 时除外） | 顶部搜索、我的关注、我的主页、朋友动态 |
| 抖音视频 `/video/*`、`/note/*` | 相关推荐、自动连播、广告卡，并锁定滚轮与方向键切集（保留评论区独立滚动） | 播放器与控制条、视频信息、评论区 |
| 抖音搜索 `/search/*` | 搜索热榜、猜你想搜、商业广告及侧边推荐 | 顶部搜索框、筛选条件与匹配结果 |
| 抖音频道与直播 `live.douyin.com`、`/channel/*`、`/vs` | 频道/放映厅/直播广场瀑布流并挂载静默入口；直播间开启防滚轮滑切其他直播间 | 搜索、关注/朋友/个人主页、直播播放与聊天区 |
| Reddit 首页/社区/帖子 `/`, `/r/popular`, `/r/all`, `/comments/*` | 首页算法流、Popular/All 榜、右侧推荐社区与 Promoted 推广贴 | 搜索、已加入社区、`r/<subname>` 列表、帖子正文与评论区 |
| Instagram Web `/`, `/reels`, `/explore`, `/direct/*` | 首页信息流与 Stories、Explore 网格、Reels 刷屏流与 Suggested 推荐；Reels 单页防滑切 | 顶部搜索、Direct 私信、消息通知与个人主页 |
| LinkedIn `/`, `/feed`, `/jobs`, `/search` | 主信息流、LinkedIn News 侧栏、Games 入口与付费推广弹窗 | 搜索、Messaging 消息、Jobs 职位列表、`/feed/update/*` 单贴与个人页 |
| TikTok Web `/`, `/foryou`, `/explore`, `/@*/video/*`, `/following` | For You/Explore 推荐与首页静音；视频页/关注/好友/直播间防滚轮滑切（保留评论与创作者中心） | 顶部搜索、关注/好友流、单视频播放、评论区与个人主页网格 |

站点规则包在 `packages/rules/sites`：`bilibili.json`、`youtube.json`、`zhihu.json`、`x.json`、`xiaohongshu.json`、`douyin.json`、`reddit.json`、`instagram.json`、`linkedin.json`、`tiktok.json`。

### 声明式规则体系

净化规则以声明式规则包放在 `packages/rules`。每个站点文件只写 CSS 选择器、路由模式和元信息，规则包里没有可执行代码。构建扩展时生成静态样式 `purify.css`，内容脚本在 `document_start` 把它注入页面，对可明确匹配的隐藏目标尽早生效，减少页面闪烁。路由分类仍由 `apps/extension` 在 `document_start` 运行的 `bootstrap.js` 完成。

## 技术栈与架构

### Monorepo 结构

仓库用 **pnpm workspace** 管理。`pnpm-workspace.yaml` 收录 `包/*`、`应用/*`、`tests/*`。

```文本
.
├── 应用
│   ├── api                 @aegis/api，Cloudflare Workers
│   ├── extension           @aegis/extension，Manifest V3 扩展
│   └── web                 @aegis/web，官网
├── 包
│   ├── core                @aegis/core
│   ├── rules               @aegis/rules
│   │   ├── sites           六站 JSON 规则
│   │   └── src             样式生成与路由分类
│   └── tokens              @aegis/tokens
├── tests
│   └── e2e                 @aegis/e2e，Playwright
├── 文档
│   └── implementation-spec.md
├── eslint.config.js
├── package.json
├── playwright.config.ts
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── tsconfig.base.json
└── vitest.config.ts
```

### 关键技术选型

- **浏览器扩展**：Manifest V3，源码在 `apps/extension`。清单不入库，由 `apps/extension/build/emit.ts` 在构建时写出，`manifest_version` 为 3。
- **后端 API**：`apps/api` 使用 Hono，部署目标是 Cloudflare Workers（`wrangler.toml`）。
- **界面**：扩展页面与官网使用 React、Vite、Tailwind CSS。共享契约与规则校验使用 TypeScript 与 Zod。
- **测试**：Vitest 单元测试；Playwright 端到端测试，目录为 `tests/e2e`。`tests/e2e/compliance.spec.ts` 检查 MV3 合规。
- **包管理**：pnpm 10.33.4（根目录 `package.json` 的 `packageManager`）。
- **代码规范**：ESLint，根脚本 `lint` 执行 `eslint .`。

## 快速开始

在仓库根目录执行：

```bash
pnpm install
pnpm build
pnpm typecheck
pnpm test
pnpm test:e2e
```

这些命令对应根目录 `package.json` 里的脚本：

| 命令 | 实际脚本 |
| --- | --- |
| `pnpm build` | `pnpm -r --if-present build` |
| `pnpm typecheck` | `pnpm -r typecheck` |
| `pnpm test` | `vitest run` |
| `pnpm test:e2e` | `pnpm --filter @aegis/extension build && pnpm --filter @aegis/web build && playwright install chromium && playwright test` |
| `pnpm lint` | `eslint .` |

根目录 `vitest.config.ts` 只收录 `packages/tokens/src/**/*.test.ts`，所以 `pnpm test` 只跑设计令牌的单元测试。其余单元测试写在各包自己的 `test` 脚本里，脚本内容都是 `vitest run`：

- `@aegis/api`
- `@aegis/extension`
- `@aegis/web`
- `@aegis/core`
- `@aegis/rules`
- `@aegis/tokens`

一次跑完这些包：

```bash
pnpm -r --if-present test
```

`@aegis/e2e` 只有 `构建` 和 `typecheck`，没有 `test`。端到端测试用根目录的 `pnpm test:e2e`。`playwright.config.ts` 的 `testDir` 是 `./tests/e2e`。

官网本地开发没有根目录 `dev` 脚本。使用 `@aegis/web` 的 `dev`（`vite`）：

```bash
pnpm --filter @aegis/web dev
```

重新生成规则样式使用 `@aegis/rules` 的 `emit-css`：

```bash
pnpm --filter @aegis/rules emit-css
```

该脚本是 `UPDATE_AEGIS_CSS=1 vitest run src/generateCss.test.ts`。

## 开发说明

`docs/implementation-spec.md` 是实现规格的唯一真源。六站页面验收、专注锁、分层意图防火墙、本地注意力账本和买断授权都以这份规格为准。页面验收夹具在 `tests/e2e/support/fixtures.ts` 的 `ACCEPTANCE_PAGES`。

## 项目状态

V1.6。对外名称 **Exscind / 剔刃**。内部 workspace scope 为 `@aegis/*`。

`@aegis/extension` 的包版本，以及构建写出的扩展清单版本，都是 `1.6.1`。根目录包名是私有包 `aegis`，`版本` 为 `0.0.0`。`@aegis/api`、`@aegis/web`、`@aegis/core`、`@aegis/rules`、`@aegis/tokens`、`@aegis/e2e` 的 `版本` 也是 `0.0.0`。
