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

```bash
npx wrangler d1 migrations apply aegis --remote
```

迁移目录是 `apps/api/migrations`。表里没有浏览历史、完整 URL 或原始指纹。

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

期望：`GET /v1/rules/manifest.json` 为 200，`POST /v1/feedback/temp-pause` 拒绝多余字段，`POST /v1/license/activate` 为 503 且正文 `code` 是 `BILLING_NOT_ACTIVE`。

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

构建会带上 `apps/web/dist/_redirects`，把 `/privacy` 回源到 `index.html`，并复制 `privacy/index.html`。直接打开 `https://<project>.pages.dev/privacy` 应看到隐私段。API 不进扩展的 `host_permissions`，跨域靠 Worker 上的 `Access-Control-Allow-Origin: *`。

## 6. 构建检查

```bash
pnpm build
node scripts/verify-prod-build.mjs
```

检查项：产物没有 `localhost` / `127.0.0.1`，没有 `eval` / `new Function`，规则 JSON 没有 `@import` / `url()`，`host_permissions` 只有五站。`bootstrap.js` 按 8192 字节原始上限检查，不要求压到 3KB。
