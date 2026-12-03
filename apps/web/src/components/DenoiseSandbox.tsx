import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { CopyLocale } from "@aegis/core";
import {
  Bookmark,
  Clock,
  EyeOff,
  FolderHeart,
  Layers,
  Lock,
  MoveHorizontal,
  Search,
  UserCheck,
} from "lucide-react";
import {
  loadExtraSites,
  type ExtraSitesCopy,
  type LandingCopy,
  type SandboxItemCopy,
  type SiteCopy,
} from "../copy/landing";
import { cx } from "../lib/cx";
import { SiteLogo } from "./MotionPrimitives";
import { PlatformNoiseView, type SandboxSiteId } from "./PlatformMockups";
import type { SandboxActiveView } from "./SandboxDestinationView";

const SandboxDestinationView = lazy(() =>
  import("./SandboxDestinationView").then((m) => ({ default: m.SandboxDestinationView })),
);

const SITE_HOST: Record<SandboxSiteId, string> = {
  bilibili: "www.bilibili.com",
  youtube: "www.youtube.com",
  zhihu: "www.zhihu.com",
  x: "x.com/home",
  xiaohongshu: "www.xiaohongshu.com/explore",
  douyin: "www.douyin.com",
  reddit: "www.reddit.com",
};

const SITE_BRAND_COLOR: Record<SandboxSiteId, string> = {
  bilibili: "text-[#FB7299]",
  youtube: "text-[#DC2626]",
  zhihu: "text-[#2563EB]",
  x: "text-[#111318]",
  xiaohongshu: "text-[#E11D48]",
  douyin: "text-[#0E7490]",
  reddit: "text-[#EA580C]",
};

const NAV_ICONS = [UserCheck, FolderHeart, Clock, Layers] as const;

interface DenoiseSandboxProps {
  readonly copy: LandingCopy;
  readonly locale: CopyLocale;
  readonly initialSite?: SandboxSiteId | undefined;
}

export function DenoiseSandbox({ copy, locale, initialSite }: DenoiseSandboxProps) {
  const siteOrder = copy.sandbox.siteOrder;
  const fallbackSite = initialSite ?? copy.sandbox.defaultSite;
  const [site, setSite] = useState<SandboxSiteId>(() => fallbackSite);
  const [split, setSplit] = useState<number>(0);
  const [query, setQuery] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<SandboxActiveView>({ kind: "home" });
  const [dragging, setDragging] = useState(false);
  const [extraCache, setExtraCache] = useState<Partial<Record<CopyLocale, ExtraSitesCopy>>>({});
  const stageRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const interactedRef = useRef(false);

  const on = split >= 50;
  const currentMeta = copy.sandbox[site];
  const current: SiteCopy =
    site === copy.sandbox.defaultSite
      ? copy.sandbox.featured
      : extraCache[locale]?.[site] ?? copy.sandbox.featured;
  const extraReady =
    site === copy.sandbox.defaultSite || extraCache[locale]?.[site] !== undefined;
  const baitCount =
    current.cards.length + current.trending.length + (current.mutedEntries?.length ?? 0);

  useEffect(() => {
    setSite(initialSite ?? copy.sandbox.defaultSite);
  }, [initialSite, copy.sandbox.defaultSite]);

  useEffect(() => {
    setFeedback(null);
    setActiveView({ kind: "home" });
  }, [site, locale]);

  useEffect(() => {
    if (extraCache[locale]) return;
    let active = true;
    void loadExtraSites(locale).then((loaded) => {
      if (!active) return;
      setExtraCache((prev) => ({ ...prev, [locale]: loaded }));
    });
    return () => {
      active = false;
    };
  }, [locale, extraCache]);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof IntersectionObserver === "undefined" ||
      (typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      return;
    }
    const stage = stageRef.current;
    if (!stage) return;
    let demoTimer = 0;
    let demoBackTimer = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting) || interactedRef.current) return;
        observer.disconnect();
        demoTimer = window.setTimeout(() => {
          if (interactedRef.current) return;
          setSplit(28);
          demoBackTimer = window.setTimeout(() => {
            if (!interactedRef.current) setSplit(0);
          }, 700);
        }, 280);
      },
      { threshold: 0.35 },
    );
    observer.observe(stage);
    return () => {
      observer.disconnect();
      window.clearTimeout(demoTimer);
      window.clearTimeout(demoBackTimer);
    };
  }, []);

  const markInteracted = () => {
    interactedRef.current = true;
  };

  const updateSplitFromPointer = (clientX: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const pct = Math.round(((clientX - rect.left) / Math.max(1, rect.width)) * 100);
    setSplit(Math.max(0, Math.min(100, pct)));
  };

  const openSection = (id: string, title: string, items: readonly SandboxItemCopy[]) => {
    markInteracted();
    setSplit(100);
    setActiveView({ kind: "section", id, title, items });
    setFeedback(copy.sandbox.quickJumpFeedback(title));
  };

  const selectSiteByIndex = (index: number) => {
    const next = siteOrder[(index + siteOrder.length) % siteOrder.length]!;
    markInteracted();
    setSite(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section
      id="sandbox"
      translate="no"
      aria-label={copy.sandbox.label}
      data-testid="denoise-sandbox"
      data-site={site}
      data-denoised={on ? "true" : "false"}
      className="airy-window notranslate relative mx-auto w-full scroll-mt-24 overflow-hidden rounded-[20px]"
    >
      {/* Top Browser Bar: 7-Site Tabs + Primary Purify Switch */}
      <div className="flex flex-col items-stretch gap-2.5 border-b border-slate-200/80 bg-[#F6F8FA] px-4 py-2.5 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
          </div>

          <div
            role="tablist"
            aria-label={copy.sandbox.sitesLabel}
            className="library-scroll flex min-w-0 flex-1 items-center gap-1 overflow-x-auto overflow-y-hidden py-0.5"
          >
            {siteOrder.map((id, idx) => {
              const item = copy.sandbox[id];
              const selected = id === site;
              return (
                <button
                  key={id}
                  ref={(node) => {
                    tabRefs.current[id] = node;
                  }}
                  type="button"
                  role="tab"
                  id={`site-tab-${id}`}
                  aria-selected={selected}
                  aria-controls="sandbox-stage"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => {
                    markInteracted();
                    setSite(id);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowRight") {
                      event.preventDefault();
                      selectSiteByIndex(idx + 1);
                    } else if (event.key === "ArrowLeft") {
                      event.preventDefault();
                      selectSiteByIndex(idx - 1);
                    } else if (event.key === "Home") {
                      event.preventDefault();
                      selectSiteByIndex(0);
                    } else if (event.key === "End") {
                      event.preventDefault();
                      selectSiteByIndex(siteOrder.length - 1);
                    }
                  }}
                  className={cx(
                    "relative inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[12px] font-medium transition-all",
                    selected
                      ? "border-slate-200 bg-white text-[#111318] shadow-xs"
                      : "border-transparent text-slate-600 hover:bg-white/60 hover:text-[#111318]",
                  )}
                >
                  <SiteLogo
                    site={id}
                    locale={locale}
                    className={cx("h-3.5 w-3.5", selected ? SITE_BRAND_COLOR[id] : "text-slate-400")}
                  />
                  <span>{item.tab}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-2.5 md:justify-end">
          <span
            className={cx(
              "hidden font-mono text-[11.5px] font-medium md:inline",
              on ? "text-teal-700" : "text-amber-700",
            )}
          >
            {on ? copy.sandbox.active : copy.sandbox.exposed}
          </span>
          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-3 pr-1.5 shadow-xs">
            <span className="text-[12px] font-medium text-[#111318]">{copy.sandbox.toggle}</span>
            <button
              type="button"
              role="switch"
              aria-label={copy.sandbox.toggle}
              aria-checked={on}
              onClick={() => {
                markInteracted();
                const nextOn = !on;
                setSplit(nextOn ? 100 : 0);
                if (!nextOn) setActiveView({ kind: "home" });
              }}
              className={cx(
                "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-colors",
                on ? "border-teal-600 bg-teal-600" : "border-slate-300 bg-slate-200",
              )}
            >
              <span
                className={cx(
                  "block h-4 w-4 rounded-full bg-white shadow-sm transition-transform",
                  on ? "translate-x-5" : "translate-x-0",
                )}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Browser Stage */}
      <div id="sandbox-stage" role="tabpanel" aria-labelledby={`site-tab-${site}`} className="relative">
        {/* Address Pill + Preserved Search Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            markInteracted();
            const q = query.trim();
            if (!q) {
              searchInputRef.current?.focus();
              return;
            }
            const firstItems = current.navItems[0].items;
            const searchItems: readonly SandboxItemCopy[] = [
              {
                title: `${q} — ${firstItems[0].title}`,
                author: firstItems[0].author,
                meta: firstItems[0].meta,
                tag: firstItems[0].tag,
              },
              ...firstItems.slice(1),
            ];
            setSplit(100);
            setActiveView({ kind: "search", query: q, items: searchItems });
            setFeedback(copy.sandbox.searchFeedback(q));
          }}
          className="flex flex-wrap items-center gap-3 border-b border-slate-200/75 bg-white px-4 py-2.5"
        >
          <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-[12px] text-slate-600 md:flex">
            <span
              className={cx("h-2 w-2 rounded-full", on ? "bg-teal-500" : "bg-amber-500")}
              aria-hidden="true"
            />
            <span>{SITE_HOST[site]}</span>
          </div>
          <div className="flex h-9 min-w-[200px] flex-1 items-center gap-2.5 rounded-full border border-slate-200 bg-[#F8FAFC] px-3.5 transition-colors focus-within:border-teal-500 focus-within:bg-white">
            <Search className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <input
              ref={searchInputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-transparent text-[13px] text-[#111318] outline-none placeholder:text-slate-400"
              placeholder={currentMeta.search}
              aria-label={currentMeta.search}
            />
          </div>
        </form>

        {/* Mobile Kept Strip */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 bg-slate-50 px-4 py-2 text-[12px] text-slate-600 md:hidden">
          <span className="truncate">{copy.sandbox.mobileKeptStrip}</span>
          <span className="shrink-0 font-mono text-slate-500">{SITE_HOST[site]}</span>
        </div>

        <div className="relative grid min-h-[396px] md:grid-cols-[264px_minmax(0,1fr)]">
          {/* Desktop Preserved Left Subscriptions & Direct Navigation Sidebar */}
          <aside className="hidden flex-col justify-between border-r border-slate-200/75 bg-[#FAFBFD] p-3.5 text-left md:absolute md:inset-y-0 md:left-0 md:z-[1] md:flex md:w-[264px] md:overflow-hidden">
            <div className="library-scroll min-h-0 flex-1 overflow-y-auto pr-1">
              <div className="flex items-center justify-between gap-2 px-1">
                <p className="font-mono text-[11.5px] font-medium text-slate-500">
                  {current.subsTitle}
                </p>
                {activeView.kind !== "home" ? (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveView({ kind: "home" });
                      setFeedback(null);
                    }}
                    className="font-mono text-[11.5px] font-medium text-teal-700 transition-colors hover:text-teal-800"
                  >
                    {copy.sandbox.homeNav}
                  </button>
                ) : null}
              </div>

              <ul className="mt-2 space-y-2.5">
                {current.navItems.map((item, idx) => {
                  const Icon = NAV_ICONS[idx % NAV_ICONS.length] ?? UserCheck;
                  const selected = activeView.kind === "section" && activeView.id === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => openSection(item.id, item.label, item.items)}
                        className={cx(
                          "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] font-medium transition-colors",
                          selected
                            ? "bg-teal-50 text-teal-900"
                            : "text-slate-800 hover:bg-slate-100 hover:text-[#111318]",
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <Icon
                            className={cx("h-3.5 w-3.5 shrink-0", selected ? "text-teal-700" : "text-slate-400")}
                            aria-hidden="true"
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        <span className="shrink-0 rounded-full bg-slate-200/70 px-1.5 py-0.5 font-mono text-[11px] text-slate-600">
                          {item.count}
                        </span>
                      </button>
                      <ul className="mt-0.5 space-y-0.5">
                        {item.items.map((entry) => (
                          <li key={entry.title}>
                            <button
                              type="button"
                              title={`${entry.author} · ${entry.meta}`}
                              onClick={() => openSection(item.id, item.label, item.items)}
                              className="flex w-full min-w-0 items-baseline gap-1.5 rounded-md px-2.5 py-0.5 text-left transition-colors hover:bg-slate-100"
                            >
                              <span className="min-w-0 flex-1 truncate text-[12px] leading-[1.35] text-slate-600">
                                {entry.title}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </li>
                  );
                })}
              </ul>

              <button
                type="button"
                onClick={() =>
                  openSection(
                    "bookmarks",
                    current.bookmarks,
                    current.navItems[1].items,
                  )
                }
                className={cx(
                  "mt-3 flex w-full items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-left text-[12px] font-medium transition-colors",
                  activeView.kind === "section" && activeView.id === "bookmarks"
                    ? "border-teal-300 bg-teal-50 text-teal-900"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-[#111318]",
                )}
              >
                <span className="flex items-center gap-2">
                  <Bookmark className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  <span>{current.bookmarks}</span>
                </span>
                <span className="font-mono text-[12px] text-slate-400">→</span>
              </button>
            </div>

            <div className="mt-3 shrink-0 border-t border-slate-200/75 pt-3">
              <p className="px-1 font-mono text-[11.5px] text-slate-500">
                {current.creatorsTitle}
              </p>
              <ul className="mt-2 space-y-1.5">
                {current.creators.map((creator) => (
                  <li key={creator.name}>
                    <button
                      type="button"
                      onClick={() =>
                        openSection(
                          `creator-${creator.name}`,
                          creator.name,
                          current.navItems[0].items,
                        )
                      }
                      className="flex w-full items-center gap-2 rounded-lg px-1.5 py-1 text-left transition-colors hover:bg-slate-100"
                    >
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white font-mono text-[10px] font-semibold text-slate-700">
                        {creator.handle}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12px] font-medium text-slate-800">
                          {creator.name}
                        </span>
                        <span className="block truncate text-[11.5px] text-slate-500">
                          {creator.note}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              {current.mutedEntries ? (
                <div className="mt-3 rounded-xl border border-slate-200/80 bg-white p-2">
                  <p className="font-mono text-[11px] text-slate-500">
                    {copy.sandbox.hiddenEntriesLabel}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {current.mutedEntries.map((entry) => (
                      <span
                        key={entry}
                        className={cx(
                          "rounded px-1.5 py-0.5 text-[11.5px]",
                          on
                            ? "border border-slate-200 bg-slate-50 text-slate-400 line-through"
                            : "border border-cyan-200 bg-cyan-50 text-cyan-800",
                        )}
                      >
                        {entry}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </aside>

          {/* Interactive Optical Blade Arena */}
          <div
            ref={stageRef}
            onPointerMove={(e) => {
              if (!dragging) return;
              updateSplitFromPointer(e.clientX);
            }}
            onPointerUp={() => setDragging(false)}
            onPointerCancel={() => setDragging(false)}
            className="relative min-h-[360px] overflow-hidden bg-[#F8FAFC] p-4 text-left md:col-start-2"
          >
            {activeView.kind === "home" ? (
              <>
                <div
                  className="noise-layer relative z-[1]"
                  data-testid="noise-layer"
                  data-state={on ? "dissolved" : "exposed"}
                  aria-hidden={on}
                  style={
                    split > 0 && split < 100
                      ? { clipPath: `inset(0 0 0 ${split}%)`, opacity: 1, filter: "none", transform: "none" }
                      : undefined
                  }
                >
                  {extraReady ? (
                    <PlatformNoiseView site={site} locale={locale} current={current} />
                  ) : (
                    <div className="min-h-[320px]" />
                  )}
                </div>

                {/* Calm Porcelain Clean State */}
                <div
                  className={cx(
                    "absolute inset-0 z-[2] flex items-center justify-center bg-gradient-to-br from-white via-[#F9FCFB] to-[#F3F8F8] p-6 transition-opacity duration-200",
                    split === 0 ? "pointer-events-none opacity-0" : "opacity-100",
                  )}
                  style={
                    split > 0 && split < 100
                      ? { clipPath: `inset(0 ${100 - split}% 0 0)` }
                      : undefined
                  }
                >
                  <div className="w-full max-w-lg rounded-2xl border border-teal-200/70 bg-white p-7 text-center shadow-[0_20px_50px_-24px_rgba(13,148,136,0.22)]">
                    <span className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1 font-mono text-[11.5px] font-medium text-teal-800 ring-1 ring-teal-200/70">
                      <span className="h-1.5 w-1.5 rounded-full bg-teal-500" aria-hidden="true" />
                      {copy.sandbox.sanctuaryBadge}
                    </span>
                    <p
                      data-state={on ? "on" : "off"}
                      aria-hidden={!on}
                      className="calm-line mt-4 text-[18px] font-medium leading-[1.6] text-[#111318]"
                    >
                      {copy.sandbox.calm}
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-2">
                      {current.navItems.slice(0, 3).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => openSection(item.id, item.label, item.items)}
                          className="btn-tactile rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[12.5px] font-medium text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-900"
                        >
                          {item.label} →
                        </button>
                      ))}
                    </div>
                    {site === "douyin" ? (
                      <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-cyan-50 px-3 py-1 text-[12px] font-medium text-cyan-800 ring-1 ring-cyan-200/80">
                        <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>{copy.sandbox.douyinScrollLocked}</span>
                      </p>
                    ) : null}
                    {feedback ? (
                      <p role="status" className="mt-3 font-mono text-[12px] text-teal-700">
                        {feedback}
                      </p>
                    ) : null}
                  </div>
                </div>

                {/* Single Interactive Optical Blade (Pointer Drag + Keyboard Slider) */}
                <div
                  role="slider"
                  tabIndex={0}
                  aria-label={copy.sandbox.dragLabel}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={split}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    markInteracted();
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setDragging(true);
                    updateSplitFromPointer(e.clientX);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight") {
                      e.preventDefault();
                      markInteracted();
                      setSplit((prev) => Math.min(100, prev + 10));
                    } else if (e.key === "ArrowLeft") {
                      e.preventDefault();
                      markInteracted();
                      setSplit((prev) => Math.max(0, prev - 10));
                    } else if (e.key === "Home") {
                      e.preventDefault();
                      markInteracted();
                      setSplit(0);
                    } else if (e.key === "End") {
                      e.preventDefault();
                      markInteracted();
                      setSplit(100);
                    }
                  }}
                  className="blade-line group absolute inset-y-0 z-[3] w-0.5 cursor-ew-resize touch-none outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                  style={{ left: split === 0 ? "0px" : split === 100 ? "calc(100% - 2px)" : `${split}%` }}
                >
                  <span
                    aria-hidden="true"
                    className={cx(
                      "absolute top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-teal-200 bg-white text-teal-700 shadow-md transition-transform group-hover:scale-110",
                      split === 0 ? "-left-3.5" : split === 100 ? "right-1" : "left-1/2 -translate-x-1/2",
                    )}
                  >
                    <MoveHorizontal className="h-4 w-4" />
                  </span>
                </div>
              </>
            ) : (
              <Suspense fallback={<div className="min-h-[320px]" />}>
                <SandboxDestinationView
                  activeView={activeView}
                  chronologicalBadge={copy.sandbox.chronologicalBadge}
                  searchResultsTitle={copy.sandbox.searchResultsTitle}
                  backToHomeLabel={copy.sandbox.backToHome}
                  feedback={feedback}
                  notices={current.notices}
                  showDouyinLock={site === "douyin"}
                  douyinScrollLocked={copy.sandbox.douyinScrollLocked}
                  onBackHome={() => {
                    setActiveView({ kind: "home" });
                    setFeedback(null);
                  }}
                />
              </Suspense>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Status + 5-Scene Scope Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-[#F6F8FA] px-5 py-3">
        <div className="flex items-center gap-2 text-[12.5px]">
          <EyeOff
            className={cx("h-4 w-4 shrink-0", on ? "text-teal-600" : "text-amber-600")}
            aria-hidden="true"
          />
          <span className={on ? "font-medium text-teal-800" : "font-medium text-amber-800"}>
            {on ? copy.sandbox.trapsOn(baitCount) : copy.sandbox.trapsOff(baitCount)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {copy.sandbox.scenesStrip.map((sceneLabel) => (
            <span
              key={sceneLabel}
              className="rounded-full border border-slate-200/90 bg-white px-2.5 py-0.5 text-[11.5px] text-slate-600"
            >
              {sceneLabel}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
