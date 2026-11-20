import type { SiteId } from "@aegis/core";

export interface SyncMirror {
  purificationEnabled: boolean;
  enabledSites: SiteId[];
  pauses: readonly { host: string; path: string; untilMs: number }[];
}

export const MIRROR_STORAGE_KEY = "aegis.mirror";

export const ALL_SITES: readonly SiteId[] = [
  "bilibili",
  "youtube",
  "zhihu",
  "x",
  "xiaohongshu",
];

export function defaultMirror(): SyncMirror {
  return {
    purificationEnabled: true,
    enabledSites: [...ALL_SITES],
    pauses: [],
  };
}

export function readMirror(storage: Pick<Storage, "getItem">): SyncMirror {
  const fallback = defaultMirror();
  try {
    const parsed = JSON.parse(storage.getItem(MIRROR_STORAGE_KEY) ?? "") as SyncMirror;
    if (!parsed || !Array.isArray(parsed.enabledSites)) return fallback;
    return {
      purificationEnabled: parsed.purificationEnabled !== false,
      enabledSites: parsed.enabledSites,
      pauses: Array.isArray(parsed.pauses) ? parsed.pauses : [],
    };
  } catch {
    return fallback;
  }
}

export function writeMirror(storage: Pick<Storage, "setItem">, mirror: SyncMirror): void {
  storage.setItem(MIRROR_STORAGE_KEY, JSON.stringify(mirror));
}
