import type { ZhSeoPlatform } from "../lib/routes";
import type { PlatformSeoPageCopy } from "./enSeoPages";

export const ZH_SEO_PAGES: Record<ZhSeoPlatform, PlatformSeoPageCopy> = {
  bilibili: {
    locale: "zh-CN",
    platform: "bilibili",
    sandboxSite: "bilibili",
    slug: "/bilibili/",
    title: "B 站去首页推荐、热搜与连播弹窗 — Exscind Focus 剔刃",
    description:
      "打开 B 站瞬间在 document_start 首帧藏起首页推荐瀑布流、顶部轮播、视频侧栏推荐、热搜词与自动连播，完整保留搜索、已关注动态、收藏夹、稍后再看与倍速字幕。",
    eyebrow: "B 站纯净学习模式 · Chrome & Edge",
    h1Lead: "留住 B 站搜索与收藏，",
    h1Accent: "切掉首页猜你喜欢。",
    subtitle:
      "查教程打开 B 站总被首页推荐流和视频右侧相关推荐带偏？Exscind Focus 剔刃在页面渲染前 0ms 自动收起推荐与热搜，把顶栏搜索、动态时间线、收藏夹、分 P 选集与字幕倍速完整留给你。",
    answerFirst:
      "Exscind Focus 剔刃在 document_start（首帧渲染前 0ms）隐藏 B 站首页推荐流、顶部轮播、搜索框热搜词、视频页右侧相关推荐与播完自动连播，完整保留顶栏搜索、t.bilibili.com 已关注动态、收藏夹、稍后再看、历史记录、分 P/合集选集、倍速字幕与评论区，所有设置仅存本机。",
    badge: "覆盖 B 站等 10 大平台 · 首帧 0ms 无闪烁 · 100% 本地",
    tableEyebrow: "精准净化对照表",
    tableHeading: "B 站哪些内容会被藏起，哪些能力完整保留。",
    colZone: "页面区域",
    colDisappears: "首帧 0ms 自动藏起",
    colStays: "完整保留可正常使用",
    surfaces: [
      {
        zone: "B 站首页（/）",
        disappears: "推荐瀑布流、顶部大海报轮播、分区推荐、封面悬停预览与搜索框热搜占位词",
        stays: "顶栏搜索框、已关注动态、收藏夹、稍后再看、历史记录与创作中心投稿",
      },
      {
        zone: "视频播放页（/video/*）",
        disappears: "接下来播放、右侧相关推荐、直播/广告卡片、播完推荐弹窗与自动连播",
        stays: "播放器、倍速/字幕/清晰度、分 P 与合集选集、简介、UP 主主页、收藏与评论区",
      },
      {
        zone: "关注动态（t.bilibili.com）",
        disappears: "右栏热门话题与热搜榜单、无关推荐卡片与冗余红点",
        stays: "已关注 UP 主时间线、UP 主筛选、顶部导航与搜索",
      },
      {
        zone: "站内搜索（/search）",
        disappears: "下拉热搜、大家都在搜、侧边及底部无关推荐",
        stays: "搜索结果列表、综合/最新/播放排序、时长与分区筛选、翻页",
      },
      {
        zone: "导航与分区入口",
        disappears: "诱导点击的娱乐角标、番剧/直播推广小红点",
        stays: "直达搜索、关注动态、个人空间与收藏管理",
      },
    ],
    faqEyebrow: "B 站使用常见问题",
    faqHeading: "学习党与高频检索用户最常确认的 4 件事。",
    faqs: [
      {
        question: "为什么打开 B 站时推荐封面不会先闪出来再消失？",
        answer:
          "传统脚本往往等网页 DOM 加载完再隐藏节点，会造成肉眼可见的闪屏。Exscind Focus 在页面 document_start 阶段直接注入声明式隐藏样式，首帧绘制前推荐流就已经不可见。",
      },
      {
        question: "视频的合集、分 P 选集、字幕和笔记功能会受影响吗？",
        answer:
          "完全不受影响。我们只隐藏「接下来播放」与无关侧栏推荐，当前视频的分 P 列表、合集选集、倍速、AI 字幕、B 站笔记、点赞收藏和评论区全部保留。",
      },
      {
        question: "偶尔想逛一下原本的 B 站首页或热门怎么办？",
        answer:
          "点浏览器工具栏 Exscind Focus 图标底部的「暂停本页 15 分钟」，当前页面会立刻恢复原样，15 分钟倒计时结束后自动重新变干净，不用反复开关整个扩展。",
      },
      {
        question: "只用 B 站和知乎的话可以一直免费吗？",
        answer:
          "可以。新装免费赠送 7 天免绑卡全功能 Pro 试用；第 8 天自动回 Free 基础版，支持从 10 个平台中任选 2 站（例如 B 站 + 知乎）永久免费隐藏首页推荐。",
      },
    ],
    relatedLabel: "更多平台与对比指南",
    related: [
      { href: "/", label: "返回首页（10 站总览）" },
      { href: "/youtube/", label: "YouTube 去首页与 Shorts" },
      { href: "/zhihu/", label: "知乎去热榜与盐选广告" },
      { href: "/compare/userscripts/", label: "对比油猴脚本方案" },
      { href: "/docs/", label: "3 分钟上手与意图过滤手册" },
    ],
  },
  zhihu: {
    locale: "zh-CN",
    platform: "zhihu",
    sandboxSite: "zhihu",
    slug: "/zhihu/",
    title: "知乎去热榜、首页推荐流与盐选广告 — Exscind Focus 剔刃",
    description:
      "在知乎专注看问答与专栏：首帧藏起首页推荐流、知乎热榜、右栏盐选推广与文末导流弹窗，保留站内搜索、关注时间线、收藏夹、回答正文与评论。",
    eyebrow: "知乎干净阅读模式 · Chrome & Edge",
    h1Lead: "只看知乎搜索与高质量回答，",
    h1Accent: "藏起热榜和盐选推广。",
    subtitle:
      "本来从搜索引擎点进一个技术问题，结果被相关问题、知乎热榜和盐选推广拐进情绪对线？Exscind Focus 剔刃把知乎还原成清爽的知识检索与阅读工具。",
    answerFirst:
      "Exscind Focus 剔刃在 document_start 自动隐藏知乎首页推荐流、全站热榜（/hot）、右栏盐选推销与推荐关注、问答页相关问题/触底导流以及搜索热词，完整保留搜索、关注动态、收藏夹、回答/专栏正文目录与评论区。",
    badge: "覆盖 zhihu.com 与 zhuanlan.zhihu.com · 100% 本地",
    tableEyebrow: "精准净化对照表",
    tableHeading: "知乎哪些干扰会被藏起，哪些核心阅读区完整保留。",
    colZone: "页面区域",
    colDisappears: "首帧 0ms 自动藏起",
    colStays: "完整保留可正常使用",
    surfaces: [
      {
        zone: "知乎首页与热榜（/、/hot）",
        disappears: "首页信息流、知乎热榜及顶部入口、右栏盐选广告、推荐关注与搜索热词",
        stays: "顶部搜索框、关注时间线、个人收藏、主页及写回答/写文章入口",
      },
      {
        zone: "问答与专栏（/question/*、zhuanlan）",
        disappears: "相关问题、推荐阅读、更多推荐、触底无限加载的无关内容与悬浮导流弹窗",
        stays: "问题描述、回答或专栏完整正文、目录、排序、赞同、收藏、评论与作者主页",
      },
      {
        zone: "知乎搜索（/search）",
        disappears: "侧栏热搜、下拉推荐热词、信息流穿插广告与盐选推销卡片",
        stays: "搜索框、综合/回答/专栏切换、时间与排序筛选及匹配结果",
      },
      {
        zone: "登录与导流提示",
        disappears: "底部悬浮引流条与无关角标红点",
        stays: "正常的浏览阅读与目录跳转",
      },
      {
        zone: "配合意图过滤（v1.8）",
        disappears: "搜索结果中与当前任务无关的软广与情绪水帖自动折叠收纳",
        stays: "高契合回答打标高亮，折叠条可随时展开核对",
      },
    ],
    faqEyebrow: "知乎使用常见问题",
    faqHeading: "知乎高频检索用户最关心的问题。",
    faqs: [
      {
        question: "从 Google 或百度搜技术问题点进知乎回答，正文会被屏蔽吗？",
        answer:
          "不会。/question/* 与 zhuanlan.zhihu.com 页面会完整保留问题描述、回答正文、代码块、目录和评论，只清理右侧栏和底部的推荐跳转。",
      },
      {
        question: "知乎热榜和右侧盐选推广能彻底隐藏吗？",
        answer:
          "可以。无论是首页顶部导航里的热榜入口、/hot 页面本身，还是搜索栏与右侧栏里的热搜和盐选广告，都会在首帧被精准隐藏。",
      },
      {
        question: "我想看自己关注的答主更新怎么办？",
        answer:
          "首页隐藏推荐流后，顶栏与静默卡片会保留「关注」直达入口，点击即可查看你关注的答主和专栏更新，不混入热榜推荐。",
      },
      {
        question: "在知乎搜索时如何更进一步过滤掉培训广告和软文？",
        answer:
          "在 Exscind Focus 弹窗输入本次要查的任务方向（可选填排除词），开启防走神过滤即可；支持本地词库零延迟初筛，也支持接入本机 Ollama 或自有 API Key 做语义折叠。",
      },
    ],
    relatedLabel: "更多平台与对比指南",
    related: [
      { href: "/", label: "返回首页（10 站总览）" },
      { href: "/bilibili/", label: "B 站去首页推荐" },
      { href: "/xiaohongshu/", label: "小红书网页版净化" },
      { href: "/compare/website-blockers/", label: "为什么不整站屏蔽？" },
      { href: "/docs/", label: "v1.8 意图过滤使用说明" },
    ],
  },
  xiaohongshu: {
    locale: "zh-CN",
    platform: "xiaohongshu",
    sandboxSite: "xiaohongshu",
    slug: "/xiaohongshu/",
    title: "小红书网页版去发现推荐与直播广场，保留搜索与收藏 — Exscind Focus 剔刃",
    description:
      "把小红书网页版变成纯粹的攻略与笔记搜索库：藏起发现页瀑布流、分类推荐、RED 视频、直播广场与笔记下方相关推荐，保留搜索筛选、个人收藏、点赞与评论区。",
    eyebrow: "小红书网页版检索模式 · Chrome & Edge",
    h1Lead: "只用小红书搜攻略和翻收藏，",
    h1Accent: "关掉发现页瀑布流。",
    subtitle:
      "在电脑上用小红书查旅行攻略、软件教程或装修笔记，结果刚打开 /explore 就被满屏瀑布流吸引走？Exscind Focus 剔刃帮你把首页推荐收进幕后，保留干净搜索框与个人收藏夹。",
    answerFirst:
      "Exscind Focus 剔刃在小红书网页版（xiaohongshu.com）首帧隐藏发现页（/explore）推荐瀑布流、分类频道推荐、搜索热点词、RED 视频推荐流（/red_video）、直播广场（/livelist）与笔记下方相关推荐，同时完整保留站内搜索筛选、个人主页、收藏夹、点赞、消息通知、发布与笔记评论区。",
    badge: "覆盖 xiaohongshu.com 网页版 · 零账号读取",
    tableEyebrow: "精准净化对照表",
    tableHeading: "小红书网页版哪些区域藏起，哪些功能保留。",
    colZone: "页面区域",
    colDisappears: "首帧 0ms 自动藏起",
    colStays: "完整保留可正常使用",
    surfaces: [
      {
        zone: "发现页（/explore）",
        disappears: "推荐瀑布流、分类推荐栏、搜索框热点占位词与下拉热搜",
        stays: "顶部搜索框、个人主页、收藏与赞过、消息通知与创作服务平台",
      },
      {
        zone: "笔记详情（/explore/*）",
        disappears: "正文下方相关推荐、视频笔记播完自动切下一条",
        stays: "主图文或视频、完整正文、标签、评论区、收藏、点赞与作者主页",
      },
      {
        zone: "搜索结果（/search_result）",
        disappears: "猜你想搜、热点词条、商业推广与无关话题卡片",
        stays: "搜索结果列表、图文/视频筛选、最新/最热排序与匹配笔记",
      },
      {
        zone: "RED 与直播广场",
        disappears: "/red_video 推荐视频流与 /livelist 直播广场瀑布流",
        stays: "单场直播间本身不受影响，个人功能入口照常可用",
      },
      {
        zone: "发布与创作入口",
        disappears: "无关推广提示",
        stays: "发布笔记与创作服务平台入口",
      },
    ],
    faqEyebrow: "小红书网页版常见问题",
    faqHeading: "用电脑查小红书攻略时常问的问题。",
    faqs: [
      {
        question: "点开搜索出来的单篇图文或视频笔记，图片和评论区能正常看吗？",
        answer:
          "可以。笔记详情页的主图文/视频、正文标签、评论区、点赞收藏和作者主页全部保留，只藏起笔记下方的相关推荐与视频播完连播。",
      },
      {
        question: "搜索结果里的「全部 / 图文 / 视频」和排序筛选还能用吗？",
        answer:
          "全部保留。只有下拉热搜、「猜你想搜」和混入其中的商业推广卡片会被隐藏，正常搜索结果与筛选翻页不受任何影响。",
      },
      {
        question: "会读取我的小红书 Cookie 或登录信息吗？",
        answer:
          "绝不会。Exscind Focus 不读取 Cookie、不上传搜索词或收藏内容，所有隐藏规则完全在本地浏览器内运行。",
      },
      {
        question: "如果平时主要用电脑看小红书和 B 站，需要付费吗？",
        answer:
          "Free 基础版即可在 10 站中任选 2 站永久免费隐藏首页推荐（例如小红书 + B 站）；新装还自带 7 天免绑卡 Pro 试用体验全部细节场景净化。",
      },
    ],
    relatedLabel: "更多平台与对比指南",
    related: [
      { href: "/", label: "返回首页（10 站总览）" },
      { href: "/douyin/", label: "抖音网页版防滑切模式" },
      { href: "/bilibili/", label: "B 站去首页推荐" },
      { href: "/compare/", label: "去推荐工具方案对比" },
      { href: "/docs/", label: "完整使用指南" },
    ],
  },
  douyin: {
    locale: "zh-CN",
    platform: "douyin",
    sandboxSite: "douyin",
    slug: "/douyin/",
    title: "抖音网页版去精选推荐、锁滚轮防手滑切集，留住评论区 — Exscind Focus 剔刃",
    description:
      "在抖音网页版只看关注与搜索：首帧藏起精选/推荐流与热榜并静音后台视频，在关注、朋友、视频页与直播间锁定滚轮和上下方向键切集，同时保留评论区正常滚动。",
    eyebrow: "抖音网页版防滑切模式 · Chrome & Edge",
    h1Lead: "留住抖音搜索、关注与评论区，",
    h1Accent: "锁住手滑滚轮连刷。",
    subtitle:
      "电脑端看抖音最怕滚轮轻轻一划就滑去陌生推荐流？Exscind Focus 剔刃不仅藏起精选大厅并静音背景漏音，还专门对视频、关注、朋友和直播间锁定滚轮与方向键切集，同时 100% 放行评论区独立滚动。",
    answerFirst:
      "Exscind Focus 剔刃在抖音网页版（douyin.com / live.douyin.com）首帧隐藏精选、推荐、热榜、AI 抖音、短剧与小游戏入口并自动静音；在 /video/*、/follow、/friend 与直播间屏蔽鼠标滚轮和上下方向键切集，同时精准放行评论区与直播弹幕独立滚动（触底不穿透切视频）。",
    badge: "支持 douyin.com 与 live.douyin.com · 评论区可正常滚动",
    tableEyebrow: "精准净化对照表",
    tableHeading: "抖音网页版如何做到既防误滑连刷、又不影响看评论与查主页。",
    colZone: "页面区域",
    colDisappears: "首帧隐藏 / 媒体与按键防护",
    colStays: "完整保留可正常使用",
    surfaces: [
      {
        zone: "首页 / 精选 / 热榜（/、/jingxuan、/hot）",
        disappears: "推荐视频流、热榜、切集导流并自动静音（带 ?modal_id= 主动打开时除外）",
        stays: "顶部搜索框、左侧「关注」「朋友」「我的」直达入口",
      },
      {
        zone: "视频与图文（/video/*、/note/*）",
        disappears: "相关推荐、自动连播、广告卡，并锁定滚轮与方向键切集",
        stays: "主播放器与空格暂停控制、视频文案与评论区独立滚动",
      },
      {
        zone: "站内搜索（/search/*）",
        disappears: "搜索热榜、猜你想搜、商业广告与侧边推荐",
        stays: "顶部搜索框、筛选条件与精准搜索结果",
      },
      {
        zone: "关注 / 朋友 / 直播间",
        disappears: "频道/直播广场瀑布流；直播间防滚轮滑切其他直播间；下载 APP/充钻石提示",
        stays: "关注与朋友时间线、直播播放器与直播聊天弹幕区滚动",
      },
      {
        zone: "看同博主更多作品",
        disappears: "被动推荐下一条陌生人视频",
        stays: "点击博主头像进入个人主页自由挑选作品",
      },
    ],
    faqEyebrow: "抖音网页版常见问题",
    faqHeading: "开启抖音防滑切前最常确认的问题。",
    faqs: [
      {
        question: "锁住滚轮切集之后，视频下面的评论区还能正常上下滚动吗？",
        answer:
          "可以。Exscind Focus 仅拦截视频主画面上的上下滑切手势与方向键，评论区和直播弹幕列表内部可正常滚轮翻看，且翻到顶或底时不会穿透切走当前视频。",
      },
      {
        question: "打开抖音首页还会听到背景视频声音漏出来吗？",
        answer:
          "不会。在被隐藏的首页、精选或直播广场页面上，Exscind Focus 会同步执行后台媒体静音，确保页面视觉与听觉双安静；主动点开搜索结果或 ?modal_id= 视频时自动恢复声音。",
      },
      {
        question: "想看同一位博主的系列作品，怎么操作最方便？",
        answer:
          "直接在当前视频点击博主头像进入 TA 的主页作品列表，就可以按需挑选想看的单条视频，不会被算法硬塞陌生视频。",
      },
      {
        question: "如何开启抖音防误滑锁定和频道深度清理？",
        answer:
          "安装后前 7 天免绑卡 Pro 试用期默认全开；Pro（季卡/年付/1.x 买断）可长期解锁全部 10 站深度场景及抖音 / TikTok / Instagram Reels 防滑切。",
      },
    ],
    relatedLabel: "更多平台与对比指南",
    related: [
      { href: "/", label: "返回首页（10 站总览）" },
      { href: "/xiaohongshu/", label: "小红书网页版净化" },
      { href: "/bilibili/", label: "B 站去首页推荐" },
      { href: "/en/tiktok/", label: "TikTok Web Focus Guard (EN)" },
      { href: "/docs/", label: "查看完整操作手册" },
    ],
  },
  youtube: {
    locale: "zh-CN",
    platform: "youtube",
    sandboxSite: "youtube",
    slug: "/youtube/",
    title: "YouTube 去首页推荐、Shorts 转普通播放页与去侧栏 — Exscind Focus 剔刃",
    description:
      "用 YouTube 查技术课与公开课不走神：首帧藏起首页视频墙、Shorts 货架与观看页右侧推荐，自动把 /shorts/<id> 转为普通 /watch?v=<id> 播放页，完整保留搜索、订阅与字幕章节。",
    eyebrow: "YouTube 深度学习模式 · Chrome & Edge",
    h1Lead: "把 YouTube 留给教程与公开课，",
    h1Accent: "自动把 Shorts 换回普通播放器。",
    subtitle:
      "在 YouTube 查外文技术课或产品评测，最容易被首页推荐矩阵、Shorts 短视频架和片尾自动连播吸走注意力。Exscind Focus 剔刃帮你一打开就只留搜索、订阅和课程播放列表。",
    answerFirst:
      "Exscind Focus 剔刃在 YouTube 首帧隐藏首页推荐网格、分类标签、鼠标悬停预览、Shorts 入口与观看页右侧推荐/片尾连播，并自动将 /shorts/<id> 重定向至普通 /watch?v=<id> 播放器（支持拖拽进度条与章节），完整保留搜索、订阅动态、播放列表与 YouTube Studio。",
    badge: "支持 youtube.com · 自动去掉 Shorts 竖屏刷流",
    tableEyebrow: "精准净化对照表",
    tableHeading: "YouTube 哪些推荐会被藏起，哪些学习入口完整保留。",
    colZone: "页面区域",
    colDisappears: "首帧 0ms 自动藏起",
    colStays: "完整保留可正常使用",
    surfaces: [
      {
        zone: "YouTube 首页（/）",
        disappears: "推荐视频网格、Shorts 货架、推荐分类标签与悬停自动预览",
        stays: "顶部搜索框、已订阅频道（Subscriptions）、稍后观看与观看历史",
      },
      {
        zone: "Shorts（/shorts/*）",
        disappears: "左侧导航 Shorts 入口与竖屏上下切流容器",
        stays: "直接打开或站内点入均自动转到 /watch?v=<id> 普通横屏播放器",
      },
      {
        zone: "观看页（/watch）",
        disappears: "右侧相关推荐、片尾推荐卡片与自动连播倒计时",
        stays: "主播放器、进度条、双语字幕、时间轴章节、倍速与当前播放列表",
      },
      {
        zone: "站内搜索（/results）",
        disappears: "混排的 Shorts 推荐架、「为你推荐」与「其他人也在看」",
        stays: "精准搜索结果、筛选器与对应频道视频",
      },
      {
        zone: "订阅与频道主页",
        disappears: "Trending / Explore 与周边推广架",
        stays: "已订阅创作者更新、公开课播放列表与 YouTube Studio",
      },
    ],
    faqEyebrow: "YouTube 使用常见问题",
    faqHeading: "国内学习者用 YouTube 最常问的问题。",
    faqs: [
      {
        question: "别人发来的 YouTube Shorts 链接点开还能看吗？",
        answer:
          "能看，而且体验更好。Exscind Focus 会剥离追踪参数并自动把 /shorts/<id> 跳转到普通 /watch?v=<id> 播放页，可以自由拖进度条、调倍速，旁边也没有竖屏连刷队列。",
      },
      {
        question: "会影响看课程播放列表（Playlist）或视频时间轴章节吗？",
        answer:
          "不会。观看页的当前播放列表面板、视频简介里的时间戳章节、CC 字幕和画质/倍速控制全部原样保留。",
      },
      {
        question: "相比只管 YouTube 的单站插件（如 Unhook），Exscind Focus 有什么优势？",
        answer:
          "如果平时还会上 B 站、知乎、X 或 Reddit，Exscind Focus 用一套 8KB 级超轻首帧引擎同时搞定中英文 10 大平台，并且自带专注锁和防走神任务护航，不用装五六个冲突插件。",
      },
      {
        question: "Free 免费版能在 YouTube 上长期用吗？",
        answer:
          "可以。装好自带 7 天全功能 Pro 体验，第 8 天后可以在 Free 版中任选 2 站（如 YouTube + B 站）永久免费隐藏首页推荐。",
      },
    ],
    relatedLabel: "更多平台与对比指南",
    related: [
      { href: "/", label: "返回首页（10 站总览）" },
      { href: "/en/youtube/", label: "YouTube Focus Guide (English)" },
      { href: "/bilibili/", label: "B 站去首页推荐" },
      { href: "/en/compare/unhook/", label: "Exscind Focus vs Unhook (EN)" },
      { href: "/docs/", label: "3 分钟上手与意图过滤" },
    ],
  },
};
