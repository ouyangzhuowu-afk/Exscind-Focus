import type { PageRouteId, SiteId } from "@aegis/core";
import { classifyUrl } from "@aegis/rules";
import type { SyncMirror } from "../shared/mirror";

export interface NavigationPlan {
  redirectUrl: string | null;
  site: SiteId | null;
  route: PageRouteId | null;
  active: boolean;
}

export interface NavigationContext {
  mirror: SyncMirror;
  nowMs: number;
}

function pathOf(url: string): string {
  try {
    let path = new URL(url).pathname;
    if (path.length > 1 && path.endsWith("/")) path = path.replace(/\/+$/, "");
    return path;
  } catch {
    return "/";
  }
}

export function planNavigation(href: string, context: NavigationContext): NavigationPlan {
  const classified = classifyUrl(href);
  if (!classified) {
    return { redirectUrl: null, site: null, route: null, active: false };
  }
  let host = "";
  try {
    host = new URL(href).hostname.toLowerCase();
  } catch {
    host = "";
  }
  const path = pathOf(href);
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
  return {
    redirectUrl,
    site: classified.site,
    route: classified.route,
    active: purificationOn,
  };
}

export function applyNavigationPlan(root: HTMLElement, plan: NavigationPlan): void {
  if (plan.site) root.dataset.aegisSite = plan.site;
  else delete root.dataset.aegisSite;
  if (plan.route) root.dataset.aegisRoute = plan.route;
  else delete root.dataset.aegisRoute;
  if (plan.active) root.dataset.aegisActive = "1";
  else delete root.dataset.aegisActive;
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
