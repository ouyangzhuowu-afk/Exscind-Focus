# Exscind 上架材料包与审核清单（v1.8.2）

> 精简原则：面向用户的商店文案只讲「解决什么问题、怎么用、安不安全」，不写技术实现术语；面向审核员只给可直接粘贴的一句话用途与权限依据。
>
> **线上商店状态**：Chrome Web Store 已过审上架（官网首选推荐）：[Exscind - Chrome Web Store](https://chromewebstore.google.com/detail/exscind/jljohpnngjgchmabmaofcconaeppkhno)；Microsoft Edge Add-ons 已过审上架：[Exscind 剔刃 - Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/exscind-%E5%89%94%E5%88%83/hkdnibigpfifkodjpimdhiinnkgjjoim)。

## 打包命令与提审压缩包

```bash
VITE_API_BASE_URL=https://api.exscind.app pnpm --filter @aegis/extension build && pnpm package:store
```

- 商店提审上传包：`release/exscind-store-v1.8.2.zip`（纯 POSIX `/` 路径，根目录直接包含 `manifest.json` 与 `_locales/` 双语配置，内置完整性校验）
- 校验摘要：`release/exscind-store-v1.8.2.sha256.txt`
- 本地解压版：`release/exscind-unpacked/`（与压缩包同源构建，可直接开发者模式加载）
- 宣传截图目录：`store-kit/screenshots/`（含中文 4 张 `zh-01..04.png`、英文 4 张 `en-01..04.png`，均为 1280×800；另附 440×280 宣传磁贴 `promo-tile-440x280.png`）
- 官网首页：`https://exscind.app/`（英文版 `https://exscind.app/en/`；备用 Pages 地址 `https://exscind.pages.dev/`）
- 隐私说明页：`https://exscind.app/privacy/`（英文审核表填 `https://exscind.app/en/privacy/`）
- 服务条款与退款说明：`https://exscind.app/terms/`（英文版 `https://exscind.app/en/terms/`）
- 客服支持邮箱：`support@exscind.app`
- 技术支持与反馈：`https://exscind.app/` 与 `support@exscind.app`

---

## 一、商店展示文案（用户可见，可直接复制）

### 中文商店页（简体中文）

- **扩展名称**：`Exscind 剔刃 — 藏起推荐刷屏与专注锁`
- **一句话简介（≤132 字）**：`不封死网站，只清掉刷屏推荐。支持 B 站 / YouTube / 知乎 / X / 小红书 / 抖音 / Reddit / IG / LinkedIn / TikTok，直达搜索与关注。`
- **商店详情描述**：
  > 打开网页原本只想查一个教程或看关注的创作者，结果一抬头就刷掉两小时。
  > **Exscind 剔刃** 不把网站一刀封死，而是帮你把首页刷屏推荐、热榜、短剧/小游戏娱乐入口和自动连播静静收起，只留下干净的搜索框、关注动态和收藏夹。
  >
  > **你能得到什么**
  > - **十大平台开箱即用**：覆盖 B 站、YouTube、知乎、X、小红书、抖音、Reddit、Instagram、LinkedIn 与 TikTok。页面一打开就呈现纯净界面，YouTube Shorts 自动转普通播放器；抖音、TikTok 与 IG Reels 可防滚轮与按键手滑连播，评论区照常滚动。
  > - **15 分钟临时放行**：真要逛一下原首页或放松 15 分钟？一键临时暂停，到点自动恢复保护，不影响正常查资料。
  > - **有分量的专注锁与任务防走神**：工作或深夜时段自动锁住娱乐内容，提前解锁需亲手写下 50/150 字理由并等待 60 秒倒计时；还可输入本次任务目标，偏离时提醒或联动拦截。
  > - **完全留在本地**：不读账号 Cookie，不记录浏览历史，你的专注时长与统计只保存在当前浏览器里。

### 英文商店页（English）

- **Extension Name**: `Exscind — Clean Feed Purifier & Focus Lock`
- **Short Summary (≤132 chars)**: `Hide algorithmic feeds across 10 major sites without blocking the whole site. Keep search & subscriptions + a mindful focus lock.`
- **Store Description**:
  > Opened a site to look up one tutorial and lost two hours to the home feed?
  > **Exscind** keeps the parts you actually need — Search, Subscriptions, Following, and Saved Notes — while quietly hiding algorithmic feeds, trending sidebars, short-video binge loops, and autoplay distractions.
  >
  > **What you get**
  > - **10 Platforms Clean Out of the Box**: Works across YouTube, X, Reddit, Instagram Web, LinkedIn, TikTok Web, Bilibili, Zhihu, Xiaohongshu, and Douyin. YouTube Shorts redirect to normal watch pages; TikTok, Instagram Reels, and Douyin lock wheel & arrow skipping while comments stay scrollable.
  > - **15-Minute Quick Pause**: Need a quick look at the normal feed? Pause any page for 15 minutes in one click; protection resumes automatically afterward.
  > - **Mindful Focus Lock & Intent Guard**: Lock distraction feeds during work blocks or late nights (early unlocks ask for 50–150 hand-typed characters plus a 60s active-tab cooldown), and optionally keep browsing aligned with your stated task goal.
  > - **Private on Your Device**: Zero browsing history tracking, zero cookie access. Your settings and focus stats stay locally inside your browser.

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
    - Remote network requests only occur when the user explicitly submits the optional feedback form or configures their own BYOK AI endpoint in Settings.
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
