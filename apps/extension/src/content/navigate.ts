import type { CopyLocale, PageRouteId, SiteId } from "@aegis/core";
import { classifyUrl, pagePath } from "@aegis/rules";
import type { SceneCategory, SyncMirror } from "../shared/mirror";
import { SCENE_CATEGORIES } from "../shared/mirror";

export interface NavigationPlan {
  redirectUrl: string | null;
  site: SiteId | null;
  route: PageRouteId | null;
  active: boolean;
  categories: readonly SceneCategory[];
  locale?: CopyLocale | undefined;
}

export interface NavigationContext {
  mirror: SyncMirror;
  nowMs: number;
}

export function planNavigation(href: string, context: NavigationContext): NavigationPlan {
  const classified = classifyUrl(href);
  if (!classified) {
    return {
      redirectUrl: null,
      site: null,
      route: null,
      active: false,
      categories: [],
      locale: context.mirror.locale,
    };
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
    locale: context.mirror.locale,
  };
}

export function applyNavigationPlan(root: HTMLElement, plan: NavigationPlan): void {
  if (plan.site) root.dataset.aegisSite = plan.site;
  else delete root.dataset.aegisSite;
  if (plan.route) root.dataset.aegisRoute = plan.route;
  else delete root.dataset.aegisRoute;
  if (plan.active) root.dataset.aegisActive = "1";
  else delete root.dataset.aegisActive;
  if (plan.locale) root.dataset.aegisLocale = plan.locale;
  else delete root.dataset.aegisLocale;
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
  for (const key of ["pushState", "replaceState"] as const) {
    const orig = history[key].bind(history);
    history[key] = ((...args: Parameters<History["pushState"]>) => {
      const result = orig(...args);
      onChange();
      return result;
    }) as History["pushState"];
  }
  for (const ev of ["popstate", "yt-navigate-finish", "state-navigateend", "hashchange"]) {
    win.addEventListener(ev, onChange);
  }
  (win as Window & { navigation?: EventTarget }).navigation?.addEventListener("navigatesuccess", onChange);
}
