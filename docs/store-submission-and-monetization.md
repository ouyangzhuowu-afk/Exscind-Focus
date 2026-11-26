# Exscind 剔刃 — Edge / Chrome 商店上架与商业化变现清单

## 1. 商店打包产物
运行以下命令生成可直接上传至 **Microsoft Edge Add-ons** 与 **Chrome Web Store** 的纯净压缩包（根目录直出 `manifest.json`）：

```bash
pnpm build && pnpm package:store
```

输出文件：
- `release/exscind-store-v1.0.0.zip`（用于上传 Edge / Chrome 商店后台）
- `apps/web/public/downloads/exscind-v1.0.0-beta.zip`（同步刷新官网一键安装包与 `.sha256.txt`）

---

## 2. 商店提审文案（可直接复制粘贴）

### 名称与一句话简介
- **中文名称**：`Exscind 剔刃 — 信息流净化与注意力防御`
- **英文名称**：`Exscind — Surgical Feed Purifier & Focus Lock`
- **中文简介（≤132 字）**：`不封死网站，只做外科手术式去算法化。首帧 0ms 零闪烁屏蔽 B站/YouTube/知乎/X/小红书推荐流与热榜，保留搜索与订阅，配合高摩擦专注锁。`
- **英文简介（≤132 chars）**：`Remove algorithmic feeds, trending rails & autoplay across 5 platforms with 0ms flicker. Keep search & subscriptions + high-friction focus lock.`
- **分类**：Productivity（效率工具）
- **单一用途说明（Single Purpose）**：`Purify algorithmic recommendation feeds on supported websites and enforce user-configured focus lock schedules locally in the browser.`

### 权限声明（Chrome Web Store / Edge 审核必填）
- `storage`：在本地保存用户的平台净化开关、排期设置、专注锁状态与注意力账本（100% 本地存储，默认不上传）。
- `alarms`：驱动专注锁倒计时与多时段排期自动启停。
- `scripting`：仅在用户主动开启并授权“全网净化”或手动激活单页规则时注入局部隐藏样式。
- `tabs`：识别当前标签页所属平台及路由类型，并在专注锁期间拦截干扰页面跳转至守护页。
- `host_permissions`（B站 / YouTube / 知乎 / X / 小红书）：在 `document_start` 阶段注入声明式 CSS，实现首帧 0ms 零闪烁净化。
- `optional_host_permissions`（`http://*/*`, `https://*/*`）：默认不申请；仅当用户主动点击启用全网自定义净化时请求授权。

---

## 3. 盈利模式与收款上线步骤
当前官网与扩展已内置 **Hybrid 三档混合锚定定价（免费 + Pro 年付 ¥29/$15 + Pro 早鸟买断 ¥59/$19）** 与 **每年流失时间 ROI 计算器**：

1. **国内收款（微信 / 支付宝）**：在爱发电或发卡平台创建两个商品（`Pro 年付 ¥29` 与 `Pro 早鸟买断 ¥59`），开启自动发卡（授权码由 `apps/api` 签发）。
2. **海外收款（Lemon Squeezy）**：创建 `Pro Annual ($15/yr)` 与 `Pro Early-Bird Lifetime ($19)` 两个 Checkout 链接，并在 `apps/api` 配置 Webhook 密钥。
3. **环境变量启用直连结账**：在部署环境变量或 `.env.production` 中填入：
   - `VITE_CHECKOUT_CN_ANNUAL_URL`
   - `VITE_CHECKOUT_CN_LIFETIME_URL`
   - `VITE_CHECKOUT_GLOBAL_ANNUAL_URL`
   - `VITE_CHECKOUT_GLOBAL_LIFETIME_URL`
4. **开放扩展端激活面板**：当后端 Workers（`apps/api`）与发卡链路就绪后，将 `VITE_RELEASE_MODE` 从 `public_beta` 切换为 `ga` 并重新构建，即可在扩展设置页开放授权码激活与 3 台设备自助解绑。

---

## 4. 无营业执照 / 个人开发者收款方案（微信 / 支付宝 / 海外）

没有个体户或公司经营主体时，切勿使用高风险“个人收款码挂机免签”通道（极易被风控冻结）。推荐以下合规路径：

### 国内收款（微信支付 + 支付宝）
1. **面包多（mianbaoduo.com）—— 个人即买即发卡密首选**
   - **资质**：个人身份证实名即可开店，无需营业执照。
   - **能力**：原生支持微信支付与支付宝，自带数字商品/卡密（授权码）自动发货，买完即吐激活码给用户。
   - **接入**：把面包多商品页链接直接填入 `VITE_CHECKOUT_CN_ANNUAL_URL` 与 `VITE_CHECKOUT_CN_LIFETIME_URL`。
2. **爱发电（afdian.net）—— 适合持续订阅与 Webhook 发码**
   - **资质**：个人创作者即可注册，原生支持微信支付与支付宝。
   - **能力**：支持用户赞赏/按年赞助，提供订单 Webhook，可对接 `apps/api` 自动生成并发放激活码。
3. **微信小程序「虚拟支付」（微信官方合规红利）**
   - **资质**：微信官方已向**个人主体小程序**开放工具/会员类虚拟支付能力（安卓端约 1% 技术服务费，个人月收款额度 10 万元内；iOS 需遵守苹果 IAP）。适合后续配套极简「剔刃卡密助手」小程序收款。
4. **个人聚合助手（如：小金商户助手 / 简付等）**
   - 支持个人身份接入微信/支付宝 API 与表单收集，但需确认其风控规则允许软件授权码类虚拟商品。

### 海外收款（全球信用卡 / PayPal / Apple Pay）
- **Lemon Squeezy / Paddle / Creem（Merchant of Record 代销商模式）**：个人身份证即可注册开户，无需境外公司或美国营业执照，由平台代为处理全球 VAT 税务、发票与拒付，按比例结算回国内银行卡或收款账户。
