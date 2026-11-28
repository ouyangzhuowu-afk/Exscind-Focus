# 面包多订单自动领码（Mianbaoduo Auto-Redeem）

> Status: DONE
> Owner: T1 / Implementation
> Product: Exscind（剔刃 · 商业化发码闭环）
> Created: 2026-11-28
> Updated: 2026-11-28
> DoneAt: 2026-11-28

---

## 1. 目标与核心原则

1. **解决痛点**：面包多原生「数字内容上传区」对所有买家分发同一文件，无法直接一码一发；本方案通过面包多官方订单查询接口 `https://mbd.pub/api/order-detail` 与 Cloudflare D1 原子绑定，实现「一单唯一一码、幂等重查、不泄库存」。
2. **定价基准**：国内早鸟终身买断默认按官网定价 `¥99`（可通过 Worker 变量 `MIANBAODUO_MIN_AMOUNT_YUAN` 与 `MIANBAODUO_PRODUCT_MATCH` 校验订单金额与目标商品，防止同账号低价作品串单领码）。
3. **零秘钥入库**：面包多 `Developer Key`（`x-token`）仅通过 `wrangler secret put MIANBAODUO_DEVELOPER_KEY` 注入生产 Worker，严禁写入源码或 `.env`。

---

## 2. 后端契约（`apps/api`）

### D1 迁移：`apps/api/migrations/0004_mianbaoduo_orders.sql`
- 新增 `mianbaoduo_orders` 表：
  - `order_id TEXT PRIMARY KEY`
  - `license_key TEXT UNIQUE NOT NULL`
  - `amount_fen INTEGER NOT NULL`
  - `product_name TEXT NOT NULL`
  - `redeemed_at_ms INTEGER NOT NULL`

### 接口：`POST /v1/redeem/mianbaoduo`（与 `/v1/license/*` 一致受 `BILLING_ENABLED === "true"` 门控与 CORS 控制）
- 请求体：`{ "orderId": string }`（去首尾空白后为 32 位字母/数字字符串）。
- 流程：
  1. 携带 `x-token: env.MIANBAODUO_DEVELOPER_KEY` 请求 `GET https://mbd.pub/api/order-detail?order_id=<orderId>`。
  2. 校验 `code === 200`、订单状态成功且未退款/投诉，校验 `orderamount >= minAmountYuan` 及可选 `productMatch`。
  3. 在 D1 `mianbaoduo_orders` 查询是否已绑定：若已绑定，幂等返回同一个 `licenseKey`；否则从 `licenses`（`region='cn'`、`tier='pro'`、`activated_at_ms IS NULL` 且未被占用）原子分配 1 个激活码写入 `mianbaoduo_orders`。
- 响应：
  - `200`：`{ ok: true, licenseKey, region: "cn", idempotent }`
  - `400`：`PAYLOAD_REJECTED`
  - `404`：`ORDER_NOT_FOUND`
  - `409`：`ORDER_NOT_PAID` / `ORDER_MISMATCH`
  - `502`：`UPSTREAM_UNAVAILABLE`
  - `503`：`BILLING_NOT_ACTIVE` / `REDEEM_NOT_CONFIGURED` / `OUT_OF_STOCK`

---

## 3. 官网领码入口（`apps/web`）

- 新增静态路由与 SPA 回退：`/redeem`、`/redeem/`（同步写入 `apps/web/public/_redirects` 与 `apps/web/vite.config.ts`）。
- 新增 `RedeemDrawer` 弹窗组件与 `apps/web/src/lib/redeem.ts`：
  - 支持读取 URL `?order_id=`（或 `?out_trade_no=`）自动预填并校验；支持手动输入 32 位面包多订单号领取。
  - 领码成功后展示 `EXSCIND-CN-...` 激活码、一键复制按钮与 3 步插件激活指引。
  - GA 模式下在页脚「自助解绑旧设备」旁展示「订单领激活码」入口；EN 模式保持零汉字。

---

## 4. 验收标准

- [x] `apps/api` 单测覆盖：计费关闭 503、参数校验 400、上游异常 502、无此订单 404、未支付/退款 409、金额或商品不匹配 409、首次领码 200、同单幂等重查、不同订单不重码、库存耗尽 503。
- [x] `apps/web` 单测覆盖：`/redeem` 领码流程、激活码展示与复制、EN 模式零汉字。
- [x] `pnpm typecheck`、`pnpm lint`、`pnpm -r --if-present test`、`pnpm build` 全部通过。
