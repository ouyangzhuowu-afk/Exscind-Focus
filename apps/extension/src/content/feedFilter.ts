import { matchesCardExclusion, type SiteId } from "@aegis/core";

const FEED_ATTR = "data-exscind-feed-card";
const CARD_KEY_ATTR = "data-exscind-post-key";
const SEARCH_ATTR = "data-exscind-card-filtered";

const IG_SPONSORED = new Set([
  "sponsored",
  "paid partnership",
  "赞助内容",
  "广告",
  "合作推广",
  "publicité",
  "anzeige",
  "patrocinado",
  "publicidad",
]);

const IG_SUGGESTED = new Set([
  "suggested for you",
  "suggested posts",
  "suggestions for you",
  "为你推荐",
  "推荐给你",
  "猜你喜欢",
  "基于你的兴趣推荐",
]);

const LI_PROMOTED = new Set([
  "promoted",
  "推广",
  "赞助内容",
  "sponsored",
  "anzeige",
  "publicité",
  "promocionado",
]);

const LI_NON_PROFILE_PATH = /^\/(?:explore|reels?|direct|accounts|stories|p|tv|tags|locations)\b/i;

function normText(raw: string | null | undefined): string {
  return (raw ?? "").replace(/\s+/g, " ").trim();
}

function silenceHiddenMedia(root: ParentNode): void {
  root.querySelectorAll<HTMLMediaElement>("video, audio").forEach((media) => {
    try {
      media.muted = true;
      if (!media.paused) media.pause();
    } catch {
      // Ignore detached or restricted media elements.
    }
  });
}

function precedes(boundary: Element, node: Node): boolean {
  return Boolean(boundary.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_PRECEDING);
}

function scanShortChromeLabels(post: Element, boundary: Element | null, startAfter?: Element | null): string[] {
  const doc = post.ownerDocument;
  const walker = doc.createTreeWalker(post, NodeFilter.SHOW_TEXT);
  const labels: string[] = [];
  let node: Node | null;
  let scanned = 0;
  while ((node = walker.nextNode()) && scanned < 48) {
    scanned += 1;
    if (boundary && !precedes(boundary, node)) break;
    if (startAfter && !(startAfter.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING)) {
      continue;
    }
    const parent = node.parentElement;
    if (!parent || parent.closest("a, button, [role='button'], figure, blockquote")) continue;
    const text = normText(node.nodeValue).toLowerCase();
    if (text && text.length <= 40) labels.push(text);
  }
  return labels;
}

function igAuthorPath(post: Element): string {
  for (const link of post.querySelectorAll("a[href^='/']")) {
    const href = link.getAttribute("href") ?? "";
    if (IG_NON_PROFILE_RE.test(href)) continue;
    const match = /^\/([A-Za-z0-9._]+)\/$/.exec(href);
    if (match?.[1]) return match[1];
  }
  return "?";
}

const IG_NON_PROFILE_RE = LI_NON_PROFILE_PATH;

function igPostKey(post: Element): string {
  const link = post.querySelector("a[href^='/p/'], a[href^='/reel/']")?.getAttribute("href") ?? "?";
  const time = post.querySelector("time[datetime]")?.getAttribute("datetime") ?? "?";
  return `${link}|${igAuthorPath(post)}|${time}`;
}

function classifyInstagramPost(post: Element): "keep" | "hide" {
  const boundary = post.querySelector("section");
  if (!boundary) return "keep";
  const labels = scanShortChromeLabels(post, boundary);
  if (labels.some((text) => IG_SPONSORED.has(text) || IG_SUGGESTED.has(text))) {
    return "hide";
  }
  return "keep";
}

function liIdentities(post: Element): Element[] {
  const found: Element[] = [];
  const seen = new Set<string>();
  post.querySelectorAll("[aria-label*='Verified'], [aria-label*='1st'], [aria-label*='2nd'], [aria-label*='3rd'], [aria-label*='profile'], [aria-label*='个人档案']").forEach((el) => {
    const tag = el.tagName.toLowerCase();
    if (tag === "svg" || tag === "img" || el.closest("figure")) return;
    const label = normText(el.getAttribute("aria-label"));
    if (!label || seen.has(label)) return;
    seen.add(label);
    found.push(el);
  });
  return found;
}

function liHeaderBoundary(post: Element, identities: readonly Element[]): Element | null {
  const body = post.querySelector(
    ".feed-shared-update-v2__description, .update-components-text, [data-testid='expandable-text-box']",
  );
  const nested = identities.length > 1 ? (identities[1] ?? null) : null;
  if (!body) return nested;
  if (!nested) return body;
  return precedes(nested, body) ? nested : body;
}

function liAuthorName(identities: readonly Element[]): string {
  const first = identities[0];
  if (!first) return "";
  let label = normText(first.getAttribute("aria-label")).split(",")[0] ?? "";
  let prev = "";
  while (prev !== label) {
    prev = label;
    label = label
      .replace(/\s*•?\s*(?:1st|2nd|3rd\+?)\s*$/i, "")
      .replace(/\s+(?:verified|premium|profile)\s*$/i, "")
      .trim();
  }
  return label;
}

function liHasFollowButton(post: Element, boundary: Element | null, identity: Element | null, authorName: string): boolean {
  if (!boundary || !identity) return false;
  for (const ctrl of post.querySelectorAll("button, a")) {
    if (!precedes(boundary, ctrl)) break;
    if (!(identity.compareDocumentPosition(ctrl) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
    if ((ctrl as HTMLButtonElement).disabled || ctrl.getAttribute("aria-disabled") === "true") continue;
    const aria = normText(ctrl.getAttribute("aria-label"));
    const text = normText(ctrl.textContent);
    if (
      (authorName && (aria === `Follow ${authorName}` || aria === `Invite ${authorName} to connect`)) ||
      /^follow$/i.test(text) ||
      /^关注$/.test(text) ||
      /^connect$/i.test(text)
    ) {
      return true;
    }
  }
  return false;
}

function liIsRendered(post: Element): boolean {
  return Boolean(
    post.querySelector("a[href*='/in/'], a[href*='/company/']") &&
      (post.querySelector("button[aria-label*='Like'], button[aria-label*='React'], button[aria-label*='赞'], svg[id='thumbs-up-outline-small']") ||
        post.querySelector(".feed-shared-social-action-bar, .social-details-social-counts")),
  );
}

function liPostKey(post: Element): string {
  const compKey = post.getAttribute("componentkey") ?? "";
  const href = post.querySelector("a[href*='/in/'], a[href*='/company/']")?.getAttribute("href")?.split("?")[0] ?? "?";
  const body = normText(
    post.querySelector(".feed-shared-update-v2__description, .update-components-text, [data-testid='expandable-text-box']")
      ?.textContent,
  ).slice(0, 60);
  return `${compKey}|${href}|${body}`;
}

function classifyLinkedInPost(post: Element): "keep" | "hide" | "pending" {
  const identities = liIdentities(post);
  const firstIdentity = identities[0] ?? null;
  const boundary = liHeaderBoundary(post, identities);
  const labels = scanShortChromeLabels(post, boundary, firstIdentity);
  if (labels.some((text) => LI_PROMOTED.has(text))) {
    return "hide";
  }
  if (!liIsRendered(post)) return "pending";

  const identityLabel = normText(firstIdentity?.getAttribute("aria-label"));
  const isFirstDegree = /(?:^|\s|•)1st(?:\s|$)/i.test(identityLabel);
  const isFollowing = Boolean(
    boundary &&
      [...post.querySelectorAll("button, a")].some(
        (ctrl) =>
          precedes(boundary, ctrl) &&
          /^(?:Following|Unfollow|已关注|取消关注)(?:\s|$)/i.test(normText(ctrl.getAttribute("aria-label") || ctrl.textContent)),
      ),
  );
  if (isFirstDegree || isFollowing) return "keep";

  if (liHasFollowButton(post, boundary, firstIdentity, liAuthorName(identities))) {
    return "hide";
  }
  return "keep";
}

function collectLinkedInPosts(doc: Document): Element[] {
  const seen = new Set<Element>();
  const out: Element[] = [];
  for (const el of doc.querySelectorAll(
    "main.scaffold-layout__main div.feed-shared-update-v2, main.scaffold-layout__main div[data-finite-scroll-hotkey-context='FEED'] > div, [data-testid='mainFeed'] [componentkey]",
  )) {
    if (el.parentElement?.closest("div.feed-shared-update-v2, [componentkey]")) continue;
    if (seen.has(el)) continue;
    seen.add(el);
    out.push(el);
  }
  return out;
}

function clearFeedMarkers(doc: Document): void {
  doc.querySelectorAll(`[${FEED_ATTR}], [${CARD_KEY_ATTR}]`).forEach((el) => {
    el.removeAttribute(FEED_ATTR);
    el.removeAttribute(CARD_KEY_ATTR);
  });
}

export function syncFeedFilter(doc: Document, site: SiteId | "", route: string, active: boolean, catHome: boolean): void {
  if (!active || !catHome || (route !== "instagram.home" && route !== "linkedin.home")) {
    clearFeedMarkers(doc);
    return;
  }

  if (site === "instagram" && route === "instagram.home") {
    const posts = [...doc.querySelectorAll("main[role='main'] article")].filter(
      (post) => !post.parentElement?.closest("article"),
    );
    for (const post of posts) {
      const nextKey = igPostKey(post);
      if (post.getAttribute(CARD_KEY_ATTR) !== nextKey) {
        post.setAttribute(CARD_KEY_ATTR, nextKey);
        post.removeAttribute(FEED_ATTR);
      }
      const verdict = classifyInstagramPost(post);
      post.setAttribute(FEED_ATTR, verdict);
      if (verdict === "hide") silenceHiddenMedia(post);
    }
    return;
  }

  if (site === "linkedin" && route === "linkedin.home") {
    for (const post of collectLinkedInPosts(doc)) {
      const nextKey = liPostKey(post);
      if (post.getAttribute(CARD_KEY_ATTR) !== nextKey) {
        post.setAttribute(CARD_KEY_ATTR, nextKey);
        post.removeAttribute(FEED_ATTR);
      }
      const verdict = classifyLinkedInPost(post);
      if (verdict === "pending") {
        post.removeAttribute(FEED_ATTR);
      } else {
        post.setAttribute(FEED_ATTR, verdict);
        if (verdict === "hide") silenceHiddenMedia(post);
      }
    }
  }
}

export function syncSearchCardFilter(
  doc: Document,
  site: SiteId | "",
  route: string,
  active: boolean,
  excludeTerms: readonly string[],
): void {
  const clearAll = () => {
    doc.querySelectorAll<HTMLElement>(`[${SEARCH_ATTR}]`).forEach((el) => {
      el.removeAttribute(SEARCH_ATTR);
      el.style.removeProperty("display");
    });
  };
  const supported =
    active &&
    excludeTerms.length > 0 &&
    ((site === "bilibili" && (route === "bilibili.search" || route === "bilibili.dynamic" || route === "bilibili.section")) ||
      (site === "youtube" && route === "youtube.search"));
  if (!supported) {
    clearAll();
    return;
  }

  const selector =
    site === "bilibili"
      ? ".bili-video-card, .suggest-panel .trending-item, .trending-list .trending-item"
      : "ytd-search ytd-video-renderer, ytd-search yt-lockup-view-model";

  doc.querySelectorAll<HTMLElement>(selector).forEach((card) => {
    const text = normText(card.textContent);
    if (matchesCardExclusion(text, excludeTerms)) {
      card.setAttribute(SEARCH_ATTR, "1");
      card.style.setProperty("display", "none", "important");
    } else if (card.hasAttribute(SEARCH_ATTR)) {
      card.removeAttribute(SEARCH_ATTR);
      card.style.removeProperty("display");
    }
  });
}
