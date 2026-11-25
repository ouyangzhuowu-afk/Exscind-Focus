import type { PageRouteId, SiteId } from "@aegis/core";
import { classifyUrl, pagePath } from "@aegis/rules";
import type { SceneCategory, SyncMirror } from "../shared/mirror";
import { SCENE_CATEGORIES } from "../shared/mirror";

export interface NavigationPlan {
  redirectUrl: string | null;
  site: SiteId | null;
  route: PageRouteId | null;
  active: boolean;
  categories: readonly SceneCategory[];
}

export interface NavigationContext {
  mirror: SyncMirror;
  nowMs: number;
}

export function planNavigation(href: string, context: NavigationContext): NavigationPlan {
  const classified = classifyUrl(href);
  if (!classified) {
    return { redirectUrl: null, site: null, route: null, active: false, categories: [] };
  }
  let host = "";
  try {
    host = new URL(href).hostname.toLowerCase();
  } catch {
    host = "";
  }
  const path = pagePath(href);
  const paused = context.mirror.pauses.some(
    (pause) => pause.host === host && pause.path === path && pause.untilMs > context.nowMs,
  );
  const siteEnabled = context.mirror.enabledSites.includes(classified.site);
  const routeDegraded = context.mirror.degradedRoutes.includes(classified.route);
  const purificationOn =
    context.mirror.purificationEnabled && siteEnabled && !paused && !routeDegraded;
  const redirectUrl =
    purificationOn && classified.route === "youtube.shorts" && classified.redirectUrl
      ? classified.redirectUrl
      : null;
  const stored = context.mirror.siteCategories[classified.site];
  return {
    redirectUrl,
    site: classified.site,
    route: classified.route,
    active: purificationOn,
    categories: stored ?? SCENE_CATEGORIES,
  };
}

export function applyNavigationPlan(root: HTMLElement, plan: NavigationPlan): void {
  if (plan.site) root.dataset.aegisSite = plan.site;
  else delete root.dataset.aegisSite;
  if (plan.route) root.dataset.aegisRoute = plan.route;
  else delete root.dataset.aegisRoute;
  if (plan.active) root.dataset.aegisActive = "1";
  else delete root.dataset.aegisActive;
  for (const category of SCENE_CATEGORIES) {
    const name = `data-aegis-cat-${category}`;
    if (plan.categories.includes(category)) root.setAttribute(name, "1");
    else root.removeAttribute(name);
  }
}

export function commitNavigation(win: Window, plan: NavigationPlan): void {
  applyNavigationPlan(win.document.documentElement, plan);
  if (plan.redirectUrl) win.location.replace(plan.redirectUrl);
}

export function watchHistory(win: Window, onChange: () => void): void {
  const { history } = win;
  const push = history.pushState.bind(history);
  const replace = history.replaceState.bind(history);
  history.pushState = ((...args: Parameters<History["pushState"]>) => {
    const result = push(...args);
    onChange();
    return result;
  }) as History["pushState"];
  history.replaceState = ((...args: Parameters<History["replaceState"]>) => {
    const result = replace(...args);
    onChange();
    return result;
  }) as History["replaceState"];
  win.addEventListener("popstate", onChange);
  win.addEventListener("yt-navigate-finish", onChange);
  win.addEventListener("hashchange", onChange);
  const navigation = (win as Window & { navigation?: EventTarget }).navigation;
  navigation?.addEventListener("navigatesuccess", onChange);
}
