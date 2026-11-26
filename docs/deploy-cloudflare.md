# Exscind Stage A：Cloudflare 部署

公测 API 用 Workers，官网用 Pages。不要把 Account ID、数据库 ID、KV ID、API Token 或 webhook secret 写进 git。`wrangler.toml` 里的 D1 / KV id 是占位符，只在本机替换。

仓库里的 `VITE_API_BASE_URL` 默认是 `https://aegis-api.example.workers.dev`。这不是可访问的生产地址。部署前用真实的 `*.workers.dev` 子域覆盖环境变量，再构建扩展和官网。

## 1. 登录

在仓库根目录：

```bash
npx wrangler login
npx wrangler whoami
```

`whoami` 里的 account subdomain 用来拼 Worker 地址：`https://aegis-api.<subdomain>.workers.dev`。不要把这段输出提交到仓库。

## 2. 创建 D1 并迁移

```bash
npx wrangler d1 create aegis
```

把命令打印的 `database_id` 填进 `apps/api/wrangler.toml` 的 `database_id`。预览库如果单独创建，只填 `preview_database_id`。这两个 id 留在本机，不要提交。

`migrations_dir` 指向 `apps/api/migrations`。远程应用时下面两份都会执行，缺一不可：

- `0001_init.sql`：授权码、设备和自助解绑记录
- `0002_feedback_guard.sql`：解绑次数的触发器，以及匿名暂停反馈的去重表。这里只存哈希，不存原始 IP

```bash
npx wrangler d1 migrations apply aegis --remote
npx wrangler d1 migrations list aegis --remote
```

`list` 里应能看到 `0001_init.sql` 和 `0002_feedback_guard.sql` 都已应用。表里没有浏览历史、完整网址或原始指纹。

## 3. 创建 KV

```bash
npx wrangler kv namespace create RULES_KV
npx wrangler kv namespace create RULES_KV --preview
```

把生产 id 填进 `[[kv_namespaces]]` 的 `id`，预览 id 填进 `preview_id`。不要提交真实 id。

## 4. 部署 Worker

`apps/api/wrangler.toml` 的 `BILLING_ENABLED` 保持 `"false"`。公测不要改成 `true`。Webhook secret 在计费关闭时不会被使用；以后打开计费再用下面的命令，不要写进文件：

```bash
npx wrangler secret put LEMONSQUEEZY_WEBHOOK_SECRET
```

本地 `wrangler dev` 可以复制 `apps/api/.dev.vars.example` 为 `.dev.vars`。`.dev.vars` 已被忽略。

部署：

```bash
npx wrangler deploy --config apps/api/wrangler.toml
```

部署完成后用真实地址做冒烟，不要用占位的 `example` 子域：

```bash
API_BASE_URL=https://aegis-api.<subdomain>.workers.dev node scripts/smoke-prod-api.mjs
```

期望：`GET /v1/rules/manifest.json` 为 200，且覆盖五站 17 条验收页；`POST /v1/feedback/temp-pause` 拒绝多余字段，也拒绝不在清单里的 `ruleId`（400）；`POST /v1/license/activate` 为 503，正文 `code` 是 `BILLING_NOT_ACTIVE`。这些响应都带 `Access-Control-Allow-Origin: *`。

## 5. 部署 Pages

构建前覆盖 API 地址，让官网和扩展指向同一个 Worker。其余公测开关已经在 `.env.production`：

```bash
export VITE_RELEASE_MODE=public_beta
export VITE_API_BASE_URL=https://aegis-api.<subdomain>.workers.dev
export VITE_WEB_BASE_URL=https://exscind.pages.dev
export VITE_INSTALL_URL=https://exscind.pages.dev/#install
pnpm --filter @aegis/web build
pnpm --filter @aegis/extension build
npx wrangler pages deploy apps/web/dist --project-name exscind
```

`VITE_WEB_BASE_URL` 和 `VITE_INSTALL_URL` 换成 Pages 实际给出的 `*.pages.dev` 主机名后再构建一次。商店上架地址留到 Stage B，到时只改 `VITE_INSTALL_URL`。

这一步还没有公测安装包。要让官网「安装」按钮能下载到 zip，按下一节打包，再构建一次官网，然后部署。

构建会带上 `apps/web/dist/_redirects`，把 `/privacy` 回源到 `index.html`，并复制 `privacy/index.html`。直接打开 `https://<project>.pages.dev/privacy` 应看到隐私段。API 不进扩展的 `host_permissions`，跨域靠 Worker 上的 `Access-Control-Allow-Origin: *`。

## 6. 打公测安装包

在仓库根目录执行。脚本会用当前环境变量构建扩展和官网，跑 `scripts/verify-prod-build.mjs`，再写出：

- `release/exscind-v1.0.0-beta.zip`：解压后第一层就是 `manifest.json`，没有外层文件夹
- `release/exscind-v1.0.0-beta.sha256.txt`：同一份包的 SHA-256

`release/` 和 `apps/web/public/downloads/*.zip` 已被 git 忽略。不要把 zip 或校验码提交进仓库。

真实地址已经导出时：

```bash
pnpm pack:beta -- --copy-web
export VITE_BETA_SHA256="$(awk '{print $1}' release/exscind-v1.0.0-beta.sha256.txt)"
pnpm --filter @aegis/web build
npx wrangler pages deploy apps/web/dist --project-name exscind
```

打包脚本先构建官网，再把 zip 复制到 `apps/web/public/downloads/`。所以同一次打包产出的 `apps/web/dist` 里还没有这份 zip。上面的第二次 `pnpm --filter @aegis/web build` 才把它放进要部署的目录，并写上校验码。第二次构建前，第 5 节的环境变量要还留在当前窗口里。没设置 `VITE_BETA_SHA256` 时，安装抽屉不显示校验行。

本地还没有真实 Worker 地址时，只能演练，不能把这个包发给别人：

```bash
pnpm pack:beta -- --allow-placeholder
unzip -l release/exscind-v1.0.0-beta.zip
```

列表第一层应有 `manifest.json`。不带 `--allow-placeholder` 时，API 地址仍是 `example.workers.dev`、`localhost` 或 `127.0.0.1` 会直接停住。

本机需要有 `zip` 命令。Windows 见下一节。

## 7. PowerShell

`npx wrangler ...` 在 PowerShell 里写法相同。会变的是环境变量，以及查看 zip 的命令。打包仍然调用系统里的 `zip`，PowerShell 自带的 `tar` 只能查看、不能代替它。先确认 `zip -v` 能运行，再在仓库根目录执行：

```powershell
$env:VITE_RELEASE_MODE = "public_beta"
$env:VITE_API_BASE_URL = "https://aegis-api.<subdomain>.workers.dev"
$env:VITE_WEB_BASE_URL = "https://exscind.pages.dev"
$env:VITE_INSTALL_URL = "https://exscind.pages.dev/#install"
pnpm pack:beta -- --copy-web
$env:VITE_BETA_SHA256 = (Get-Content -Raw release\exscind-v1.0.0-beta.sha256.txt).Split(" ", [System.StringSplitOptions]::RemoveEmptyEntries)[0]
pnpm --filter @aegis/web build
npx wrangler pages deploy apps/web/dist --project-name exscind
$env:API_BASE_URL = $env:VITE_API_BASE_URL
node scripts/smoke-prod-api.mjs
```

本地演练：

```powershell
pnpm pack:beta -- --allow-placeholder
tar -tf release\exscind-v1.0.0-beta.zip
```

`tar -tf` 的输出里应直接出现 `manifest.json`，而不是 `dist/manifest.json` 或再套一层文件夹。

## 8. 真机五站核验

用上一节的 zip 在 Chrome 和 Edge 里各装一次：解压后打开扩展程序页，打开右上角开发者模式，选择「加载已解压的扩展程序」，选中解压出来的文件夹。两个浏览器都先登录 B 站、YouTube、知乎、X、小红书。没登录时，关注、收藏、评论本来就进不去，不要记成净化失败。

每一条都看两件事：不该出现的推荐是不是从第一眼就没有；该留下的操作还能不能点。刷新一次再看，不要出现推荐先闪出来再消失。X 首页要多看首次打开、刷新、从站内返回这三种。YouTube Shorts 要分别从地址栏直接打开，和从站内点进去，两种都应落到同一个视频的普通观看页。

| # | 打开 | 这些不该再出现 | 这些还必须能用 | 结果 |
| --- | --- | --- | --- | --- |
| 1 | B 站首页 `https://www.bilibili.com/` | 推荐瀑布流、顶部轮播、分区推荐、封面悬停预览、搜索框里的热搜词和下拉热搜 | 搜索、已关注动态、收藏夹、稍后再看、历史、个人中心、创作中心和投稿 | |
| 2 | B 站任意视频 `/video/...` | 接下来播放、侧栏相关推荐、直播和广告卡片、播完推荐弹窗、自动连播 | 倍速、字幕、清晰度、分 P 和合集选集、标题简介、UP 主主页、收藏、笔记、评论 | |
| 3 | B 站动态 `https://t.bilibili.com/` | 右栏热门话题和热搜、无关推荐、多余红点 | 已关注时间线、按 UP 主筛选、顶部导航和搜索 | |
| 4 | B 站搜索 `/search` | 下拉热搜、大家都在搜、侧边和底部的无关推荐 | 搜索、排序、按时长和分区筛选、结果和翻页 | |
| 5 | YouTube 首页 `https://www.youtube.com/` | 推荐网格、Shorts 架、推荐分类标签、鼠标悬停就自动预览 | 搜索、订阅、观看历史、稍后观看、自己的播放列表、YouTube Studio | |
| 6 | YouTube 任意观看页 `/watch?v=...` | 侧栏相关推荐、片尾推荐卡片、自动连播 | 播放器、进度条、字幕、章节、倍速、当前合集或播放列表、标题简介和时间戳、频道、保存到列表 | |
| 7 | YouTube Shorts `/shorts/视频ID` | 导航里的 Shorts 入口。直接打开或从站内点进去，地址都变成 `/watch?v=同一个视频ID` | 还是这条视频，普通播放器能用，搜索、订阅和历史还能进 | |
| 8 | YouTube 搜索 `/results?search_query=...` | 混在结果里的 Shorts 架、「为你推荐」、「其他人也在看」 | 搜索、筛选、对得上的视频和频道结果 | |
| 9 | 知乎首页 `https://www.zhihu.com/` 和热榜 `/hot` | 推荐流、热榜和它的入口、右侧盐选推广和广告、推荐关注、搜索热词 | 搜索、关注时间线、收藏、个人主页、写回答和写文章 | |
| 10 | 知乎任意问题 `/question/...` 和任意专栏 | 相关问题、推荐阅读、更多推荐、滑到底又加载出来的无关内容、悬浮导流弹窗 | 问题描述、回答或专栏正文、目录、排序、收藏、赞同、评论、作者主页 | |
| 11 | 知乎搜索 `/search` | 侧栏热搜、下拉推荐热词、穿插广告、盐选推销 | 搜索、综合／回答／专栏切换、时间和排序筛选、对得上的结果 | |
| 12 | X 首页 `https://x.com/home` | 从第一眼起就没有「为你推荐」主流，也没有右侧趋势、热搜、推荐关注。首次打开、刷新、从站内返回都要再看一次 | 搜索、书签、Lists、发帖，以及「正在关注」。关注流要自己点进去 | |
| 13 | X 任意一条帖子 `/*/status/...` | 更多帖子、右侧趋势和推荐关注 | 原帖、完整串帖、直接回复、书签、回复、作者主页 | |
| 14 | X 探索 `https://x.com/explore` 和搜索 `/search` | 探索页上的趋势和算法流；搜索框聚焦时的热搜下拉 | 搜索、Top／Latest／People／Media 切换、对得上的结果 | |
| 15 | 小红书发现 `https://www.xiaohongshu.com/explore` | 推荐瀑布流、分类推荐、搜索框里的热点词和下拉热搜 | 搜索、个人主页、收藏和赞过、消息通知、发布和创作服务平台 | |
| 16 | 小红书任意一篇笔记 | 正文下方的相关推荐；视频笔记播完不要自动切下一条 | 主图或视频、正文、标签、评论、收藏、点赞、作者主页 | |
| 17 | 小红书搜索结果 `/search_result` | 猜你想搜、热点、商业推广、无关话题卡片 | 搜索、图文和视频筛选、最新和最热、对得上的笔记 | |
| 18 | 小红书 RED `https://www.xiaohongshu.com/red_video` 和直播 `https://www.xiaohongshu.com/livelist` | RED 推荐视频、直播广场。点进某一场直播后，这一场本身还在 | 搜索、个人主页、收藏和赞过、消息通知、发布和创作服务平台 | |

上表都通过后，再看这三项。它们不计入上表：

- 打开专注锁之后，在地址栏进入 `chrome://extensions`（Edge 用 `edge://extensions`）。页面应被换成拦下的说明，不能靠紧急通行证直接放行。普通网站上的锁定仍可以点通行证，但要点下去之后先确认，不会立刻扣掉。
- 在任意一个五站页面暂停这一页的净化。这一页的推荐会回来；到时间后重新藏起。匿名反馈默认不勾。不要为了试熔断，在公测线上连续提交很多条不同反馈。
- 选择器和页面对不上时，把网站、页面地址、实际看到的样子记在这一行的「结果」里，不要当场改规则。

## 9. 构建检查

```bash
pnpm build
node scripts/verify-prod-build.mjs
```

检查项：产物没有 `localhost` / `127.0.0.1`，没有 `eval` / `new Function`，规则 JSON 没有 `@import` / `url()`，`host_permissions` 只有五站。`bootstrap.js` 按 8192 字节原始上限检查，不要求压到 3KB。
