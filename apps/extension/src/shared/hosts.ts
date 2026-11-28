/**
 * Declarative host permissions for the ten preset sites.
 * X is matched on both x.com and twitter.com. API and pages hosts stay out.
 */
export const PRESET_SITE_HOSTS = [
  "*://*.bilibili.com/*",
  "*://bilibili.com/*",
  "*://*.youtube.com/*",
  "*://youtube.com/*",
  "*://*.zhihu.com/*",
  "*://zhihu.com/*",
  "*://*.x.com/*",
  "*://x.com/*",
  "*://*.twitter.com/*",
  "*://twitter.com/*",
  "*://*.xiaohongshu.com/*",
  "*://xiaohongshu.com/*",
  "*://*.douyin.com/*",
  "*://douyin.com/*",
  "*://*.reddit.com/*",
  "*://reddit.com/*",
  "*://*.instagram.com/*",
  "*://instagram.com/*",
  "*://*.linkedin.com/*",
  "*://linkedin.com/*",
  "*://*.tiktok.com/*",
  "*://tiktok.com/*",
] as const;

/** @deprecated Use PRESET_SITE_HOSTS. */
export const FIVE_SITE_HOSTS = PRESET_SITE_HOSTS;
