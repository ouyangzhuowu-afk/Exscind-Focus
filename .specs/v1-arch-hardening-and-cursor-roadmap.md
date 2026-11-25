# V1.0 架构加固、契约收口与 Cursor 施工路线图

> Status: DONE
> Owner: T1 (Antigravity / Gemini 4 Neon)
> Product: Exscind（剔刃）
> Created: 2026-11-24
> Updated: 2026-11-25
> ApprovedBy: 项目负责人（按推荐项 B / B / A 确认，2026-11-24）
> DoneAt: 2026-11-25（PR #16–#24 已全部合入 main；#8 热力图/海报按拍板留作公测后独立开启）

<!--
Status 流转：
- DRAFT     ：尚有拍板项或未对齐，禁止 Cursor 动工
- APPROVED  ：用户已确认，Cursor（T2/T3）可按施工拆分动工
- DONE      ：全部验收项通过后由执行侧更新，不另写复述报告
-->

## 0. 需你拍板
> 以下 3 项已全部按推荐项拍板锁定，蓝图已进入 Status: APPROVED，Cursor 可按第 5 节逐模块施工。

1. **议题：访问 `chrome://extensions` / `edge://extensions` 触发防篡改拦截时，是否允许使用「紧急通行证」直接放行？**
   - 选项 A：允许使用通行证（增加二次确认弹窗）。好处是用户真遇浏览器异常排查扩展时有快速逃生口；风险是冲动卸载扩展时，每月 2 次可绕过 150 字 + 60 秒冷静期。
   - 选项 B：禁止在防篡改拦截页使用通行证（按钮置灰并说明原因），强制走 150 字 + 60 秒前台冷静期；普通网站锁定继续保留通行证。好处是守住最核心的防卸载防线；代价是紧急排查扩展时需多等 1 分钟。
   - **已拍板：选项 B**（防篡改拦截页禁止使用紧急通行证，强制 150 字 + 60 秒前台冷静期；普通网站锁定继续保留通行证并加内联二次确认）。

2. **议题：V1.0 公测版里尚未落地的占位功能（「终身热力图」「瑞士风周报海报 PNG」以及尚无后端的「Pro+ 端到端同步开关」）如何处理？**
   - 选项 A：立刻隐藏 `Pro+ 端到端同步` 开关（防止用户误开后断网锁死通行证），并在本次顺手把热力图和离线周报 PNG 前端渲染做完。好处是公测就能体验完整账本；代价是增加 1~2 次 Cursor 会话，拉长公测上线周期。
   - 选项 B：立刻隐藏 `Pro+ 端到端同步` 开关，并同步移除账本页里不可点击的「本机」「离线预览」假占位行，把热力图与周报海报作为独立的尾随子模块（#8）在公测核心加固后按需开发。好处是零假入口、最快上线稳健公测版。
   - **已拍板：选项 B**（公测版立刻隐藏 Pro+ 端到端同步开关，并移除账本页不可点击的假占位行；离线热力图与周报海报留作独立尾随子模块 #8 按需开启）。

3. **议题：如何防止恶意脚本通过 `POST /v1/feedback/temp-pause` 伪造 10 个随机 `dayBucket` 在 1 秒内恶意熔断全网规则？**
   - 选项 A：校验 `ruleId` 必须在当前 manifest 白名单内 + 在 Worker 边缘层对单 IP 施加短窗口速率限制，且同一 IP 匿名哈希在 24 小时内对同一规则仅计 1 票（不落盘原始 IP，仅用当日轮换盐做短期去重键）。好处是守住零隐私承诺且堵死可用性攻击；代价是 API 多一轮轻量测试。
   - 选项 B：仅做 `ruleId` 白名单校验，不做 IP 维度防刷。好处是改动极小；风险是公开端点可被随意刷爆全网净化规则。
   - **已拍板：选项 A**（校验 ruleId 必须在当前 manifest 白名单内，并在 Worker 边缘层对单 IP 施加短窗口频控 + SHA-256(dailySalt + clientIp + ruleId + ruleVersion) 24 小时单票去重，不落盘原始 IP）。

---

## 1. 目标与非目标

### 目标
1. **统一协同仓库**：把本地 `C:\Users\35938\Projects\Exscind` 的协作规范（`AGENTS.md`、`.cursor/rules/executor-guard.mdc`、`.specs/`）与 GitHub `ouyangzhuowu-afk/Exscind` `main` 源码合并到同一工作目录，让 Cursor 既能读到源码又能受规则约束。
2. **打通远端规则热更与熔断闭环**：修复当前远端 CSS 无路由前缀向全网裸注的致命缺陷，打通「`degraded` 熔断 -> 扩展即时停用失效规则 -> 新版本自动恢复」闭环。
3. **统一三端 License 契约并补齐 CORS**：对齐 `@aegis/core`、`apps/api`、`apps/extension`、`apps/web` 的激活/解绑请求体、响应体和错误码，消除 Stage B 开启计费时的 100% 400/跨域失败风险。
4. **加固并发与防篡改防线**：消除扩展 Service Worker 并发写丢状态、专注锁 60 秒冷静期可被前端伪造跳过、开启锁时未清扫已打开扩展管理页、后端 D1 复激活/解绑并发超限等漏洞。
5. **补齐公测核心交互死角**：修复公测版通行证按钮被错误置灰、通行证缺二次确认、Popup 缺意图进行中状态与单站开关、Options 排期不显示星期且不可编辑、Ollama 本地配置门槛误伤等问题。

### 非目标（明确不做）
- 不重构内部 workspace scope（`@aegis/*`）、`wrangler.toml` 服务名或 `data-aegis-*` DOM 属性名。
- 不在本次开启 Stage B 真实收款（`BILLING_ENABLED` 继续保持 `"false"`，公测 UI 继续隐藏支付入口）。
- 不改动五站 17 项核心净化/保留选择器规则，不改 `document_start` 静态 `purify.css` 注入架构，不突破 `bootstrap.js` 8192 字节原始上限。
- 不开发 V2.0 全网元素吸管 / 社区规则包导入、V2.5 端侧 22MB 向量模型、Pro+ 加密同步后端。

### 成功标准（用户可感知）
- 远端规则某路由被熔断为 `degraded` 后，扩展拉取新 manifest 后该路由立即恢复原网页，不再误伤其他任何非五站网页。
- 公测用户打开弹窗即可看到当前意图会话倒计时、随时切换单个站点净化、开启专注锁后已打开的扩展管理页立刻被拦截，冷静期切走标签即暂停且无法跳秒，使用紧急通行证前有明确二次确认。
- 全仓 `pnpm build`、`pnpm typecheck`、`pnpm -r --if-present test`、`node scripts/verify-prod-build.mjs` 与 `pnpm test:e2e` 全部通过。

---

## 2. 全局架构与接口契约

### 模块拆分
| 模块 | 职责 | 上下游 |
| :--- | :--- | :--- |
| 仓库协同基线 | 合并源码与 `.cursor/rules/`、`AGENTS.md`、`.specs/` 到统一本地 Git 仓库 | 所有下游 Cursor 会话的前置入口 |
| `@aegis/core` | 唯一契约真源（License 请求/响应/错误码、规则 Schema、专注状态机） | 上游无；被 `api`、`extension`、`web`、`rules` 共同依赖 |
| `@aegis/rules` | 声明式五站规则加载与路由门控 CSS 编译（含 `degraded` 路由提取） | 依赖 `@aegis/core`；输出给 `extension` 与 `api` |
| `apps/api` | Cloudflare Workers（规则清单、匿名暂停反馈防刷熔断、License 原子读写与 CORS） | 依赖 `@aegis/core`、`@aegis/rules`；服务 `extension` 与 `web` |
| `apps/extension` 后台与内容脚本 | Service Worker 串行状态队列、权威冷静期校时、防篡改清扫、路由门控远端规则同步 | 依赖 `@aegis/core`、`@aegis/rules`；驱动各扩展页面与五站内容脚本 |
| `apps/extension` 界面层 | Popup、Guard、Options、Onboarding 的状态反馈与操作闭环 | 调用后台 `ExtRequest` 消息 |
| `apps/web` | 官网展示与自助解绑客户端对齐新契约 | 依赖 `@aegis/core`；调用 `apps/api` |

### 核心数据流

1. **远端规则热更与熔断闭环**
   - `background/remoteRules.ts` 拉取 `GET /v1/rules/manifest.json` -> `parseRulesManifest` 校验 -> 提取两项产物：
     1. `degradedRoutes: PageRouteId[]`（所有 `status === "degraded"` 的规则路由）
     2. `remoteCss: string`（仅用 `@aegis/rules` 的 `generateAllSitesCss` 生成带 `html[data-aegis-active="1"][data-aegis-site="..."][data-aegis-route="..."]` 前缀的路由门控 CSS，**严禁使用 `compileRulesToCss` 裸选择器**）
   - `SyncMirror` 新增 `degradedRoutes: PageRouteId[]`。`content/navigate.ts` 的 `planNavigation` 判断若 `classified.route` 在 `mirror.degradedRoutes` 中，则 `active = false`，即时撤掉 `data-aegis-active`，使静态 `purify.css` 对该路由立即失效。
   - `background/index.ts` 的 `paintRemote` 仅在 `remoteVersion !== BUNDLED_RULES_MANIFEST.version` 时，先对匹配 `FIVE_SITE_HOSTS` 的标签页执行 `removeCSS(prevCss)` 再 `insertCSS(nextCss)`，绝不向非五站注入。
   - `pause-page` 上报匿名反馈时，`ruleVersion` 使用 `state.remoteVersion || BUNDLED_RULES_MANIFEST.version`。

2. **Service Worker 串行队列与权威冷静期**
   - `apps/extension/src/background/index.ts` 引入模块级串行 Promise 链 `enqueueStateOp(fn)`，包装所有 `onMessage` 与 `onAlarm` 的 `readPersisted -> handleCommand -> writePersisted -> scheduleAlarms -> broadcast`，消除并发覆盖。
   - `Persisted` 新增 `lastCooldownTickAtMs: number | null`（或放入 `FocusMachineState` 外部后台上下文）。收到 `guard-tick` 时，后台必须：
     1. 用 `chrome.tabs.get(sender.tab.id)` 和 `chrome.windows.get(tab.windowId)` 核实该标签处于 `active === true` 且所属窗口 `focused === true`；任一不满足直接按失焦处理（增量记 0）。
     2. 将本次 `deltaMs` 钳制为 `Math.min(Math.max(0, command.deltaMs), Math.min(2500, Math.max(0, nowMs - lastTickAtMs)))`，彻底封死伪造 `deltaMs: 60000` 跳秒。

3. **专注锁防篡改即时清扫**
   - 专注锁从「未锁定」进入「锁定」（`start-lock`、排期触发、临时放行到期 `release-until` 触发）时，后台立即调用 `chrome.tabs.query({})`，对所有 URL 命中 `extensionsTamperTarget`（忽略大小写匹配 `chrome://extensions`、`edge://extensions`）的标签页执行 `chrome.tabs.update(tabId, { url: guardUrl })`。

### 状态机 / 核心状态补充
| 模块 | 新增/修正状态 | 含义 | 可转入 |
| :--- | :--- | :--- | :--- |
| `SyncMirror` | `degradedRoutes: PageRouteId[]` | 当前被远端熔断停用的路由集合 | 每次拉取新 `manifest.json` 覆盖更新 |
| `Guard` 通行证按钮 | `confirmingPass: boolean` | 点击紧急通行证后的内联二次确认态 | 确认扣减（`guard-pass`）或取消返回 |
| `Guard` 放行结果态 | `releasedUntilMs: number \| null` | 刚完成 10 分钟临时放行时的明确收口提示 | 用户关闭当前页或点击回到专注 |
| `Popup` 意图卡 | `idle` / `active`（含目标与倒计时） | 有进行中意图会话时展示目标、剩余分钟与结束按钮 | 结束会话或到期回 `idle` |

### 接口契约（精确到字段，全仓以 `@aegis/core` 为唯一真源）

> **统一原则**：以 `apps/api` 现有后端规范命名为主（`licenseKey`、`anonymousDeviceHash`、`deviceId`、`label`、`proPlusDiscountEligible`），同步修正 `@aegis/core`、`apps/extension` 和 `apps/web`，并给 `/v1/license/*` 补齐 `OPTIONS` 预检与 `PUBLIC_JSON_HEADERS`（`Access-Control-Allow-Origin: *`、`X-Content-Type-Options: nosniff`、`Referrer-Policy: no-referrer`、`Cache-Control: no-store`）。

#### `POST /v1/license/activate`（含 `OPTIONS`）
请求：
```json
{
  "licenseKey": "EXSCIND-XXXX-XXXX",
  "anonymousDeviceHash": "<64位十六进制SHA-256>",
  "deviceLabel": "Chrome · Windows",
  "region": "cn"
}
```
成功响应（200）：
```json
{
  "ok": true,
  "tier": "pro",
  "region": "cn",
  "proPlusDiscountEligible": true,
  "deviceId": "dev_0123456789abcdef0123456789abcdef",
  "label": "Chrome · Windows",
  "lastActiveDate": "2026-11-24",
  "unbindsRemaining": 3
}
```
错误响应：
| HTTP / `errorCode` | 响应补充字段 | 用户可见提示 | 处理 |
| :--- | :--- | :--- | :--- |
| 400 / `INVALID_PAYLOAD` | — | 授权码格式不对，请检查是否多复制了空格。 | 保留输入，不改本地授权 |
| 404 / `INVALID_LICENSE` | — | 没有找到这枚授权码，请核对后重试。 | 提示核对 |
| 409 / `REGION_MISMATCH` | — | 这枚授权码与所选地区不一致，请切换地区后再试。 | 引导切换中国大陆/Global |
| 409 / `DEVICE_LIMIT_REACHED` | `devices: [{ deviceId, label, lastActiveDate }]`, `unbindsRemaining: number` | 这枚授权码已绑定 3 台设备，请先解绑一台旧设备再激活。 | 展示脱敏设备列表并允许直接点解绑 |
| 503 / `BILLING_NOT_ACTIVE` | `{ "code": "BILLING_NOT_ACTIVE" }` | 公开测试期间暂未开放激活，全部本地功能已免费开启。 | 静默提示 |

#### `POST /v1/license/unbind`（含 `OPTIONS`）
请求：
```json
{
  "licenseKey": "EXSCIND-XXXX-XXXX",
  "deviceId": "dev_0123456789abcdef0123456789abcdef",
  "region": "cn"
}
```
成功响应（200）：
```json
{
  "ok": true,
  "unbindsRemaining": 2
}
```
错误响应：
| HTTP / `errorCode` | 响应补充字段 | 用户可见提示 | 处理 |
| :--- | :--- | :--- | :--- |
| 404 / `INVALID_LICENSE` | — | 没有找到这枚授权码，请检查是否输入正确。 | 官网与扩展统一识别 |
| 404 / `UNKNOWN_DEVICE` | — | 没有找到这台已绑定设备，可能已被解绑。 | 刷新列表 |
| 409 / `REGION_MISMATCH` | — | 授权码地区与当前选择不一致，请切换后重试。 | 引导切换 |
| 429 / `UNBIND_QUOTA_EXCEEDED` | `unbindsRemaining: 0` | 30 天内最多自助解绑 3 次，本月额度已用完。 | 禁用解绑按钮 |

> **扩展本地持久化补充**：`LicenseState` 新增 `licenseKey: string`（仅在用户输入激活码或成功激活后存入本地 `chrome.storage.local`，不对外暴露给网页），`LicenseDevice` 从 `{ alias, lastActiveDate, current }` 升级为 `{ deviceId, label, lastActiveDate, current }`，从而让扩展内解绑能正确发送 `{ licenseKey, deviceId, region }`。

#### `POST /v1/feedback/temp-pause`（含 `OPTIONS`）
- 请求体保持严格 6 字段：`{ domain, pageType, ruleId, ruleVersion, event: "temp_pause", dayBucket }`，多字段仍返回 400 且不回显。
- **新增校验与防线**：
  1. `ruleId` 必须存在于当前 manifest（KV 或 `seedManifest`）的合法规则 ID 集合中；不存在返回 400 `{ ok: false, errorCode: "INVALID_PAYLOAD" }`，不写 D1。
  2. 按 `SHA-256(dailySalt + clientIp + ruleId + ruleVersion)` 做 24 小时单 IP 单票去重与短窗口频控（不落盘原始 IP），超限返回 429 `{ ok: false, errorCode: "RATE_LIMITED" }`，响应头保持 `PUBLIC_JSON_HEADERS`。

---

## 3. 复杂边界与防线

### 极端输入
- `guard-tick` 传入负数、`NaN`、`Infinity` 或超大 `deltaMs`（如 `60000`）：后台一律钳制至 `[0, 2500]` ms 且不能超过真实墙钟间隔 `nowMs - lastCooldownTickAtMs`。
- Popup 提交空专注目标、超长目标（> 120 字）或免费版次数用尽：前端即时禁用空提交，后台拒绝时 Popup 顶部显示单行赭石色提示，绝不静默吞错。
- 跨午夜排期重叠与修改：保持现有「正在生效的排期不可编辑、不可停用、不可删除」铁律；列表编辑时若正好跨入生效分钟，后台 `update_schedule` 拒绝并返回明确原因。

### 防篡改 / 完整性
1. **D1 并发原子性（`apps/api/src/storage/cloudflare.ts`）**：
   - `activateDevice` 复激活已解绑设备（`existing && existing.active === 0`）时，必须在 `UPDATE devices` 的 `WHERE` 中加上 `AND (SELECT COUNT(*) FROM devices WHERE license_key = ? AND active = 1) < ?`，并检查 `meta.changes === 1`，否则返回 `DEVICE_LIMIT_REACHED`。
   - `unbindDevice` 改为单条条件更新 + 配额原子校验（`UPDATE devices SET active = 0 WHERE license_key = ? AND device_id = ? AND active = 1 AND (SELECT COUNT(*) FROM unbind_events WHERE license_key = ? AND at_ms >= ?) < ?`），杜绝并发解绑突破 3 次配额。
2. **宿主页面 `localStorage` 隔离与性能（`apps/extension/src/content/bootstrap.ts`）**：
   - `win.localStorage` 仅作为 `document_start` 首帧零闪烁的只读冷启缓存；页面启动后立即以 `chrome.storage.local` 的镜像回写覆盖并校验。
   - 移除无条件全树 `MutationObserver({ childList: true, subtree: true })`（在 B 站/YouTube/X 滚动时会每秒触发数十次）；改用 `history.pushState/replaceState`、`popstate`、`hashchange`、`yt-navigate-finish` + `window.navigation`（若浏览器支持）+ 1000ms 低频 URL 兜底，且保证 `bootstrap.js` 仍严格 ≤ 8192 字节。
3. **防篡改标签清扫**：专注锁生效瞬间扫描并重定向所有已打开的 `chrome://extensions`、`edge://extensions`（不区分大小写）。

### 权限与身份
- `manifest.json` 严格维持五站 `host_permissions`、`optional_host_permissions: ["http://*/*", "https://*/*"]`，不引入 `webNavigation`，不引入 `workers.dev` / `pages.dev` 主机权限。
- `GuardApp.tsx` 判断紧急通行证可用性时，改传 `tier: snapshot.focus.tier`（而非 `snapshot.license.tier`），修复公测版通行证被错误置灰的问题；`tamper === true`（即 `reason=extensions_tamper`）时，前端置灰紧急通行证并注明「防篡改保护页不支持使用通行证，请完成 150 字说明与 60 秒冷静期」，后台 `guard-pass` 同步拒绝 `extensionsTamper` 状态下的通行证调用。

### 合规与降级
- **正常路径**：五站首帧 0ms 静态净化；每 6 小时静默拉取一次只读 `manifest.json`，仅同步规则版本与 `degradedRoutes`。
- **降级路径**：断网或 API 返回非 200 时，保留本地已缓存规则与 `purify.css`，不影响净化、专注锁、L1 意图判定与账本读写；远程 BYOK 超时（设定 8 秒 `AbortController` 超时）或报错时静默回退到 L1 结果，不阻断浏览。
- **失败时用户看到**：不暴露 HTTP 状态码或异常堆栈，仅提示原因与下一步动作（例如：「当前连不上本地 Ollama，请确认它已启动，或先仅用本地引擎。」）。

---

## 4. 视觉与交互基调

### 风格方向（严格延续 `@aegis/tokens`）
- **气质**：克制、精准、安静的瑞士工具风（Cognitive Armor），不做花哨动效与营销弹窗。
- **配色**：浅色 Limestone Paper（画布 `#F7F6F2`、表面 `#FFFFFF`、边框 `#E6E4DC`、正文 `#18181B`、次文 `#66655F`）；深色 Obsidian Slate（画布 `#0E1012`、表面 `#16191D`、边框 `#2B3038`、正文 `#ECEBE6`、次文 `#8E939D`）。仅使用两个强调色：Sage Shield（`#3B6E5C` / `#5FA387`，正常保护与主操作）和 Warm Ochre（`#B4692D` / `#D68A4A`，警示、报错与谨慎操作）。
- **字体与层级**：中文/正文 Inter + Noto Sans SC / PingFang SC；时间、字数、倒计时统一 JetBrains Mono + `tabular-nums` 等宽数字防抖动。
- **布局骨架**：
  - Popup 保持 `360px` 宽、最大 `520px` 高，新增功能用紧凑内联态/折叠区承接，不破坏 3 张主卡片骨架。
  - Guard 页保持居中单栏 `600px` 纸面卡片；紧急通行证二次确认采用原位内联确认条（不弹额外浏览器 `window.confirm`）。
  - Options 保持 `208px` 左侧导航 + `740px` 右侧单栏，小屏（`< 720px`）自动切为顶部横向标签栏。

### 核心交互状态规范
| 状态 | 界面表现 | 文案口吻 |
| :--- | :--- | :--- |
| 加载 | 按钮置灰并显示「处理中…」，不阻塞页面其他阅读区 | 简短中性，不打感叹号 |
| 空态 | 排期为空时展示 1 句说明 + 推荐预设一键填入（如「工作日 09:30–12:00」「每晚 23:00–06:00」）；账本无数据时柱状图保持底线并显示「今天还没有专注记录」 | 说明当下状态 + 给出一个可点入口 |
| 报错 | 顶部或操作区下方显示 1 行 Warm Ochre 文字，不自动闪退遮挡 | 说清发生了什么、有什么影响、下一步点哪里 |
| 成功 | 按钮旁或条幅展示 Sage Shield 轻提示（如「已保存」「已放行 10 分钟」），2.5 秒后淡出或保持明确状态卡 | 笃定简洁，不鼓掌夸奖 |

### 五处具体 UI 改造要点
1. **Popup（`PopupView.tsx`）**：
   - 增加单行错误提示区（展示 `dispatch` 返回的 `error`）。
   - 意图卡片区分两态：无会话时显示输入框；有进行中会话时显示「当前目标 + 剩余分钟（等宽数字）+ 结束会话」按钮。
   - 剔刃净化卡片增加「管理 5 个站点」轻量展开行（或直达 Options 新增的站点开关区），让用户随时单独开关 B 站/YouTube/知乎/X/小红书。
2. **Guard 页（`GuardApp.tsx`）**：
   - 修复公测版通行证权限判断；点击通行证先展开内联确认条「确定用掉 1 张紧急通行证？本次放行 10 分钟，本月还剩 N 张」+「取消」/「确认放行」。
   - 增加 `error` 展示行；完成放行后展示明确结果卡（含 10 分钟到期时间与「关闭此页」按钮）。
3. **Options - 专注排期（`OptionsApp.tsx`）**：
   - 每条排期左侧展示星期标签（如「工作日」「每日」「周六、周日」）+ 时间段，右侧支持「启用开关 / 编辑 / 删除」（生效中全部锁定并注明「当前生效，暂时不能改」）。
   - 空态提供 2 个快捷预设按钮，降低配置门槛。
4. **Options - 意图防火墙（`OptionsApp.tsx`）**：
   - 选择「本地 Ollama」时，自动预填默认地址 `http://localhost:11434/v1/chat/completions`（仅在地址为空时），不需要勾选远程外发免责声明，并明确提示「本地运行，内容不离开这台电脑」。
   - 保存后展示 Sage Shield「已保存」提示；增加「测试连接」按钮（发一条最小探测请求，返回通/不通及普通人排查指引）。
5. **Options - 隐私边界 & 账本（`OptionsApp.tsx`）**：
   - 公测版彻底隐藏 `Pro+ 端到端同步` 开关（避免误开触发离线锁死）。
   - 账本页直接移除不可点击的「终身热力图（本机）」「瑞士风周报海报 PNG（离线预览）」假占位行，仅保留真实可用的近 7 天指标、柱状图与 JSON / CSV 导出。

---

## 5. 施工拆分与验收清单

> 本蓝图已为 `Status: APPROVED`，请按序号逐模块开新会话施工（每次新会话默认先读 `GEMINI.md`、`AGENTS.md` 与本蓝图对应章节，关闭 Fast，严格控制在 256k 上下文内）。

| 序号 | 子模块 | 路由 | 交付物（精确文件） | 验收标准（可勾选） | 依赖 |
| :---: | :--- | :---: | :--- | :--- | :---: |
| 0 | 仓库协同基线统一 | **T3** Composer 2.5 | 将 GitHub `main` 源码与本地 `.cursor/rules/executor-guard.mdc`、`AGENTS.md`、`.specs/` 合入同一工作目录，验证 `pnpm install` 与现有测试可跑 | - [ ] `git status` 干净且远端指向 `ouyangzhuowu-afk/Exscind`<br>- [ ] `.cursor/rules/executor-guard.mdc`（含默认读取 `GEMINI.md`）、`AGENTS.md`、`GEMINI.md`、`.specs/` 与 `apps/`、`packages/` 同在根目录<br>- [ ] `pnpm -r --if-present test` 基线通过 | — |
| 1 | 三端 License 契约统一与 CORS 补齐 | **T2** Grok 4.7 | `packages/core/src/contracts.ts`、`apps/api/src/routes/license.ts`、`apps/api/src/http.ts`、`apps/extension/src/shared/model.ts`、`apps/extension/src/background/commands.ts`、`apps/web/src/lib/unbind.ts`、`apps/web/src/components/UnbindDrawer.tsx` 及对应单测 | - [ ] `/v1/license/*` 支持 `OPTIONS` 预检并带 CORS 头<br>- [ ] 扩展激活/解绑请求体与 `apps/api/src/schemas.ts` `.strict()` 100% 匹配<br>- [ ] 官网 `submitUnbind` 正确识别 `INVALID_LICENSE`、`REGION_MISMATCH`、`UNKNOWN_DEVICE`、`UNBIND_QUOTA_EXCEEDED`<br>- [ ] `@aegis/api`、`@aegis/extension`、`@aegis/web` 集成/单测全过 | #0 |
| 2 | 后端 D1 并发原子化与匿名反馈防刷 | **T2** Grok 4.7 | `apps/api/src/storage/cloudflare.ts`、`apps/api/src/storage/memory.ts`、`apps/api/src/routes/feedback.ts`、`apps/api/src/domain/manifest.ts` 及单测 | - [ ] 并发复激活已解绑设备不会突破 3 台上限<br>- [ ] 并发解绑不会突破 30 天 3 次配额<br>- [ ] 非 manifest 内的 `ruleId` 返回 400 且不写 D1<br>- [ ] 实现单 IP 短窗口频控与 24h 哈希单票去重，单 IP 无法刷爆 10 桶熔断<br>- [ ] `pnpm --filter @aegis/api test` 全过 | #1 |
| 3 | 远端规则路由门控与熔断闭环 | **T2** Grok 4.7 | `apps/extension/src/background/remoteRules.ts`、`apps/extension/src/background/index.ts`、`apps/extension/src/background/commands.ts`、`apps/extension/src/shared/mirror.ts`、`apps/extension/src/shared/model.ts`、`apps/extension/src/content/navigate.ts`、`apps/extension/src/content/bootstrap.ts` 及单测 | - [ ] 远端 CSS 改用路由门控生成，只向五站标签页注入并在更新前 `removeCSS`<br>- [ ] 某路由在 manifest 中为 `degraded` 时，静态 `purify.css` 立即停止对该路由生效，新版本恢复<br>- [ ] `pause-page` 上报真实活跃 `ruleVersion`<br>- [ ] 移除 `bootstrap.ts` 全树 `MutationObserver`，`bootstrap.js` 构建体积仍 ≤ 8192B<br>- [ ] `@aegis/extension` 与 `@aegis/rules` 单测全过 | #0 |
| 4 | Service Worker 串行队列与防篡改加固 | **T2** Grok 4.7 | `apps/extension/src/background/index.ts`、`apps/extension/src/background/commands.ts`、`apps/extension/src/background/tamper.ts`、`apps/extension/src/background/byok.ts` 及单测 | - [ ] 所有 `onMessage`/`onAlarm` 经过串行状态队列，并发消息不丢状态<br>- [ ] `guard-tick` 后端校时钳制单次增量 ≤ 2500ms 并核验 tab/window 聚焦态，伪造 60000ms 无法跳秒<br>- [ ] 专注锁生效瞬间清扫已打开的 `chrome://extensions` / `edge://extensions`（不区分大小写）<br>- [ ] `extensionsTamper` 状态下后台 `guard-pass` 明确拒绝调用通行证<br>- [ ] BYOK 请求带 8 秒超时，失败静默降级回 L1 | #3 |
| 5 | Popup 与 Guard 交互状态补齐 | **T3** Composer 2.5 | `apps/extension/src/pages/popup/PopupView.tsx`、`apps/extension/src/pages/popup/main.tsx`、`apps/extension/src/pages/guard/GuardApp.tsx`、`apps/extension/src/pages/guard/main.tsx`、`apps/extension/src/ui/extension.css` 及组件测试 | - [ ] Popup 显示意图会话进行中卡片（目标、倒计时、结束按钮）、报错条与 5 站开关入口，360×520 无溢出<br>- [ ] 公测版普通锁定页 Guard 紧急通行证正常可用且点击先出内联二次确认条；防篡改页（`reason=extensions_tamper`）通行证置灰并说明原因<br>- [ ] Guard 显示报错反馈与放行后收口引导<br>- [ ] 浅色与深色主题视觉无对比度/边框断层 | #4 |
| 6 | Options 体验收口与地雷清理 | **T3** Composer 2.5 | `apps/extension/src/pages/options/OptionsApp.tsx`、`apps/extension/src/background/commands.ts`（Ollama 本地免外发勾选+连接测试）、`apps/extension/src/ui/extension.css` 及测试 | - [ ] 公测版隐藏 `Pro+ 端到端同步` 开关<br>- [ ] 排期列表展示星期标签、支持启用/停用/编辑（生效中锁定），空态有快捷预设<br>- [ ] Ollama 自动预填本地默认地址、不强制远程外发声明，保存有「已保存」提示并支持「测试连接」<br>- [ ] 账本页移除「终身热力图」「瑞士风周报海报 PNG」假占位行；移动端/窄屏切换正常 | #4 |
| 7 | 端到端与生产构建全量回归 | **T3** Composer 2.5 | `tests/e2e/guard.spec.ts`、`tests/e2e/extension.spec.ts`、`tests/e2e/landing.spec.ts`、`scripts/verify-prod-build.mjs` | - [ ] `pnpm build && pnpm typecheck && pnpm lint` 零报错<br>- [ ] `pnpm -r --if-present test` 全部通过<br>- [ ] `node scripts/verify-prod-build.mjs` 通过<br>- [ ] `pnpm test:e2e` 覆盖五站 17 项、防篡改、通行证二次确认与官网 `/privacy` | #1-#6 |
| 8 | （公测稳定后独立开启）离线终身热力图与瑞士风周报海报 PNG | **T2** Grok 4.7 | 公测稳定后独立开启：`apps/extension/src/pages/options/LedgerHeatmap.tsx`、`PosterExport.ts` | - [ ] 纯本地离线生成，零网络请求，深浅色视觉与 `@aegis/tokens` 一致 | #7 |
| 9 | 上线前只读全仓审计 | **T4** Hydrogen / Other | 输出遗漏项、边界风险与改全核查清单（只读不改业务代码） | - [ ] 无未勾验收项遗漏<br>- [ ] 无残留 `localhost`、无未授权外发字段、无跨端契约漂移 | #7 |

### 全仓改全检查（施工完工前必核）
- [ ] 代码入口（`apps/api`、`apps/extension`、`apps/web`、`packages/core`、`packages/rules`）
- [ ] 配置（`apps/api/wrangler.toml`、`apps/extension/.env.production`、`apps/web/.env.production`）
- [ ] 测试（各包 `vitest` + `tests/e2e`）
- [ ] 深色 / 浅色（Popup / Guard / Options / Onboarding）
- [ ] 移动端 / 桌面端（Options 窄屏与官网）
- [ ] 其他入口；不改项（`@aegis/*` 内部包名、Stage B 付费开关）已写明理由
