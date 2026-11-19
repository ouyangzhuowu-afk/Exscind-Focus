import type { SiteId } from "@aegis/core";

export const presetSiteOrder = [
  "bilibili",
  "youtube",
  "zhihu",
  "x",
  "xiaohongshu",
] as const satisfies readonly SiteId[];
