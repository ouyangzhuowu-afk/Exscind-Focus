# Stage A：V1.0 公开测试版上线与真机五站验收

> Status: APPROVED
> Owner: T1 (Antigravity / Gemini 4 Neon)
> Product: Exscind（剔刃）
> Created: 2026-11-25
> Updated: 2026-11-25
> ApprovedBy: 项目负责人（按推荐项 C / A / A 确认，2026-11-25）
> DoneAt: （上线与真机验收完成后填写）

<!--
Status 流转：
- DRAFT     ：尚有拍板项或未对齐，禁止 Cursor 动工与线上部署
- APPROVED  ：用户已确认，Cursor（T2/T3）可按第 5 节动工，批准后执行 Cloudflare 部署
- DONE      ：公测线上冒烟 + 真机五站验收通过后更新
-->

## 0. 需你拍板
> 以下 3 项已全部按 C / A / A 拍板锁定，蓝图已进入 `Status: APPROVED`，Cursor 可按第 5 节逐模块施工；`#3` 完成后进入 `#4` Cloudflare 部署。

1. **议题：官网「安装」按钮在商店上架（Stage B）前如何承接公测用户下载？（现状缺陷：当前 `VITE_INSTALL_URL` 指向 `#install`，按钮就在 `#install` 内部，用户点击后原地无反应）**
   - 选项 A：官网提供公测安装抽屉（3 步图文指引），安装包托管在 GitHub Releases（`exscind-v1.0.0-beta.zip`）。好处是免费带版本记录；风险是国内用户访问 GitHub Releases 下载经常超时失败。
   - 选项 B：安装包放在 Cloudflare Pages 静态路径 `/downloads/exscind-v1.0.0-beta.zip` 随官网发布。好处是国内直连更稳；代价是缺少开源校验归档页。
   - 选项 C：双通道分发——官网安装抽屉主按钮直连 Cloudflare Pages 静态包（`/downloads/exscind-v1.0.0-beta.zip`），下方附 GitHub Releases 备用下载链接与 SHA-256 校验值；二进制 ZIP 不提交进 git，仅构建部署时生成。
   - **已拍板：选项 C**（双通道分发：主下载直连 Cloudflare Pages 静态包 `/downloads/exscind-v1.0.0-beta.zip`，抽屉底部附 GitHub Releases 备用下载链接与 SHA-256 校验值；二进制 ZIP 不提交进 git）。

2. **议题：Stage A 公测阶段线上域名策略**
   - 选项 A：使用 Cloudflare 免费默认子域（`https://aegis-api.<subdomain>.workers.dev` 与 `https://exscind.pages.dev`）。零费用、零备案/DNS 等待，当天上线；符合当前 `verify-prod-build.mjs` 校验口径。
   - 选项 B：立即绑定自定义正式域名（如 `exscind.app` / `api.exscind.app`）。品牌感更强，但需额外配置域名与 DNS，并需同步放宽 `verify-prod-build.mjs` 的 `.workers.dev` / `.pages.dev` 校验。
   - **已拍板：选项 A**（使用 Cloudflare 免费默认子域 `aegis-api.<subdomain>.workers.dev` 与 `exscind.pages.dev`，Stage B 商业化前再换正式域名）。

3. **议题：Cloudflare 线上资源创建与部署授权（触发先问清单）**
   - 选项 A：批准在你的 Cloudflare 免费额度内创建并部署：D1 数据库 `aegis`（应用 `0001_init.sql` + `0002_feedback_guard.sql`）、KV `RULES_KV`、Worker `aegis-api`（`BILLING_ENABLED="false"`）、Pages 项目 `exscind`；登录由你通过 `wrangler login` 亲自授权，真实 ID 与 Token 绝不入库。
   - 选项 B：暂不部署线上资源，仅先由 Cursor 完成打包脚本与官网安装指引改造。
   - **已拍板：选项 A**（已批准在 Cloudflare 免费额度内创建并部署 D1 `aegis`（含 `0001` + `0002` 迁移）、KV `RULES_KV`、Worker `aegis-api`（`BILLING_ENABLED="false"`）与 Pages `exscind`；由本人通过 `wrangler login` 授权，真实 ID 与 Token 绝不入库）。

---

## 1. 目标与非目标

### 目标
1. **打通公测用户下载与安装最后一公里**：消除官网「安装」按钮原地锚点死循环，提供中英双语公测安装指引抽屉、一键下载链接与 Chrome / Edge 开发者模式 3 步图文加载说明。
2. **建立可复现的公测打包与线上冒烟脚本**：新增 `scripts/pack-beta.mjs`，用真实线上地址构建扩展并输出干净的 `exscind-v1.0.0-beta.zip` + SHA-256；增强 `scripts/smoke-prod-api.mjs` 覆盖最新防刷与空 KV 规则校验。
3. **完成 Cloudflare Stage A 生产部署**：部署 Worker API（计费休眠 `BILLING_ENABLED="false"`）与 Pages 官网（含 `/privacy` 直达），确保产物零 `example.workers.dev`、零 `localhost`、零密钥泄露。
4. **完成真实五站登录态验收**：在真实 Chrome / Edge 加载公测扩展包，逐条核验 B 站、YouTube、知乎、X、小红书共 17 项净化与保留能力、专注锁防篡改及匿名暂停反馈熔断。

### 非目标（明确不做）
- 不开启 Stage B 付费收款（`BILLING_ENABLED` 保持 `"false"`，不配置 Lemon Squeezy 密钥，不暴露支付/激活/解绑 UI）。
- 不提交 Chrome Web Store / Edge Add-ons 商店审核（留作 Stage B）。
- 不开发 `#8` 离线终身热力图与瑞士风周报海报 PNG，不开发 V2.0 元素吸管与社区规则包。
- 不修改 `@aegis/*` 内部包名，不扩大 `manifest.json` 权限范围。

### 成功标准（用户可感知）
- 访客打开公测官网，点击主按钮「安装」能立即看到清晰的 3 步公测安装抽屉并成功下载 `exscind-v1.0.0-beta.zip`，解压后按步骤 1 分钟内在 Chrome / Edge 加载成功。
- 访客直接访问 `https://<project>.pages.dev/privacy` 能直接打开隐私说明，无 404。
- 线上 `smoke-prod-api.mjs` 全部通过（manifest 200、合法匿名暂停反馈 200、多余字段或非法 `ruleId` 返回 400、`/v1/license/activate` 返回 503 `BILLING_NOT_ACTIVE`）。
- 真机浏览器在 B 站、YouTube、知乎、X、小红书 17 项核心场景中首帧净化生效且搜索/关注/播放/评论等保留能力完全可用。

---

## 2. 全局架构与接口契约

### 模块拆分
| 模块 | 职责 | 上下游 |
| :--- | :--- | :--- |
| `scripts/pack-beta.mjs` | 公测发布打包器：校验真实环境变量 → 构建扩展 → 跑 `verify-prod-build.mjs` → 打出 `release/exscind-v1.0.0-beta.zip` 与 `release/exscind-v1.0.0-beta.sha256.txt`，并按需复制到 `apps/web/public/downloads/`（git 忽略） | 上游：环境变量 + `apps/extension`；下游：Cloudflare Pages 静态分发 / GitHub Releases |
| `scripts/smoke-prod-api.mjs` | 生产 API 冒烟脚本：核对 CORS、manifest 17 条规则结构、多余字段拒绝、非法 `ruleId` 拒绝、计费休眠 503 | 上游：已部署的 Cloudflare Worker |
| `apps/web` 公测安装抽屉 | `InstallDrawer.tsx` + `Hero.tsx` + `Navbar.tsx` + `copy/landing.ts` + `lib/release.ts`：公测模式下点击安装按钮打开 3 步安装指引抽屉，非公测模式（Stage B 商店链接）保持直跳 `VITE_INSTALL_URL` | 依赖 `VITE_RELEASE_MODE`、`VITE_BETA_ZIP_URL`、`VITE_BETA_BACKUP_URL`、`VITE_BETA_SHA256`（均有安全默认值） |
| `docs/deploy-cloudflare.md` | 补齐 `0002_feedback_guard.sql`、PowerShell 命令、公测打包发布流与真机五站 17 项核验表 | 指导上线运维与真机回归 |

### 数据流与环境变量契约
- 已有环境变量保持不变：`VITE_RELEASE_MODE=public_beta`、`VITE_API_BASE_URL`、`VITE_WEB_BASE_URL`、`VITE_INSTALL_URL`。
- 新增可选公测下载变量（均非密钥，缺失时自动回退）：
  - `VITE_BETA_ZIP_URL`：默认 `/downloads/exscind-v1.0.0-beta.zip`
  - `VITE_BETA_BACKUP_URL`：默认 `https://github.com/ouyangzhuowu-afk/Exscind/releases/latest`
  - `VITE_BETA_SHA256`：可选构建期注入的 64 位 SHA-256 摘要（未注入时抽屉中隐藏校验行，不显示占位符）
- **交互路由规则**：
  - 当 `isPublicBeta()` 为 `true` 且 `VITE_INSTALL_URL` 未指向外部商店地址（即指向本站 `#install` 或以 `VITE_WEB_BASE_URL` 开头）时，点击 `Hero` / `Navbar` 安装按钮打开 `InstallDrawer`（不原地空跳）。
  - 当 Stage B 替换 `VITE_INSTALL_URL` 为 Chrome Web Store / Edge Add-ons 真实商店 URL 时，保持 `<a href={installUrl()}>` 直接跳转，不破坏既有单测与 Stage B 升级路径。

### 生产 API 冒烟契约补充（`scripts/smoke-prod-api.mjs`）
| 检查项 | 请求 | 期望响应 |
| :--- | :--- | :--- |
| 规则清单 | `GET /v1/rules/manifest.json` | 200，`schemaVersion === 1`，含 5 站点共 17 条规则，带 CORS + 安全头 |
| 暂停反馈防多余字段 | `POST /v1/feedback/temp-pause`（含未定义字段） | 400，不回显多余字段，带 CORS 头 |
| 暂停反馈防伪造规则 | `POST /v1/feedback/temp-pause`（`ruleId: "fake.invalid.rule"`） | 400 `{ ok: false, errorCode: "INVALID_PAYLOAD" }`，带 CORS 头 |
| 计费休眠保护 | `POST /v1/license/activate` | 503 `{ code: "BILLING_NOT_ACTIVE" }` |
| License 预检头 | `OPTIONS /v1/license/activate` | 204 或 503（计费关闭期间保持 `BILLING_NOT_ACTIVE` 行为一致，不破坏既有测试） |

---

## 3. 复杂边界与防线

### 极端输入与防误发布
- `pack-beta.mjs` 必须拦截占位域名：若 `VITE_API_BASE_URL` 仍包含 `example.workers.dev`、`localhost` 或 `127.0.0.1`，默认直接报错中止打包（仅显式传 `--allow-placeholder` 时允许本地演练），防止把连向假域名的扩展包发给公测用户。
- `pack-beta.mjs` 打出的 ZIP 根目录直接包含 `manifest.json`（不套多余外层目录或嵌套 `dist/`），且严格排除 `.map`、`.DS_Store`、临时文件，确保用户解压后直接加载该文件夹即可一次成功。
- `.gitignore` 必须忽略 `release/` 与 `apps/web/public/downloads/*.zip`，防止几十 KB–MB 的二进制产物污染 git 历史。

### 防篡改 / 完整性
- 打包脚本自动输出 SHA-256 校验码并在公测安装抽屉中可一键复制，方便用户核对安装包未被篡改。
- `wrangler.toml` 中的真实 `database_id`、`preview_database_id`、`RULES_KV` `id` / `preview_id` 严禁提交进 git；执行部署前核对 `git diff` 零敏感 ID 残留。

### 权限与身份
- `apps/extension/dist/manifest.json` 必须继续通过 `verify-prod-build.mjs`：`host_permissions` 严格仅限五站，不含 `workers.dev` / `pages.dev` / `<all_urls>`，不含 `webNavigation`。
- Cloudflare 部署必须经由你本人交互登录 `wrangler login` 完成授权，不在仓库或终端日志留存 API Token。

### 合规与降级
- **正常路径**：用户点「下载公测包（v1.0.0）」直下 Pages 静态 ZIP，按抽屉 3 步加载。
- **降级路径**：若主下载链接不可用或被公司网络拦截，抽屉下方提供「备用下载（GitHub Releases）」直链；若线上 Worker 暂时不可达，扩展仍 100% 正常执行五站本地净化、专注锁、L1 意图防火墙与本地账本。
- **失败时用户看到**：普通人一眼看懂的中文说明（例如：「下载遇到问题？点下方备用链接，或直接解压后打开浏览器的“扩展程序”页面开启右上角开发者模式。」），不出现技术堆栈或术语。

---

## 4. 视觉与交互基调

### 风格方向（严格延续 `@aegis/tokens` 与官网风格）
- **气质**：与官网现有 `UnbindDrawer` 完全同源——Limestone Paper 浅色卡片（`bg-surface` `#FFFFFF`、`border-border` `#E6E4DC`、`text-ink` `#18181B`、`text-muted` `#66655F`），主下载按钮使用 Sage Shield（`bg-sage` `#3B6E5C` 白字），警示/说明标签用 Warm Ochre（`text-ochre` `#B4692D`），版本号与校验码用 JetBrains Mono 等宽字体。
- **布局骨架**：
  - 桌面端居中弹窗卡片（最大宽 `520px`，圆角 `10px`，`border-border`），移动端底部抽屉贴边展开，支持 `Esc` 与点击遮罩关闭（与 `UnbindDrawer` 交互一致）。
  - 内容 3 段清晰层级：
    1. 顶部标题「安装 Exscind 剔刃（V1.0 公测版）」+ 1 句说明「Chrome 与 Edge 商店审核前，通过开发者模式 1 分钟即可安装，全部本地功能免费体验」。
    2. 编号 `01` / `02` / `03` 的 3 步图文步骤（步骤 `02` 提供 `chrome://extensions` 与 `edge://extensions` 一键复制按钮，因为浏览器禁止网页直接点击打开 `chrome://` 协议链接）。
    3. 底部主下载按钮「下载公测安装包（v1.0.0 .zip）」+ 次级弱链接「备用下载（GitHub Releases）」+ 若存在 `VITE_BETA_SHA256` 则展示单行折叠/等宽校验码与复制按钮。

### 核心交互状态
| 状态 | 界面表现 | 文案口吻 |
| :--- | :--- | :--- |
| 默认 | 展示 3 步指引与主/备下载按钮 | 像给非技术朋友指路，说清点哪里 |
| 复制成功 | 点击复制 `chrome://extensions` 或 SHA-256 后，按钮文字切为 Sage 色「已复制」，2 秒恢复 | 简短确认 |
| 下载启动 | 点击下载按钮后下方浮出 1 行轻提示「已开始下载，解压后按第 2 步加载文件夹」 | 温和引导下一步 |
| 报错/不可用 | 若未配置任何有效下载地址，禁用主下载按钮并高亮备用链接 | 说清去哪下，不报代码错误 |

### 文案原则
- 全程面向不懂技术的普通人：不说“Load Unpacked / MV3 / Manifest”，说「加载已解压的扩展程序」「选中解压后的文件夹」；同时提供完整英文对照（切换 `en-US` 时同步切换）。

---

## 5. 施工拆分与验收清单

> 本蓝图已为 `Status: APPROVED`，请按序号逐模块开新会话施工（每次新会话默认先读 `GEMINI.md`、`AGENTS.md` 与本蓝图，关闭 Fast，控制在 256k 上下文内）。

| 序号 | 子模块 | 路由 | 交付物（精确文件） | 验收标准（可勾选） | 依赖 |
| :---: | :--- | :---: | :--- | :--- | :---: |
| 1 | 公测打包脚本与冒烟增强 | **T3** Composer 2.5 | `scripts/pack-beta.mjs`、`scripts/smoke-prod-api.mjs`、`package.json`（新增 `pack:beta` 脚本）、`.gitignore` | - [ ] `scripts/pack-beta.mjs` 默认拒绝 `example.workers.dev` / `localhost` 占位地址，支持 `--allow-placeholder` 本地演练<br>- [ ] 产出 `release/exscind-v1.0.0-beta.zip`（根目录直接含 `manifest.json`，无多余外层目录）与 `release/exscind-v1.0.0-beta.sha256.txt`，并支持 `--copy-web` 复制到 `apps/web/public/downloads/`<br>- [ ] `.gitignore` 忽略 `release/` 与 `apps/web/public/downloads/*.zip`<br>- [ ] `smoke-prod-api.mjs` 补充验证 manifest 17 条规则与非法 `ruleId` 返回 400 | — |
| 2 | 官网公测安装指引抽屉 | **T2** Grok 4.7 | `apps/web/src/components/InstallDrawer.tsx`、`apps/web/src/App.tsx`、`apps/web/src/components/Hero.tsx`、`apps/web/src/components/Navbar.tsx`、`apps/web/src/copy/landing.ts`、`apps/web/src/lib/release.ts`、`apps/web/src/landing.test.tsx` | - [x] 公测模式下点击 Hero / Navbar 安装按钮打开 `InstallDrawer`（不再原地空跳 `#install`）<br>- [x] 抽屉含中英双语 3 步指引、一键复制 `chrome://extensions` & `edge://extensions`、主下载按钮与备用下载链、可选 SHA-256 展示<br>- [x] Stage B 商店 URL 配置时仍直跳外部商店链接<br>- [x] 桌面端与移动端无溢出，支持 `Esc` / 遮罩关闭<br>- [x] `pnpm --filter @aegis/web test` 与 `build` 全过 | #1 |
| 3 | 部署文档、真机核验清单与全仓回归 | **T3** Composer 2.5 | `docs/deploy-cloudflare.md`（补充 `0002_feedback_guard.sql`、PowerShell 命令、`pack:beta` 流程与真机五站 17 项逐条核验表）、全仓回归验证 | - [ ] `pnpm build && pnpm typecheck && pnpm lint` 零报错<br>- [ ] `pnpm -r --if-present test` 全部通过<br>- [ ] `node scripts/verify-prod-build.mjs` 通过<br>- [ ] 本地用 `--allow-placeholder` 演练 `pnpm pack:beta` 生成可解压 ZIP 通过 | #2 |
| 4 | Cloudflare Stage A 线上部署与真机五站验收 | **人工授权 + CLI** | 线上 D1（两份迁移）、KV、Worker `aegis-api`、Pages `exscind`、真实 `exscind-v1.0.0-beta.zip` 与真机五站 17 项实测 | - [ ] `wrangler login` 授权完成，线上 D1 / KV / Worker / Pages 就绪，`BILLING_ENABLED="false"`<br>- [ ] `API_BASE_URL=<真实地址> node scripts/smoke-prod-api.mjs` 全部通过<br>- [ ] 真实 `https://<project>.pages.dev` 与 `/privacy` 可访问，点击安装可下载真实 ZIP<br>- [ ] 真机 Chrome/Edge 加载后五站 17 项验收通过，发现的真实站点选择器差异登记处理 | #3 + 人工授权 |
| 5 | 公测放量前只读终审 | **T4** Hydrogen / Other | 输出放量前只读检查清单（不改业务源码） | - [ ] 线上产物无 `example.workers.dev` / `localhost`，git 仓库无真实 Cloudflare ID 或密钥<br>- [ ] 扩展 `manifest.json` 权限未膨胀，公测包可正常解压加载 | #4 |

### 全仓改全检查（施工完工前必核）
- [ ] 代码入口（`apps/web`、`scripts/`）
- [ ] 配置（`apps/web/.env.production`、`apps/extension/.env.production`、`.gitignore`）
- [ ] 测试（`apps/web` 单测 + `verify-prod-build.mjs` + `smoke-prod-api.mjs`）
- [ ] 中英文双语（`zh-CN` / `en-US`）
- [ ] 移动端 / 桌面端（`InstallDrawer` 响应式布局）
- [ ] 不改项（`@aegis/*` 内部包名、Stage B 付费关闭、五站核心规则）已写明理由
