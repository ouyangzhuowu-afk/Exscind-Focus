/**
 * Declarative host permissions for the five V1 sites.
 * X is matched on both x.com and twitter.com. API and pages hosts stay out.
 */
export const FIVE_SITE_HOSTS = [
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
] as const;
