# Exscind 上架材料包与审核清单（v1.8.5）

> 精简原则：面向用户的商店文案只讲「解决什么问题、怎么用、安不安全」，不写技术实现术语；面向审核员只给可直接粘贴的一句话用途与权限依据。
> **语言策略（重要）**：Chrome Web Store 全语言/全地区**统一只发纯英语**（`exscind-chrome-store-v1.8.5.zip` + 英文文案 + `en-01..06.png` + 英文品牌封面图）；Microsoft Edge Add-ons 可按区保留简体中文与英文双版本（`exscind-store-v1.8.5.zip`）。
>
> **线上商店状态**：`v1.8.4` 已线上发布，当前待提审更新版本为 **`v1.8.5`**。Chrome Web Store（官网首选推荐）：[Exscind - Chrome Web Store](https://chromewebstore.google.com/detail/exscind/jljohpnngjgchmabmaofcconaeppkhno)；Microsoft Edge Add-ons：[Exscind 剔刃 - Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/exscind-%E5%89%94%E5%88%83/hkdnibigpfifkodjpimdhiinnkgjjoim)。

## 打包命令与提审压缩包

```bash
VITE_API_BASE_URL=https://api.exscind.app pnpm --filter @aegis/extension build && pnpm package:store
```

- **Chrome Web Store 专用上传包（纯英语 `_locales/en`）**：`release/exscind-chrome-store-v1.8.5.zip`（校验摘要：`release/exscind-chrome-store-v1.8.5.sha256.txt`；仅含英文元数据，插件打开后依然支持用户在内页切换中英界面）
- **Edge Add-ons / 双语商店上传包**：`release/exscind-store-v1.8.5.zip`（纯 POSIX `/` 路径，根目录直接包含 `manifest.json` 与 `_locales/en` + `_locales/zh_CN`，内置完整性校验；校验摘要：`release/exscind-store-v1.8.5.sha256.txt`）
- 本地解压版：`release/exscind-unpacked/`（与压缩包同源构建，可直接开发者模式加载）
- 宣传截图与封面图目录：`store-kit/screenshots/`
  - **Chrome Web Store（统一英语）**：6 张英文截图 `en-01-before-after.png` .. `en-06-free-privacy.png`（1280×800）、小宣传磁贴 `promo-tile-440x280.png`（440×280）、大横幅封面 `marquee-promo-1400x560.png`（1400×560）
  - **Edge Add-ons 中文区**：6 张中文截图 `zh-01-before-after.png` .. `zh-06-free-privacy.png`（1280×800）
  - **v1.8.2 旧版素材归档**：`store-kit/screenshots/backup-v1.8.2/` 与 `docs/store-listing-backup-v1.8.2.md`
- 官网首页：`https://exscind.app/`（英文版 `https://exscind.app/en/`；备用 Pages 地址 `https://exscind.pages.dev/`）
- 隐私说明页：`https://exscind.app/privacy/`（英文审核表填 `https://exscind.app/en/privacy/`）
- 服务条款与退款说明：`https://exscind.app/terms/`（英文版 `https://exscind.app/en/terms/`）
- 客服支持邮箱：`support@exscind.app`
- 技术支持与反馈：`https://exscind.app/` 与 `support@exscind.app`

---

## 一、商店展示文案（用户可见，可直接复制）

### 中文商店页（简体中文 · Week 1 转化重构版）

- **扩展名称（29 字，≤45 字符上限，与包内 `_locales/zh_CN` 同步）**：`Exscind 剔刃：B站/YouTube 去推荐与专注锁`
- **备选扩展名称**：`Exscind 剔刃 — 不封网站的防刷专注锁（去B站/知乎推荐流）`
- **一句话简介（≤132 字，实测 56 字，与包内 `_locales/zh_CN` 同步）**：`打开B站查资料却连刷两小时？不封死网站，只藏起首页推荐和热榜，保留搜索与收藏。想提前解锁先写50字理由等1分钟。`
- **商店详情描述**：
  > 打开 B 站本来只想找一节课程或报错教程，结果被首页封面吸引，一抬头两小时没了。
  > 试过把网站整个封死，可写作业、查资料又不得不解封，每次刚点开“临时关闭”，手指又顺手滑进了推荐流。
  > 你不是想彻底戒网，只是不想再一次次无意识地滑下去。
  >
  > Exscind 剔刃不把网站一刀封死，而是帮你藏起让人上头的推荐流，并给“提前放弃专注”加上一道写 50 字理由、等 1 分钟冷静期的温柔刹车。
  >
  > 【适合谁】
  > - 一打开 B 站、YouTube、知乎或小红书首页就停不下来，回过神才发现正事没干的大学生、考研党与上班族
  > - 试过全站拦截插件或手机戒断模式，但因为平时要查资料，最后总是自己把开关关掉的人
  > - 不想完全断网，只想安安静静留住搜索框、关注列表和收藏夹的人
  >
  > 【怎么用（30 秒上手）】
  > 1. 安装后勾选你最容易陷进去的 1–2 个网站（例如 B 站、知乎或 YouTube），刷新网页，首页推荐流与右侧“猜你喜欢”会立刻收起，搜索框、关注动态、收藏夹与视频分 P 全部保留。
  > 2. 开始学习或工作前，点击工具栏里的 Exscind 图标，一键开启 15 / 25 / 45 / 60 分钟专注锁（也可以设置每晚自动锁定时段）。
  > 3. 锁定期内如果突然手痒想关掉保护，插件不会骂你，但需要你亲手敲满 50 字解锁理由（禁止粘贴），并冷静等待 60 秒倒计时——绝大多数冲动在这一分钟里就消退了。
  >
  > 【支持站点与细节保护】
  > 一套规则同时覆盖 10 个常用桌面网站：
  > - 重点打磨：B 站、YouTube、知乎、小红书、抖音网页版
  > - 同步支持：X (Twitter)、Reddit、Instagram 网页版、LinkedIn、TikTok 网页版
  > - 顺手防漏细节：YouTube Shorts 自动转为普通横屏播放页；抖音、TikTok 与 IG Reels 可锁住滚轮防手滑连播，同时保留评论区正常上下翻看；需要临时逛 15 分钟原首页时，可在弹窗一键临时放行。
  >
  > 【定价与免费边界】
  > - 免费版永久可用：无需绑卡、无需注册，永久免费任选 1 个网站开启首页推荐清理与基础专注锁。
  > - 7 天完整体验：新安装自带 7 天全功能试用，可同时开启全部 10 个平台、每日定时锁与分场景细调。
  > - 试用期结束后不会强制扣费或锁死界面，你可以继续免费使用自选的 1 个核心站点；如需全部 10 站与跨设备支持，再按需选择季卡 / 年卡或早鸟买断。
  >
  > 【隐私承诺】
  > - 不收集浏览历史、不读取网页账号 Cookie、不上传你搜索或观看的内容。
  > - 你在专注锁里写下的所有解锁理由和每日专注统计，全部只保存在你自己的电脑本地，支持随时导出备份。
  >
  > 【反馈邀请】
  > 产品还在早期打磨阶段。如果你在某个网站遇到推荐没藏干净、正常按钮被误藏，或有任何让你更专注的小建议，欢迎直接在扩展内点「快速反馈」，或发邮件至 support@exscind.app，我会逐条看并尽快修复。

### 英文商店页（Chrome Web Store 全语言唯一标准 · Edge 国际区同步）

> **Chrome Web Store 发布注意**：后台商店详情页所有语言一律使用本英文版，并搭配 `en-01..06.png`、`promo-tile-440x280.png` 与 `marquee-promo-1400x560.png`，上传 `release/exscind-chrome-store-v1.8.5.zip`（扩展名称与简介已同步写入 `_locales/en/messages.json`，传包即更新商店标题）。

- **Extension Name (45 chars, max 45)**: `Exscind: Hide YouTube Shorts, X, Reddit Feeds`
- **Short Summary (124 chars, max 132)**: `Hide YouTube Shorts, home feeds & trending on 10 sites while keeping Search. Mindful Focus Lock with 60s + 50-char cooldown.`
- **Store Description**:
  > Opened YouTube or Reddit to look up one tutorial and lost two hours to the home feed?
  > Tried hard site blockers, only to disable them the moment you actually needed to search for something?
  >
  > **Exscind** keeps the site working — Search, Subscriptions, Following, Saved Playlists, and comments — while hiding algorithmic feeds, trending sidebars, and Shorts binge loops, plus adding a calm 50-char + 60-second unlock friction when Focus Lock is active.
  >
  > **Who it's for**
  > - Students, researchers, and builders who open YouTube or Reddit for one answer and get dragged into endless feeds.
  > - Anyone who keeps turning off rigid full-site blockers when work requires looking something up.
  >
  > **How it works**
  > 1. Pick your biggest distraction sites (7-day full 10-site trial with no card required; afterward keep any 1 site free forever).
  > 2. Start a 15 / 25 / 45 / 60-minute Focus Lock in one click before studying or working (or set nightly auto-lock hours).
  > 3. Need to disable protection early? Type a 50-character reflection without copy-paste and wait through a 60-second active-tab cooldown.
  >
  > **10 Platforms Clean Out of the Box**
  > Works across YouTube (auto-redirects `/shorts/` to standard `/watch`), X, Reddit, Instagram Web, LinkedIn, TikTok Web, Bilibili, Zhihu, Xiaohongshu, and Douyin. Wheel & arrow-key skipping locks on TikTok, Reels, and Douyin while comments stay scrollable.
  >
  > **Private on Your Device**
  > Zero browsing history tracking, zero cookie access. Your typed reflections and focus ledger stay locally inside your browser. Feedback is always welcome via the extension or `support@exscind.app`.

---

## 二、商店后台审核表单（审核员专用，逐栏复制）

- **Category / 分类**：`Productivity`（效率工具）
- **Single Purpose / 单一用途**：`Quietly hide algorithmic recommendation feeds across ten supported social/video platforms and enforce user-configured local focus locks.`
- **权限说明（Permission Justifications）**：
  - `storage`: `Store user platform toggles, weekly focus schedules, and local focus session statistics inside browser extension storage.`
  - `alarms`: `Schedule start/end transitions for user-configured focus blocks and automatic expiry of temporary 15-minute page pauses.`
  - `scripting`: `Apply user-selected local hide styles dynamically when switching page routes or opt-in all-site rules.`
  - `tabs`: `Detect active tab domain/route to update the popup badge and redirect locked tabs to the local cooldown guard page during an active focus lock.`
  - `Host permissions (bilibili.com, youtube.com, zhihu.com, x.com / twitter.com, xiaohongshu.com, douyin.com, reddit.com, instagram.com, linkedin.com, tiktok.com)`: `Inject hide rules at document_start so recommendation feeds do not flash on initial page load across the ten supported platforms.`
  - `Optional host permissions (http://*/*, https://*/*)`: `Not requested on install; only requested when the user explicitly opts in to global site purification or strict cross-tab intent guard in Settings.`
- **隐私合规声明（Privacy Practices）**：
  - **Remote code（远程代码）**：选择 **`No, I am not using Remote code`**（所有 JS/CSS 均随包静态下发，无 `eval` / `new Function` / 远程脚本执行）。
  - **Data usage checkboxes（数据收集勾选项）**：**全部保持不勾选（Unchecked）** —— Does NOT collect browsing history, cookies, form inputs, personal identity, or payment details.
  - **补充说明（Privacy rationale / 可附在隐私补充栏）**：
    - Remote network requests only occur when the user explicitly submits the optional feedback form, opens the optional post-uninstall 1-question survey (`setUninstallURL` passes only `?v=<extensionVersion>` with zero user or browsing identifiers), or configures their own BYOK AI endpoint in Settings.
    - No remote executable code is loaded or evaluated (`eval` / `new Function` / remote scripts are absent).

---

## 三、定价与收款配置速查

- **定价**：免费版 `¥0 / $0` ｜ Pro 季度 `¥19.9 / $9.9` ｜ Pro 年度 `¥59 / $24` ｜ 早鸟 V1.x 买断 `¥99 / $39`（原价 `¥149 / $59`，3 台设备 · 新装含 7 天免绑卡 Pro 体验）。
- **上线状态**：海外（Global · Creem USD）与中国大陆（ZPAY · 支付宝）均支持 GA 在线售卖。
- **收款渠道**：
  - 国内：**ZPAY（支付宝渠道，网关 `https://zpayz.cn/`）**，官网通过 `POST /v1/checkout/zpay` 创建签名表单跳转付款，`GET/POST /v1/webhooks/zpay` 异步验签自动发码，并支持 `/redeem` 凭订单号主动核验找回（`POST /v1/redeem/zpay`）。
  - 海外：**Creem（Merchant of Record，官网 `https://exscind.app`）**，开启 Creem 原生 License Key 交付，Webhook 地址 `https://api.exscind.app/v1/webhooks/creem`，并支持 `/redeem` 凭 `checkout_id` 兜底查码。
- **Worker 环境变量与 Secrets（`apps/api`）**：
  - Secrets（`wrangler secret put`）：`CREEM_WEBHOOK_SECRET`、`CREEM_API_KEY`、`ZPAY_KEY`
  - Vars：`BILLING_ENABLED="true"`、`ENVIRONMENT="production"`、`ZPAY_GATEWAY_URL="https://zpayz.cn"`、`ZPAY_PID`、`ZPAY_CHANNELS="alipay"`、`CREEM_PRODUCT_QUARTERLY`、`CREEM_PRODUCT_ANNUAL`、`CREEM_PRODUCT_LIFETIME_EARLY`、`CREEM_PRODUCT_LIFETIME_REGULAR`
- **构建切换（切 GA 正式售卖）**：部署阶段配置 `VITE_CHECKOUT_GLOBAL_QUARTERLY_URL` / `VITE_CHECKOUT_GLOBAL_ANNUAL_URL` / `VITE_CHECKOUT_GLOBAL_LIFETIME_URL`（国内 ZPAY 直连 `VITE_API_BASE_URL`），并将官网与扩展的 `VITE_RELEASE_MODE` 切换为 `ga`。
