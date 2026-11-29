import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "store-kit", "screenshots");
fs.mkdirSync(outDir, { recursive: true });

const BLADE_SVG = `
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <path d="M3.5 4H19.6L18.07 7.4H6.8V10.3H16.77L15.24 13.7H6.8V16.6H13.93L12.4 20H3.5V4Z" fill="currentColor"/>
  <path d="M19.17 10.3H20.5V13.7H17.64L19.17 10.3Z" fill="currentColor" fill-opacity="0.35"/>
  <path d="M16.33 16.6H20.5V20H14.8L16.33 16.6Z" fill="currentColor" fill-opacity="0.35"/>
</svg>`;

const SEARCH_SVG = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`;
const LOCK_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;

const SITE_BRANDS = [
  { id: "bilibili", zh: "B 站", en: "Bilibili", color: "#fb7299", bg: "rgba(251,114,153,0.14)", border: "rgba(251,114,153,0.45)", keepsZh: "留搜索与关注", keepsEn: "Search & Following", icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M7.5 4.5 10 7m6.5-2.5L14 7M5 7h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 12v2m6-2v2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>` },
  { id: "youtube", zh: "YouTube", en: "YouTube", color: "#ff5e57", bg: "rgba(255,59,48,0.14)", border: "rgba(255,59,48,0.45)", keepsZh: "Shorts 转横屏", keepsEn: "Shorts → Watch", icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none"><rect x="2.5" y="5.5" width="19" height="13" rx="3.5" stroke="currentColor" stroke-width="1.8"/><path d="m10 9.2 5 2.8-5 2.8V9.2Z" fill="currentColor"/></svg>` },
  { id: "zhihu", zh: "知乎", en: "Zhihu", color: "#60a5fa", bg: "rgba(59,130,246,0.14)", border: "rgba(59,130,246,0.45)", keepsZh: "藏推荐与热榜", keepsEn: "Search & Answers", icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M5 6h6M4 11h8M8 6v5c0 3.5-1.5 6-4 7.5M8.5 13.5l3 3M14 6.5h6v11h-6v-11Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>` },
  { id: "x", zh: "X", en: "X", color: "#f4f4f5", bg: "rgba(255,255,255,0.10)", border: "rgba(255,255,255,0.28)", keepsZh: "留关注时间线", keepsEn: "Following & Search", icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M4.5 4.5h3.8l4.2 5.7 5-5.7H20l-6.2 7.1L20.2 19.5h-3.8l-4.5-6.1-5.3 6.1H4.1l6.5-7.4-6.1-7.6Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>` },
  { id: "xiaohongshu", zh: "小红书", en: "Xiaohongshu", color: "#ff4d67", bg: "rgba(255,36,66,0.14)", border: "rgba(255,36,66,0.45)", keepsZh: "留搜索与收藏", keepsEn: "Search & Saved", icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none"><rect x="3.5" y="4.5" width="17" height="15" rx="4" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 9.5v5M12 8.5v7M15.5 9.5v5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>` },
  { id: "douyin", zh: "抖音", en: "Douyin", color: "#2eece6", bg: "rgba(46,236,230,0.12)", border: "rgba(46,236,230,0.45)", keepsZh: "锁滚轮留评论", keepsEn: "Wheel-lock + Comments", icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M14 5v10.2a3.8 3.8 0 1 1-3.2-3.75" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 5c.6 2.3 2.3 3.9 4.8 4.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>` },
  { id: "reddit", zh: "Reddit", en: "Reddit", color: "#ff6a3d", bg: "rgba(255,106,61,0.14)", border: "rgba(255,106,61,0.45)", keepsZh: "留已加入社区", keepsEn: "Subreddits & Search", icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="13.5" r="7" stroke="currentColor" stroke-width="1.7"/><path d="M12 6.5 13.5 3.5l3.5.8M9.5 13h.01M14.5 13h.01M9.5 16c1.4 1 3.6 1 5 0" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>` },
  { id: "instagram", zh: "Instagram", en: "Instagram", color: "#f45c92", bg: "rgba(244,92,146,0.14)", border: "rgba(244,92,146,0.45)", keepsZh: "留私信与搜索", keepsEn: "DMs & Search", icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="16" height="16" rx="4.5" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="12" r="3.5" stroke="currentColor" stroke-width="1.7"/><circle cx="16.8" cy="7.2" r="0.9" fill="currentColor"/></svg>` },
  { id: "linkedin", zh: "LinkedIn", en: "LinkedIn", color: "#3b9ee8", bg: "rgba(59,158,232,0.14)", border: "rgba(59,158,232,0.45)", keepsZh: "留职位与消息", keepsEn: "Jobs & Messaging", icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="16" height="16" rx="3" stroke="currentColor" stroke-width="1.7"/><path d="M8.5 10.5v5M8.5 8v.5M11.5 15.5v-5m0 1.5c0-1.1.9-1.8 2-1.8s2 .7 2 2v3.3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>` },
  { id: "tiktok", zh: "TikTok", en: "TikTok", color: "#ff4d73", bg: "rgba(255,77,115,0.14)", border: "rgba(255,77,115,0.45)", keepsZh: "藏推荐留关注", keepsEn: "Following & Comments", icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M13.5 4.5v10.4a3.6 3.6 0 1 1-3-3.55" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.5 4.5c.8 2.2 2.4 3.7 4.7 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>` },
];

function shell({ lang, brandLabel, chipLabel, headline, subline, body }) {
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="UTF-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1280px;
    height: 800px;
    overflow: hidden;
    background: #050506;
    color: #f4f4f5;
    font-family: "Inter", "Segoe UI", "Microsoft YaHei UI", "PingFang SC", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .canvas {
    position: relative;
    width: 1280px;
    height: 800px;
    padding: 44px 56px 48px;
    display: flex;
    flex-direction: column;
    gap: 28px;
    background:
      radial-gradient(70% 50% at 50% 0%, rgba(16, 185, 129, 0.08), transparent 65%),
      radial-gradient(50% 40% at 85% 95%, rgba(255, 255, 255, 0.03), transparent 70%),
      #050506;
  }
  .topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .brand {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-size: 16px;
    font-weight: 600;
    letter-spacing: 0.06em;
    color: #f4f4f5;
  }
  .brand-sub {
    color: #a1a1aa;
    font-weight: 500;
    letter-spacing: 0.02em;
  }
  .pill-tag {
    padding: 6px 14px;
    border-radius: 999px;
    border: 1px solid rgba(255,255,255,0.12);
    background: rgba(255,255,255,0.04);
    font-family: "JetBrains Mono", "Consolas", monospace;
    font-size: 12px;
    letter-spacing: 0.08em;
    color: #a1a1aa;
  }
  .hero-copy {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .headline {
    font-size: 42px;
    line-height: 1.16;
    font-weight: 700;
    letter-spacing: -0.025em;
    color: #ffffff;
  }
  .subline {
    font-size: 19px;
    line-height: 1.45;
    color: #a1a1aa;
    font-weight: 400;
  }
  .stage {
    flex: 1;
    min-height: 0;
    display: flex;
    gap: 24px;
  }
  .card {
    background: #0b0b0e;
    border: 1px solid rgba(255,255,255,0.10);
    border-radius: 18px;
    box-shadow: 0 24px 60px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.05);
  }
  .mono {
    font-family: "JetBrains Mono", "Cascadia Mono", "Consolas", monospace;
    font-variant-numeric: tabular-nums;
  }
  .badge-green {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 11px;
    border-radius: 999px;
    background: rgba(16,185,129,0.12);
    border: 1px solid rgba(16,185,129,0.34);
    color: #34d399;
    font-size: 13px;
    font-weight: 600;
  }
  .badge-amber {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 11px;
    border-radius: 999px;
    background: rgba(245,158,11,0.12);
    border: 1px solid rgba(245,158,11,0.34);
    color: #fbbf24;
    font-size: 13px;
    font-weight: 600;
  }
  .badge-red {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 11px;
    border-radius: 999px;
    background: rgba(239,68,68,0.12);
    border: 1px solid rgba(239,68,68,0.34);
    color: #f87171;
    font-size: 13px;
    font-weight: 600;
  }
</style>
</head>
<body>
  <div class="canvas">
    <div class="topbar">
      <div class="brand">${BLADE_SVG}<span>EXSCIND</span><span class="brand-sub">${brandLabel}</span></div>
      <div class="pill-tag">${chipLabel}</div>
    </div>
    <div class="hero-copy">
      <h1 class="headline">${headline}</h1>
      <p class="subline">${subline}</p>
    </div>
    <div class="stage">${body}</div>
  </div>
</body>
</html>`;
}

function shot01(zh) {
  const cards = zh
    ? [
        { tag: "热播推荐", title: "30 分钟刷完这 8 个离谱热梗...", meta: "连播 · 214万播放" },
        { tag: "猜你喜欢", title: "深夜停不下来的鬼畜合集", meta: "自动连播 · 89万" },
        { tag: "全站热榜", title: "今日吃瓜榜 #1：最新反转来了", meta: "热搜 · 实时飙升" },
        { tag: "短视频流", title: "再看一条就去写论文（第19条）", meta: "无限下滑 · 推荐" },
      ]
    : [
        { tag: "Trending", title: "I Tried Every Viral Gadget For 24 Hours", meta: "Autoplay · 3.1M views" },
        { tag: "Shorts", title: "10-Second Clips You Can't Stop Watching", meta: "Endless Shelf · Hot" },
        { tag: "Up Next", title: "Drama Recap #14: Everything Changed", meta: "Recommended · Live" },
        { tag: "Home Feed", title: "Just One More Video Before Work (No. 18)", meta: "Algorithmic Feed" },
      ];

  const body = `
    <div class="card" style="width:100%; display:grid; grid-template-columns: 1fr 2px 1.12fr; overflow:hidden; position:relative;">
      <!-- BEFORE -->
      <div style="padding:24px 26px; background:linear-gradient(180deg, rgba(239,68,68,0.05), rgba(11,11,14,0.95)); display:flex; flex-direction:column; gap:14px;">
        <div style="display:flex; align-items:center; justify-content:space-between;">
          <span class="badge-red">${zh ? "开启前 · 满屏诱惑封面" : "BEFORE · FEED TRAP"}</span>
          <span style="font-size:13px; color:#71717a;">${zh ? "本来只查 1 个教程 → 刷掉 2 小时" : "Came for 1 tutorial → lost 2 hours"}</span>
        </div>
        <div style="height:40px; border-radius:10px; border:1px solid rgba(255,255,255,0.08); background:#131318; display:flex; align-items:center; justify-content:space-between; padding:0 14px; font-size:13px; color:#71717a;">
          <span>${zh ? "大家都在搜：某明星最新热搜..." : "Trending search: viral drama today..."}</span>
          <span style="color:#f87171; font-size:12px;">${zh ? "热搜占位" : "Bait"}</span>
        </div>
        <div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:12px; flex:1;">
          ${cards
            .map(
              (c, idx) => `
            <div style="border-radius:12px; border:1px solid rgba(239,68,68,0.22); background:#141419; padding:12px; display:flex; flex-direction:column; justify-content:space-between; opacity:${idx > 1 ? 0.78 : 0.92};">
              <div style="height:68px; border-radius:8px; background:linear-gradient(135deg, rgba(239,68,68,0.22), rgba(245,158,11,0.14)); display:flex; align-items:flex-start; justify-content:flex-start; padding:8px;">
                <span style="font-size:11px; font-weight:600; color:#fca5a5; background:rgba(0,0,0,0.55); padding:2px 7px; border-radius:6px;">${c.tag}</span>
              </div>
              <div style="margin-top:8px;">
                <div style="font-size:13px; font-weight:600; color:#d4d4d8; line-height:1.35;">${c.title}</div>
                <div style="font-size:11.5px; color:#71717a; margin-top:4px;">${c.meta}</div>
              </div>
            </div>`,
            )
            .join("")}
        </div>
      </div>

      <!-- SPLIT BLADE -->
      <div style="background:linear-gradient(180deg, rgba(16,185,129,0.25), #10b981 50%, rgba(16,185,129,0.25)); position:relative;">
        <div style="position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); width:36px; height:36px; border-radius:999px; background:#10b981; color:#050506; display:flex; align-items:center; justify-content:center; box-shadow:0 0 24px rgba(16,185,129,0.6);">
          ${BLADE_SVG}
        </div>
      </div>

      <!-- AFTER -->
      <div style="padding:24px 30px; background:linear-gradient(180deg, rgba(16,185,129,0.06), #09090c 55%); display:flex; flex-direction:column; justify-content:space-between;">
        <div style="display:flex; align-items:center; justify-content:space-between;">
          <span class="badge-green">${zh ? "开启后 · 打开即干净" : "AFTER · CALM FROM LOAD"}</span>
          <span class="mono" style="font-size:12.5px; color:#34d399;">${zh ? "已收起 24 处推荐" : "24 distractions hidden"}</span>
        </div>

        <div style="display:flex; flex-direction:column; gap:18px; margin:auto 0;">
          <div style="height:54px; border-radius:14px; border:1px solid rgba(16,185,129,0.45); background:#111316; display:flex; align-items:center; justify-content:space-between; padding:0 18px; box-shadow:0 0 0 4px rgba(16,185,129,0.08);">
            <span style="display:inline-flex; align-items:center; gap:10px; font-size:16px; color:#f4f4f5; font-weight:500;">${SEARCH_SVG}<span>${zh ? "直接搜课程、UP主或报错关键词..." : "Search tutorials, channels, or docs..."}</span></span>
            <span style="padding:6px 14px; border-radius:9px; background:#10b981; color:#050506; font-size:13px; font-weight:700;">${zh ? "搜索" : "Search"}</span>
          </div>

          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            ${(zh
              ? ["关注动态", "我的收藏夹", "分 P 课程合集", "稍后再看"]
              : ["Subscriptions", "Watch Later", "Saved Playlists", "History"]
            )
              .map(
                (label) =>
                  `<div style="padding:9px 15px; border-radius:10px; border:1px solid rgba(255,255,255,0.12); background:#121318; font-size:13.5px; font-weight:600; color:#e4e4e7;">✓ ${label}</div>`,
              )
              .join("")}
          </div>

          <div style="border-radius:14px; border:1px dashed rgba(255,255,255,0.14); background:rgba(255,255,255,0.02); padding:22px 24px; text-align:center;">
            <div style="font-size:15px; font-weight:600; color:#f4f4f5;">${zh ? "首页瀑布流、热榜与右侧连播已收起" : "Home feed, trending shelf & autoplay are tucked away"}</div>
            <div style="font-size:13px; color:#a1a1aa; margin-top:6px;">${zh ? "需要逛逛原首页？弹窗一键临时放行 15 分钟" : "Need the regular homepage briefly? Pause any page for 15 min in one click"}</div>
          </div>
        </div>

        <div style="display:flex; align-items:center; justify-content:space-between; padding-top:12px; border-top:1px solid rgba(255,255,255,0.08); font-size:13px; color:#a1a1aa;">
          <span>${zh ? "适用站点：B 站 · YouTube · 知乎 · 小红书 等" : "Works on YouTube · Reddit · X · LinkedIn & more"}</span>
          <span style="color:#34d399; font-weight:600;">${zh ? "搜索框 100% 可用" : "Search 100% intact"}</span>
        </div>
      </div>
    </div>`;

  return shell({
    lang: zh ? "zh-CN" : "en",
    brandLabel: zh ? "· 剔刃" : "",
    chipLabel: zh ? "前后对比" : "BEFORE / AFTER",
    headline: zh ? "不封网站，只藏起刷屏推荐" : "Hide the feed. Keep the search.",
    subline: zh
      ? "打开 B 站查教程不再被首页推荐拖走，搜索框、关注动态与收藏夹全部留着"
      : "Open YouTube or Reddit for one tutorial without losing two hours to the home feed",
    body,
  });
}

function shot02(zh) {
  const body = `
    <div style="width:100%; display:grid; grid-template-columns: 1.25fr 0.95fr; gap:24px;">
      <!-- LEFT ESSAY SHEET -->
      <div class="card" style="padding:28px 30px; display:flex; flex-direction:column; justify-content:space-between;">
        <div>
          <div style="display:flex; align-items:center; justify-content:space-between;">
            <span class="badge-amber">${zh ? "专注锁生效中 · 提前解锁需写理由" : "FOCUS LOCK ACTIVE · TYPED UNLOCK"}</span>
            <span style="font-size:12.5px; color:#f59e0b; font-weight:600;">${zh ? "已禁用复制粘贴" : "Paste disabled"}</span>
          </div>
          <h2 style="margin-top:14px; font-size:22px; font-weight:700;">${zh ? "为什么现在需要提前关闭专注锁？" : "Why do you need to unlock Focus Lock early?"}</h2>
          <p style="margin-top:6px; font-size:14px; color:#a1a1aa;">${zh ? "请亲手敲下至少 50 字说明，重复凑字不算数。" : "Hand-type at least 50 characters explaining what you genuinely need."}</p>
        </div>

        <div style="border:1px solid rgba(255,255,255,0.16); border-radius:14px; background:#050506; overflow:hidden;">
          <div style="height:4px; background:#18181b;">
            <div style="width:78%; height:100%; background:#10b981;"></div>
          </div>
          <div style="padding:20px; min-height:175px; font-size:17px; line-height:1.75; color:#f4f4f5;">
            ${
              zh
                ? "我确实需要临时解开一下页面，只是为了查刚才收藏的那节数据库索引教程，看完这一节就把网页关掉继续写报告，不会去刷首页……"
                : "I only need to unlock briefly to check the saved database indexing video for my sprint review, and I will close the tab right after watching it..."
            }<span style="display:inline-block; width:2px; height:20px; background:#10b981; vertical-align:middle; margin-left:2px;"></span>
          </div>
          <div style="padding:12px 18px; border-top:1px solid rgba(255,255,255,0.08); background:#101014; display:flex; align-items:center; justify-content:space-between; font-size:13px;">
            <span style="color:#a1a1aa;">${zh ? "已过滤重复水字 · 必须真人手打" : "Repeated characters filtered"}</span>
            <span class="mono" style="color:#34d399; font-weight:700;">${zh ? "39 / 50 字" : "42 / 50 chars"}</span>
          </div>
        </div>
      </div>

      <!-- RIGHT COOLDOWN RING -->
      <div class="card" style="padding:28px 30px; display:flex; flex-direction:column; align-items:center; justify-content:space-between; text-align:center;">
        <div style="width:100%; display:flex; align-items:center; justify-content:space-between;">
          <span style="font-size:14px; font-weight:600; color:#e4e4e7;">${zh ? "第 2 道刹车：冷静期倒计时" : "Step 2: Calm Cooldown"}</span>
          <span class="mono" style="font-size:12px; color:#a1a1aa;">60s</span>
        </div>

        <div style="position:relative; width:196px; height:196px; display:flex; align-items:center; justify-content:center;">
          <svg width="196" height="196" viewBox="0 0 196 196">
            <circle cx="98" cy="98" r="84" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="10"/>
            <circle cx="98" cy="98" r="84" fill="none" stroke="#10b981" stroke-width="10" stroke-linecap="round"
              stroke-dasharray="528" stroke-dashoffset="110" transform="rotate(-90 98 98)"/>
          </svg>
          <div style="position:absolute; display:flex; flex-direction:column; align-items:center; gap:4px;">
            <span class="mono" style="font-size:40px; font-weight:700; color:#ffffff;">00:48</span>
            <span style="font-size:12.5px; color:#34d399;">${zh ? "仅前台倒计时" : "Active tab only"}</span>
          </div>
        </div>

        <div style="width:100%; display:flex; flex-direction:column; gap:10px;">
          <div style="padding:12px 16px; border-radius:12px; background:#ffffff; color:#050506; font-size:14.5px; font-weight:700;">
            ${zh ? "算了，回到刚才在做的事" : "Never mind, return to my task"}
          </div>
          <div style="font-size:13px; color:#a1a1aa;">
            ${zh ? "切去别的窗口会暂停计时 · 绝大多数冲动在 1 分钟内消退" : "Timer pauses if you switch away · most urges fade within 60s"}
          </div>
        </div>
      </div>
    </div>`;

  return shell({
    lang: zh ? "zh-CN" : "en",
    brandLabel: zh ? "· 剔刃" : "",
    chipLabel: zh ? "50 字 + 60 秒摩擦" : "MINDFUL FRICTION",
    headline: zh ? "想提前解锁？先写 50 字等 1 分钟" : "Unlock early? Write 50 chars + wait 60s.",
    subline: zh
      ? "不靠一刀死锁逼你卸载插件，而是用恰当的写字冷静期挡住顺手关掉的冲动"
      : "Instead of rigid lockouts you end up deleting, add just enough friction to pause impulse clicks",
    body,
  });
}

function shot03(zh) {
  const episodes = zh
    ? ["P1 课程导论与环境配置", "P2 核心原理拆解（当前）", "P3 常见错题实战演练", "P4 课后笔记与总结"]
    : ["01 · Setup & Fundamentals", "02 · Core Mental Model (Now)", "03 · Live Walkthrough", "04 · Recap & Checklist"];

  const comments = zh
    ? [
        { user: "考研复习中", text: "12:40 讲的那个推导太清楚了，直接记在笔记本里！" },
        { user: "前端练习生", text: "感谢整理分 P，终于不用在一堆推荐里翻来翻去了。" },
      ]
    : [
        { user: "Alex_Dev", text: "The diagram at 12:40 finally made this concept click. Thank you!" },
        { user: "StudyWithMe", text: "Clean chapters and zero sidebar distractions while taking notes." },
      ];

  const body = `
    <div class="card" style="width:100%; padding:24px; display:grid; grid-template-columns: 1.55fr 0.75fr; gap:22px;">
      <!-- LEFT VIDEO + CHAPTERS + COMMENTS -->
      <div style="display:flex; flex-direction:column; gap:14px;">
        <div style="height:240px; border-radius:14px; background:linear-gradient(135deg, #16181f, #0d1514); border:1px solid rgba(255,255,255,0.10); padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
          <div style="display:flex; align-items:center; justify-content:space-between;">
            <span class="badge-green">${zh ? "学习观看页 · 无侧边干扰" : "WATCH PAGE · ZERO SIDEBAR NOISE"}</span>
            <span class="mono" style="font-size:12.5px; color:#d4d4d8;">1080P · 1.5x · CC</span>
          </div>
          <div>
            <div style="font-size:22px; font-weight:700; color:#ffffff;">${zh ? "第 02 讲：高数重难点系统梳理（2026 完整版）" : "Lecture 02: Deep Focus Study Workflow & Core Patterns"}</div>
            <div style="margin-top:14px; height:6px; border-radius:999px; background:rgba(255,255,255,0.12); overflow:hidden;">
              <div style="width:46%; height:100%; background:#10b981;"></div>
            </div>
            <div style="margin-top:8px; display:flex; justify-content:space-between; font-size:12px; color:#a1a1aa;" class="mono">
              <span>12:40 / 27:35</span>
              <span>${zh ? "倍速 · 字幕 · 收藏全部可用" : "Speed · Captions · Save intact"}</span>
            </div>
          </div>
        </div>

        <div style="display:flex; gap:10px;">
          ${episodes
            .map(
              (ep, i) => `
            <div style="flex:1; padding:10px 12px; border-radius:10px; border:1px solid ${i === 1 ? "rgba(16,185,129,0.45)" : "rgba(255,255,255,0.10)"}; background:${i === 1 ? "rgba(16,185,129,0.12)" : "#121217"}; font-size:12.5px; font-weight:${i === 1 ? 600 : 500}; color:${i === 1 ? "#34d399" : "#d4d4d8"};">
              ${ep}
            </div>`,
            )
            .join("")}
        </div>

        <div style="border-radius:12px; border:1px solid rgba(255,255,255,0.08); background:#111115; padding:14px 16px; display:flex; flex-direction:column; gap:10px;">
          <div style="font-size:13px; font-weight:600; color:#e4e4e7;">${zh ? "评论区正常阅读（支持独立滚动）" : "Comments stay readable & scrollable"}</div>
          ${comments
            .map(
              (c) => `
            <div style="font-size:13px; color:#a1a1aa; display:flex; gap:8px;">
              <span style="color:#f4f4f5; font-weight:600; white-space:nowrap;">${c.user}:</span>
              <span>${c.text}</span>
            </div>`,
            )
            .join("")}
        </div>
      </div>

      <!-- RIGHT COLLAPSED SIDEBAR -->
      <div style="border-radius:14px; border:1px dashed rgba(255,255,255,0.14); background:rgba(255,255,255,0.02); padding:24px; display:flex; flex-direction:column; justify-content:space-between; align-items:center; text-align:center;">
        <span class="badge-green">${zh ? "右侧栏已收起" : "SIDEBAR HIDDEN"}</span>
        <div style="display:flex; flex-direction:column; gap:12px; align-items:center;">
          <div style="width:52px; height:52px; border-radius:999px; background:rgba(16,185,129,0.12); border:1px solid rgba(16,185,129,0.3); color:#34d399; display:flex; align-items:center; justify-content:center;">
            ${BLADE_SVG}
          </div>
          <div style="font-size:17px; font-weight:700; color:#f4f4f5;">${zh ? "“接下来播放”与猜你喜欢已隐藏" : "Up Next & Recommended Wall Hidden"}</div>
          <div style="font-size:13.5px; line-height:1.55; color:#a1a1aa;">${zh ? "看完当前课程直接结束，不会被旁边 20 个诱饵视频带走。" : "Finish the tutorial you opened without 20 algorithmic thumbnails competing for your click."}</div>
        </div>
        <div style="width:100%; padding:12px; border-radius:10px; background:#121317; border:1px solid rgba(255,255,255,0.08); font-size:12.5px; color:#a1a1aa;">
          ${zh ? "✓ 自动连播弹窗已关闭" : "✓ End-screen autoplay blocked"}
        </div>
      </div>
    </div>`;

  return shell({
    lang: zh ? "zh-CN" : "en",
    brandLabel: zh ? "· 剔刃" : "",
    chipLabel: zh ? "正常功能全保留" : "USEFUL PARTS INTACT",
    headline: zh ? "查教程、看收藏、刷评论全不影响" : "Tutorials, playlists & comments stay intact.",
    subline: zh
      ? "只藏掉右侧“猜你喜欢”和自动连播，分 P 合集、倍速字幕与评论区照常可用"
      : "Hide distracting sidebars and autoplay while keeping chapters, playback controls, and comments",
    body,
  });
}

function shot04(zh) {
  const ordered = zh
    ? SITE_BRANDS
    : [
        SITE_BRANDS[1], SITE_BRANDS[3], SITE_BRANDS[6], SITE_BRANDS[7], SITE_BRANDS[8],
        SITE_BRANDS[9], SITE_BRANDS[0], SITE_BRANDS[2], SITE_BRANDS[4], SITE_BRANDS[5],
      ];

  const body = `
    <div style="width:100%; display:flex; flex-direction:column; gap:18px;">
      <div style="display:grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap:14px;">
        ${ordered
          .map(
            (s) => `
          <div style="padding:18px 18px; border-radius:14px; border:1px solid ${s.border}; background:${s.bg}; display:flex; flex-direction:column; gap:10px;">
            <div style="display:flex; align-items:center; justify-content:space-between; color:${s.color};">
              <span style="display:inline-flex; align-items:center; gap:8px; font-size:16px; font-weight:700;">
                ${s.icon}<span>${zh ? s.zh : s.en}</span>
              </span>
              <span style="width:7px; height:7px; border-radius:999px; background:${s.color};"></span>
            </div>
            <div style="font-size:13px; color:#d4d4d8;">${zh ? s.keepsZh : s.keepsEn}</div>
          </div>`,
          )
          .join("")}
      </div>

      <div style="display:grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap:18px; flex:1;">
        <div class="card" style="padding:22px 26px; display:flex; flex-direction:column; justify-content:space-between;">
          <div style="display:flex; align-items:center; justify-content:space-between;">
            <span style="font-size:17px; font-weight:700; color:#ffffff;">${zh ? "YouTube Shorts 自动转普通播放器" : "YouTube Shorts → Normal Watch Player"}</span>
            <span class="badge-green">${zh ? "告别竖屏连刷" : "NO SHORTS LOOP"}</span>
          </div>
          <div style="display:flex; align-items:center; gap:12px; font-size:14px;" class="mono">
            <span style="padding:8px 12px; border-radius:8px; background:rgba(239,68,68,0.12); color:#fca5a5;">youtube.com/shorts/abc</span>
            <span style="color:#34d399;">→</span>
            <span style="padding:8px 12px; border-radius:8px; background:rgba(16,185,129,0.14); color:#34d399;">youtube.com/watch?v=abc</span>
          </div>
          <div style="font-size:13.5px; color:#a1a1aa;">${zh ? "支持直接拖进度条、倍速与章节跳转，不会滑进下一个短视频。" : "Scrub the timeline, pick chapters, and watch without infinite vertical swiping."}</div>
        </div>

        <div class="card" style="padding:22px 26px; display:flex; flex-direction:column; justify-content:space-between;">
          <div style="display:flex; align-items:center; justify-content:space-between;">
            <span style="font-size:17px; font-weight:700; color:#ffffff;">${zh ? "抖音 / TikTok / IG 锁滚轮切集" : "TikTok / Reels / Douyin Wheel Lock"}</span>
            <span class="badge-green">${zh ? "评论区照常滑" : "COMMENTS INTACT"}</span>
          </div>
          <div style="font-size:14.5px; color:#e4e4e7; line-height:1.55;">
            ${zh ? "锁住视频区鼠标滚轮和方向键防手滑切下一条，同时 100% 放行评论区独立滚动。" : "Locks mouse-wheel & arrow-key skipping on short videos while letting comment threads scroll smoothly."}
          </div>
          <div style="font-size:13.5px; color:#34d399; font-weight:600;">${zh ? "✓ 页面加载首帧生效，打开不闪屏" : "✓ Applied at document_start with zero visual flash"}</div>
        </div>
      </div>
    </div>`;

  return shell({
    lang: zh ? "zh-CN" : "en",
    brandLabel: zh ? "· 剔刃" : "",
    chipLabel: zh ? "10 大桌面平台" : "10 PLATFORMS",
    headline: zh ? "B 站、YouTube、知乎、抖音等 10 站通用" : "10 major platforms, clean from first paint.",
    subline: zh
      ? "一套轻量规则同时守住学习和娱乐高频网站，还顺手防住 Shorts 与短视频手滑连刷"
      : "One clean extension across 10 social & video sites—with Shorts redirect and wheel-lock built in",
    body,
  });
}

function shot05(zh) {
  const body = `
    <div style="width:100%; display:grid; grid-template-columns: 0.92fr 1.18fr; gap:24px;">
      <!-- LEFT POPUP MOCK -->
      <div class="card" style="padding:24px 26px; display:flex; flex-direction:column; justify-content:space-between;">
        <div style="display:flex; align-items:center; justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:8px; font-size:14px; font-weight:700;">${BLADE_SVG}<span class="mono">EXSCIND</span></div>
          <span class="badge-green">${zh ? "专注保护中" : "ACTIVE"}</span>
        </div>

        <div style="padding:16px; border-radius:12px; border:1px solid rgba(255,255,255,0.08); background:#111115; display:flex; flex-direction:column; gap:10px;">
          <div style="display:flex; justify-content:space-between; font-size:13px;">
            <span style="font-weight:600;">${zh ? "推荐清理开关" : "Feed Cleanup"}</span>
            <span class="mono" style="color:#34d399;">${zh ? "今日藏起 184 处" : "184 hidden today"}</span>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${(zh ? ["B 站", "知乎", "YouTube", "小红书"] : ["YouTube", "Reddit", "X", "LinkedIn"])
              .map(
                (n, i) =>
                  `<span style="padding:5px 11px; border-radius:999px; font-size:12px; font-weight:600; border:1px solid ${i < 2 ? "rgba(16,185,129,0.45)" : "rgba(255,255,255,0.12)"}; background:${i < 2 ? "rgba(16,185,129,0.12)" : "#18181b"}; color:${i < 2 ? "#34d399" : "#d4d4d8"};">${n}</span>`,
              )
              .join("")}
          </div>
        </div>

        <div style="padding:16px; border-radius:12px; border:1px solid rgba(255,255,255,0.10); background:#111115; display:flex; flex-direction:column; gap:12px;">
          <div style="font-size:14px; font-weight:700;">${zh ? "一键开启专注锁" : "Start Focus Lock"}</div>
          <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:8px;">
            ${["15m", "25m", "45m", "60m"]
              .map(
                (m) =>
                  `<div class="mono" style="height:36px; border-radius:8px; border:1px solid ${m === "25m" ? "rgba(255,255,255,0.4)" : "rgba(255,255,255,0.10)"}; background:${m === "25m" ? "rgba(255,255,255,0.12)" : "#18181b"}; display:flex; align-items:center; justify-content:center; font-size:13px; font-weight:600; color:${m === "25m" ? "#fff" : "#a1a1aa"};">${m}</div>`,
              )
              .join("")}
          </div>
          <div style="height:40px; border-radius:999px; background:#ffffff; color:#050506; display:flex; align-items:center; justify-content:center; gap:7px; font-size:14px; font-weight:700;">
            ${LOCK_SVG}<span>${zh ? "开启 25 分钟专注锁" : "Lock Cleanup for 25m"}</span>
          </div>
        </div>
      </div>

      <!-- RIGHT SCHEDULES -->
      <div class="card" style="padding:26px 28px; display:flex; flex-direction:column; justify-content:space-between;">
        <div>
          <span class="badge-green">${zh ? "自动化专注护航" : "WEEKLY & NIGHTLY SCHEDULES"}</span>
          <h2 style="margin-top:12px; font-size:21px; font-weight:700;">${zh ? "到点自动锁，不用每天靠意志力记着开" : "Auto-lock on schedule so willpower isn't needed"}</h2>
          <p style="margin-top:6px; font-size:14px; color:#a1a1aa;">${zh ? "锁定期内无法在弹窗关闭任何已保护站点，也不会被“暂停 15 分钟”破功。" : "Cleanup stays locked during scheduled hours—no quick pause button to give in to."}</p>
        </div>

        <div style="display:flex; flex-direction:column; gap:12px;">
          <div style="padding:18px 20px; border-radius:14px; border:1px solid rgba(16,185,129,0.4); background:rgba(16,185,129,0.08); display:flex; align-items:center; justify-content:space-between;">
            <div>
              <div style="font-size:16px; font-weight:700; color:#ffffff;">${zh ? "工作日深度学习时段" : "Weekday Deep Work Block"}</div>
              <div class="mono" style="font-size:13.5px; color:#a1a1aa; margin-top:4px;">${zh ? "周一至周五 · 09:30 – 12:00" : "Mon–Fri · 09:30 – 12:00"}</div>
            </div>
            <span class="badge-green">${zh ? "生效中" : "Active Now"}</span>
          </div>

          <div style="padding:18px 20px; border-radius:14px; border:1px solid rgba(255,255,255,0.12); background:#111115; display:flex; align-items:center; justify-content:space-between;">
            <div>
              <div style="font-size:16px; font-weight:700; color:#ffffff;">${zh ? "每晚防熬夜自动锁定" : "Late-Night Sleep Guard"}</div>
              <div class="mono" style="font-size:13.5px; color:#a1a1aa; margin-top:4px;">${zh ? "每日 · 23:00 – 07:00" : "Every night · 23:00 – 07:00"}</div>
            </div>
            <span style="font-size:13px; color:#34d399; font-weight:600;">${zh ? "已启用" : "Enabled"}</span>
          </div>
        </div>

        <div style="font-size:13px; color:#a1a1aa; padding-top:10px; border-top:1px solid rgba(255,255,255,0.08);">
          ${zh ? "提示：开启「允许在无痕模式下运行」后，开隐身窗口也无法绕过专注锁。" : "Tip: Enable Incognito access in extension details to close the private-tab loophole."}
        </div>
      </div>
    </div>`;

  return shell({
    lang: zh ? "zh-CN" : "en",
    brandLabel: zh ? "· 剔刃" : "",
    chipLabel: zh ? "一键锁定与自动排期" : "QUICK LOCK & SCHEDULES",
    headline: zh ? "一键锁 25 分钟，或每晚到点自动护航" : "One-click 25m lock & nightly schedules.",
    subline: zh
      ? "把“等会再学”变成此刻按下锁定，也能设好每晚 23:00 自动拦住睡前刷视频"
      : "Lock distractions before a study session or schedule quiet hours so late-night scrolling never starts",
    body,
  });
}

function shot06(zh) {
  const bars = [42, 65, 50, 82, 68, 74, 95];
  const days = zh ? ["一", "二", "三", "四", "五", "六", "今"] : ["M", "T", "W", "T", "F", "S", "Today"];

  const body = `
    <div style="width:100%; display:grid; grid-template-columns: 1.08fr 0.92fr; gap:24px;">
      <!-- LEFT LEDGER -->
      <div class="card" style="padding:26px 28px; display:flex; flex-direction:column; justify-content:space-between;">
        <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:12px;">
          <div style="padding:16px; border-radius:12px; border:1px solid rgba(255,255,255,0.08); background:#111115;">
            <div style="font-size:12.5px; color:#a1a1aa;">${zh ? "7 天专注时长" : "7d Focus Time"}</div>
            <div class="mono" style="font-size:28px; font-weight:700; margin-top:6px;">415 <span style="font-size:13px; color:#a1a1aa;">${zh ? "分" : "min"}</span></div>
          </div>
          <div style="padding:16px; border-radius:12px; border:1px solid rgba(255,255,255,0.08); background:#111115;">
            <div style="font-size:12.5px; color:#a1a1aa;">${zh ? "克制冲动解锁" : "Urges Resisted"}</div>
            <div class="mono" style="font-size:28px; font-weight:700; margin-top:6px; color:#34d399;">14 <span style="font-size:13px; color:#a1a1aa;">${zh ? "次" : "times"}</span></div>
          </div>
          <div style="padding:16px; border-radius:12px; border:1px solid rgba(255,255,255,0.08); background:#111115;">
            <div style="font-size:12.5px; color:#a1a1aa;">${zh ? "连续护航" : "Focus Streak"}</div>
            <div class="mono" style="font-size:28px; font-weight:700; margin-top:6px;">6 <span style="font-size:13px; color:#a1a1aa;">${zh ? "天" : "days"}</span></div>
          </div>
        </div>

        <div style="padding:18px 20px; border-radius:14px; border:1px solid rgba(255,255,255,0.08); background:#111115; display:flex; flex-direction:column; gap:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="font-size:14px; font-weight:600;">${zh ? "近 7 天本地专注记录" : "Last 7 Days Local Ledger"}</span>
            <span class="mono" style="font-size:12px; color:#34d399;">${zh ? "JSON / CSV 随时导出" : "Export JSON / CSV"}</span>
          </div>
          <div style="display:grid; grid-template-columns:repeat(7, 1fr); gap:12px; height:140px; align-items:end;">
            ${bars
              .map(
                (h, idx) => `
              <div style="display:flex; flex-direction:column; align-items:center; gap:6px; height:100%; justify-content:flex-end;">
                <div style="width:100%; height:${h}%; border-radius:8px; background:${idx === 6 ? "#10b981" : "rgba(255,255,255,0.22)"};"></div>
                <span style="font-size:12px; color:${idx === 6 ? "#fff" : "#a1a1aa"}; font-weight:${idx === 6 ? 700 : 500};">${days[idx]}</span>
              </div>`,
              )
              .join("")}
          </div>
        </div>
      </div>

      <!-- RIGHT FREE + PRIVACY PROMISE -->
      <div class="card" style="padding:26px 28px; display:flex; flex-direction:column; justify-content:space-between;">
        <div>
          <span class="badge-green">${zh ? "透明定价 · 100% 本地隐私" : "FAIR FREE TIER · LOCAL PRIVACY"}</span>
          <h2 style="margin-top:12px; font-size:21px; font-weight:700;">${zh ? "免费版足够日常，隐私一字节也不上传" : "Generous free tier & zero browsing uploads"}</h2>
        </div>

        <div style="display:flex; flex-direction:column; gap:11px;">
          ${(zh
            ? [
                ["免费版永久任选 2 个网站", "¥0 · 不绑卡"],
                ["新安装赠送 7 天全部 10 站完整体验", "免注册"],
                ["浏览历史与账号 Cookie", "永不读取"],
                ["50 字解锁理由与专注时长记录", "仅存本机"],
              ]
            : [
                ["Pick any 2 sites free forever", "$0 · No card"],
                ["7-day full 10-site trial on install", "No signup"],
                ["Browsing history & site cookies", "Never read"],
                ["Typed reflections & focus stats", "100% local"],
              ]
          )
            .map(
              ([k, v]) => `
            <div style="padding:13px 16px; border-radius:11px; border:1px solid rgba(255,255,255,0.09); background:#111115; display:flex; align-items:center; justify-content:space-between; font-size:14px;">
              <span style="color:#e4e4e7; font-weight:500;">${k}</span>
              <span style="color:#34d399; font-weight:700;">${v}</span>
            </div>`,
            )
            .join("")}
        </div>

        <div style="font-size:13px; color:#a1a1aa;">
          ${zh ? "仅在主用 B 站和知乎？装好选定 2 站即可永久免费使用。" : "Mostly use YouTube & Reddit? Free covers your top 2 platforms forever."}
        </div>
      </div>
    </div>`;

  return shell({
    lang: zh ? "zh-CN" : "en",
    brandLabel: zh ? "· 剔刃" : "",
    chipLabel: zh ? "免费边界与本地隐私" : "FREE TIER & PRIVACY",
    headline: zh ? "永久免费选 2 站 · 零浏览记录上传" : "2 sites free forever · 100% local privacy.",
    subline: zh
      ? "不用注册账号、不绑卡，新装赠 7 天全部 10 站体验，所有专注记录仅保存在当前浏览器"
      : "No account or credit card required. 7-day full trial included; history and notes never leave your device",
    body,
  });
}

const backdropPath = path.join(root, "store-kit", "assets", "cover-backdrop.jpg");
const BACKDROP_DATA_URI = fs.existsSync(backdropPath)
  ? `data:image/jpeg;base64,${fs.readFileSync(backdropPath).toString("base64")}`
  : "";

function brandEmblemSvg(size) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="ex-tile-bg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#192124"/>
        <stop offset="55%" stop-color="#0b0e11"/>
        <stop offset="100%" stop-color="#050708"/>
      </linearGradient>
      <linearGradient id="ex-tile-rim" x1="4" y1="2" x2="60" y2="62" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="rgba(52,211,153,0.72)"/>
        <stop offset="45%" stop-color="rgba(255,255,255,0.22)"/>
        <stop offset="100%" stop-color="rgba(16,185,129,0.42)"/>
      </linearGradient>
      <linearGradient id="ex-blade-cut" x1="34" y1="14" x2="48" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#6ee7b7"/>
        <stop offset="100%" stop-color="#10b981"/>
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="60" height="60" rx="15" fill="url(#ex-tile-bg)" stroke="url(#ex-tile-rim)" stroke-width="1.6"/>
    <rect x="5" y="5" width="54" height="54" rx="12" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
    <g transform="translate(13 13) scale(1.58)">
      <path d="M3.5 4H19.6L18.07 7.4H6.8V10.3H16.77L15.24 13.7H6.8V16.6H13.93L12.4 20H3.5V4Z" fill="#f4f4f5"/>
      <path d="M19.17 10.3H20.5V13.7H17.64L19.17 10.3Z" fill="url(#ex-blade-cut)" fill-opacity="0.72"/>
      <path d="M16.33 16.6H20.5V20H14.8L16.33 16.6Z" fill="url(#ex-blade-cut)" fill-opacity="0.72"/>
    </g>
    <path d="M44.5 13L31 51" stroke="url(#ex-blade-cut)" stroke-width="1.7" stroke-linecap="round" stroke-opacity="0.85"/>
  </svg>`;
}

function promoTile440x280() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 440px;
    height: 280px;
    overflow: hidden;
    background: #05090b;
    color: #ffffff;
    font-family: "Inter", "Segoe UI", system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .tile {
    position: relative;
    width: 440px;
    height: 280px;
    padding: 32px 34px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background:
      linear-gradient(108deg, rgba(5, 9, 11, 0.90) 0%, rgba(5, 9, 11, 0.72) 56%, rgba(5, 9, 11, 0.24) 100%),
      url("${BACKDROP_DATA_URI}") center/cover no-repeat;
  }
  .emblem-wrap {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .emblem-shadow {
    display: inline-flex;
    filter: drop-shadow(0 12px 24px rgba(0, 0, 0, 0.65)) drop-shadow(0 0 18px rgba(16, 185, 129, 0.22));
  }
  .wordmark-col {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .wordmark {
    font-size: 28px;
    font-weight: 800;
    letter-spacing: 0.14em;
    color: #ffffff;
    line-height: 1;
  }
  .kicker {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #34d399;
  }
  .copy-block {
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-width: 376px;
  }
  .tagline {
    font-size: 25px;
    line-height: 1.18;
    font-weight: 700;
    letter-spacing: -0.025em;
    color: #ffffff;
    text-shadow: 0 2px 14px rgba(0, 0, 0, 0.55);
  }
  .sub {
    font-size: 12.5px;
    line-height: 1.4;
    color: #d4d4d8;
    font-weight: 500;
  }
</style>
</head>
<body>
  <div class="tile">
    <div class="emblem-wrap">
      <div class="emblem-shadow">${brandEmblemSvg(60)}</div>
      <div class="wordmark-col">
        <div class="wordmark">EXSCIND</div>
        <div class="kicker">Feed Cleaner · Focus Lock</div>
      </div>
    </div>
    <div class="copy-block">
      <div class="tagline">Hide the feed.<br/>Keep the search.</div>
      <div class="sub">YouTube &amp; Reddit without the feed · 60s focus lock.</div>
    </div>
  </div>
</body>
</html>`;
}

function marqueePromo1400x560() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1400px;
    height: 560px;
    overflow: hidden;
    background: #05090b;
    color: #ffffff;
    font-family: "Inter", "Segoe UI", system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .marquee {
    position: relative;
    width: 1400px;
    height: 560px;
    padding: 58px 72px;
    display: grid;
    grid-template-columns: 1.12fr 0.88fr;
    align-items: center;
    gap: 48px;
    background:
      linear-gradient(100deg, rgba(5, 9, 11, 0.94) 0%, rgba(5, 9, 11, 0.78) 52%, rgba(5, 9, 11, 0.28) 100%),
      url("${BACKDROP_DATA_URI}") center/cover no-repeat;
  }
  .left {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
  .brand-row {
    display: inline-flex;
    align-items: center;
    gap: 18px;
  }
  .emblem-shadow {
    display: inline-flex;
    filter: drop-shadow(0 18px 34px rgba(0, 0, 0, 0.72)) drop-shadow(0 0 24px rgba(16, 185, 129, 0.24));
  }
  .wordmark {
    font-size: 40px;
    font-weight: 800;
    letter-spacing: 0.16em;
    color: #ffffff;
    line-height: 1;
  }
  .brand-sub {
    margin-top: 6px;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #34d399;
  }
  .title {
    font-size: 52px;
    line-height: 1.1;
    font-weight: 800;
    letter-spacing: -0.03em;
    color: #ffffff;
    text-shadow: 0 4px 20px rgba(0, 0, 0, 0.6);
  }
  .desc {
    font-size: 20px;
    line-height: 1.45;
    color: #d4d4d8;
    max-width: 560px;
  }
  .trust {
    display: inline-flex;
    align-items: center;
    gap: 14px;
    font-size: 14px;
    font-weight: 600;
    color: #a1a1aa;
  }
  .trust-dot {
    width: 6px;
    height: 6px;
    border-radius: 999px;
    background: #10b981;
  }
  .right-card {
    background: rgba(10, 14, 17, 0.84);
    backdrop-filter: blur(18px);
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 22px;
    padding: 28px 30px;
    box-shadow: 0 32px 72px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.08);
    display: flex;
    flex-direction: column;
    gap: 18px;
  }
  .card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .pill-ok {
    padding: 5px 12px;
    border-radius: 999px;
    background: rgba(16, 185, 129, 0.15);
    border: 1px solid rgba(16, 185, 129, 0.4);
    color: #34d399;
    font-size: 12.5px;
    font-weight: 700;
  }
  .search-mock {
    height: 50px;
    border-radius: 12px;
    border: 1px solid rgba(16, 185, 129, 0.45);
    background: rgba(5, 7, 9, 0.88);
    padding: 0 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 15px;
    color: #f4f4f5;
  }
  .lock-preview {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 18px;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.08);
  }
  .mono {
    font-family: "JetBrains Mono", "Consolas", monospace;
    font-variant-numeric: tabular-nums;
  }
</style>
</head>
<body>
  <div class="marquee">
    <div class="left">
      <div class="brand-row">
        <div class="emblem-shadow">${brandEmblemSvg(80)}</div>
        <div>
          <div class="wordmark">EXSCIND</div>
          <div class="brand-sub">Clean Feed · Mindful Focus Lock</div>
        </div>
      </div>
      <div class="title">Hide the feed.<br/>Keep the search.</div>
      <div class="desc">Keep YouTube, Reddit &amp; X useful without losing hours to feeds—backed by a 50-char + 60s unlock friction.</div>
      <div class="trust">
        <span>2 sites free forever</span>
        <span class="trust-dot"></span>
        <span>7-day full 10-site trial</span>
        <span class="trust-dot"></span>
        <span>100% local privacy</span>
      </div>
    </div>

    <div class="right-card">
      <div class="card-head">
        <span style="font-size:14px; font-weight:700; color:#f4f4f5;">Calmer Browsing Active</span>
        <span class="pill-ok">Feeds Hidden</span>
      </div>
      <div class="search-mock">
        <span style="display:inline-flex; align-items:center; gap:10px;">${SEARCH_SVG}<span>Search tutorials, docs, or subscriptions...</span></span>
        <span style="padding:5px 12px; border-radius:8px; background:#10b981; color:#050506; font-size:12.5px; font-weight:700;">Search</span>
      </div>
      <div class="lock-preview">
        <div>
          <div style="font-size:14px; font-weight:700; color:#ffffff;">Mindful Focus Lock</div>
          <div style="font-size:12.5px; color:#a1a1aa; margin-top:3px;">Early unlock asks for 50 typed chars + 60s wait</div>
        </div>
        <div class="mono" style="padding:8px 13px; border-radius:10px; background:rgba(16,185,129,0.14); border:1px solid rgba(16,185,129,0.35); color:#34d399; font-size:18px; font-weight:700;">00:48</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

const JOBS = [
  { file: "zh-01-before-after.png", width: 1280, height: 800, html: shot01(true) },
  { file: "zh-02-focus-lock.png", width: 1280, height: 800, html: shot02(true) },
  { file: "zh-03-keep-useful.png", width: 1280, height: 800, html: shot03(true) },
  { file: "zh-04-ten-platforms.png", width: 1280, height: 800, html: shot04(true) },
  { file: "zh-05-quick-lock-schedule.png", width: 1280, height: 800, html: shot05(true) },
  { file: "zh-06-free-privacy.png", width: 1280, height: 800, html: shot06(true) },
  { file: "en-01-before-after.png", width: 1280, height: 800, html: shot01(false) },
  { file: "en-02-focus-lock.png", width: 1280, height: 800, html: shot02(false) },
  { file: "en-03-keep-useful.png", width: 1280, height: 800, html: shot03(false) },
  { file: "en-04-ten-platforms.png", width: 1280, height: 800, html: shot04(false) },
  { file: "en-05-quick-lock-schedule.png", width: 1280, height: 800, html: shot05(false) },
  { file: "en-06-free-privacy.png", width: 1280, height: 800, html: shot06(false) },
  { file: "promo-tile-440x280.png", width: 440, height: 280, html: promoTile440x280() },
  { file: "marquee-promo-1400x560.png", width: 1400, height: 560, html: marqueePromo1400x560() },
];

const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  for (const job of JOBS) {
    await page.setViewportSize({ width: job.width, height: job.height });
    await page.setContent(job.html, { waitUntil: "load" });
    await page.screenshot({ path: path.join(outDir, job.file) });
    console.log("wrote", path.join("store-kit/screenshots", job.file));
  }
} finally {
  await browser.close();
}
