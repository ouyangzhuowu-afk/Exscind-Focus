import type { CopyLocale } from "@aegis/core";
import { REPO_URL } from "../copy/types";
import { APP_VERSION, chromeStoreUrl, edgeStoreUrl } from "./release";

export interface BreadcrumbItem {
  readonly name: string;
  readonly path: string;
}

export function organizationSchema(origin: string, locale: CopyLocale) {
  const chrome = chromeStoreUrl();
  const sameAs = [REPO_URL, edgeStoreUrl(), ...(chrome ? [chrome] : [])];
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${origin}/#org`,
    name: "Exscind",
    ...(locale === "zh-CN" ? { alternateName: "剔刃" } : {}),
    url: `${origin}/`,
    logo: `${origin}/favicon.svg`,
    email: "support@exscind.app",
    sameAs,
  };
}

export function websiteSchema(origin: string, locale: CopyLocale) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${origin}/#website`,
    url: locale === "en-US" ? `${origin}/en/` : `${origin}/`,
    name: locale === "en-US" ? "Exscind" : "Exscind 剔刃",
    inLanguage: locale,
    publisher: { "@id": `${origin}/#org` },
  };
}

export function softwareAppSchema(
  origin: string,
  description: string,
  url: string,
  locale: CopyLocale,
) {
  const chrome = chromeStoreUrl();
  const edge = edgeStoreUrl();
  const isEn = locale === "en-US";
  const sameAs = [REPO_URL, edge, ...(chrome ? [chrome] : [])];

  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: isEn ? "Exscind" : "Exscind 剔刃",
    ...(isEn ? {} : { alternateName: "Exscind" }),
    applicationCategory: "BrowserApplication",
    operatingSystem: "Windows, macOS, Linux",
    browserRequirements: "Microsoft Edge, Google Chrome (Chromium Manifest V3)",
    softwareVersion: APP_VERSION,
    url,
    downloadUrl: chrome ?? edge,
    screenshot: `${origin}${isEn ? "/og-card-en.png" : "/og-card.png"}`,
    publisher: { "@id": `${origin}/#org` },
    sameAs,
    description,
    featureList: isEn
      ? [
          "Hide algorithmic feeds at document_start with zero flash across 10 platforms",
          "Supports YouTube, X, Reddit, Instagram, LinkedIn, TikTok, Bilibili, Zhihu, Xiaohongshu, and Douyin",
          "Redirects YouTube Shorts to the standard watch player and locks wheel skipping on TikTok, Reels, and Douyin",
          "Mindful Focus Lock with 50/150-character typed reflection and 60-second active-tab cooldown",
          "Local-first Intent Guard with optional BYOK and local Ollama semantic filtering",
          "Zero browsing history uploads and zero ad tracking",
        ]
      : [
          "document_start 首帧 0ms 无闪烁藏起 10 大平台首页推荐与热榜",
          "支持 B 站、YouTube、知乎、X、小红书、抖音、Reddit、Instagram、LinkedIn 与 TikTok",
          "YouTube Shorts 自动转普通播放页，抖音/TikTok/IG Reels 锁滚轮防误切并保留评论区",
          "写字冷静解锁专注锁（50/150 字亲手输入 + 60 秒激活窗口倒计时）",
          "本地意图防走神过滤（支持自有 AI Key / 本机 Ollama 语义扩展）",
          "所有设置与专注记录 100% 留在本机浏览器，不上传浏览历史",
        ],
    offers: isEn
      ? [
          { "@type": "Offer", name: "Free", price: "0", priceCurrency: "USD" },
          { "@type": "Offer", name: "Pro Annual", price: "24", priceCurrency: "USD" },
          { "@type": "Offer", name: "Pro V1.x Early-Bird Buyout", price: "39", priceCurrency: "USD" },
        ]
      : [
          { "@type": "Offer", name: "Free 基础版", price: "0", priceCurrency: "CNY" },
          { "@type": "Offer", name: "Pro 年付", price: "59", priceCurrency: "CNY" },
          { "@type": "Offer", name: "Pro V1.x 早鸟买断", price: "99", priceCurrency: "CNY" },
        ],
  };
}

export function faqSchema(items: readonly { readonly question: string; readonly answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function breadcrumbSchema(origin: string, items: readonly BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${origin}${item.path}`,
    })),
  };
}

export function articleSchema(opts: {
  readonly headline: string;
  readonly description: string;
  readonly url: string;
  readonly inLanguage: CopyLocale;
  readonly dateModified: string;
  readonly type?: "Article" | "TechArticle";
  readonly origin: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": opts.type ?? "Article",
    headline: opts.headline,
    description: opts.description,
    url: opts.url,
    inLanguage: opts.inLanguage,
    dateModified: opts.dateModified,
    author: { "@id": `${opts.origin}/#org` },
    publisher: { "@id": `${opts.origin}/#org` },
  };
}
