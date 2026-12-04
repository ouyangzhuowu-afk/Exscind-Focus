import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CopyLocale } from "@aegis/core";
import {
  Bookmark,
  Clock,
  FolderHeart,
  Layers,
  Lock,
  MoveHorizontal,
  Pause,
  Play,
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
import { BladeMark } from "./BladeMark";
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

const NAV_ICONS = [UserCheck, FolderHeart, Clock, Layers] as const;

interface DenoiseSandboxProps {
  readonly copy: LandingCopy;
  readonly locale: CopyLocale;
  readonly initialSite?: SandboxSiteId | undefined;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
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
  const [demoRunning, setDemoRunning] = useState(false);
  const [extraCache, setExtraCache] = useState<Partial<Record<CopyLocale, ExtraSitesCopy>>>({});
  const [pillGeom, setPillGeom] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const stageRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const tabListRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const interactedRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);

  const isEn = locale === "en-US";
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

  const stopDemo = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setDemoRunning(false);
  }, []);

  const animateSplit = useCallback(
    (from: number, to: number, durationMs: number, onComplete?: () => void) => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      const start = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / durationMs);
        const value = Math.round(from + (to - from) * easeInOutCubic(progress));
        setSplit(value);
        if (progress < 1) {
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          rafRef.current = null;
          onComplete?.();
        }
      };
      rafRef.current = window.requestAnimationFrame(step);
    },
    [],
  );

  const runCinematicSweep = useCallback(() => {
    stopDemo();
    setActiveView({ kind: "home" });
    setFeedback(null);
    setDemoRunning(true);
    animateSplit(0, 100, 1150, () => {
      timerRef.current = window.setTimeout(() => {
        animateSplit(100, 0, 820, () => {
          setDemoRunning(false);
        });
      }, 2100);
    });
  }, [animateSplit, stopDemo]);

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

  /* Smooth one-shot optical sweep when stage enters viewport (never loops forever) */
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
    let entryTimer = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting) || interactedRef.current) return;
        observer.disconnect();
        entryTimer = window.setTimeout(() => {
          if (interactedRef.current) return;
          runCinematicSweep();
        }, 620);
      },
      { threshold: 0.4 },
    );
    observer.observe(stage);
    return () => {
      observer.disconnect();
      window.clearTimeout(entryTimer);
      stopDemo();
    };
  }, [runCinematicSweep, stopDemo]);

  /* Measure active platform tab to drive smooth GPU-accelerated sliding glass pill */
  useLayoutEffect(() => {
    const updatePill = () => {
      const btn = tabRefs.current[site];
      if (!btn) return;
      setPillGeom({
        left: btn.offsetLeft,
        width: btn.offsetWidth,
        ready: btn.offsetWidth > 0,
      });
    };
    updatePill();
    if (typeof ResizeObserver === "undefined" || !tabListRef.current) return;
    const ro = new ResizeObserver(updatePill);
    ro.observe(tabListRef.current);
    return () => ro.disconnect();
  }, [site, locale, siteOrder]);

  const markInteracted = () => {
    interactedRef.current = true;
    stopDemo();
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

  const smoothTransition = !dragging && !demoRunning;

  return (
    <section
      id="sandbox"
      translate="no"
      aria-label={copy.sandbox.label}
      data-testid="denoise-sandbox"
      data-site={site}
      data-denoised={on ? "true" : "false"}
      className="notranslate relative mx-auto w-full scroll-mt-24"
    >
      {/* Anodized luminous atmospheric stage cradling a precision browser window */}
      <div className="stage-horizon rounded-[26px] p-3.5 sm:rounded-[32px] sm:p-7 md:p-9">
        <div className="stage-window overflow-hidden rounded-[18px]">
          {/* macOS / Arc frosted toolbar: Traffic lights + URL/Search + tactile Focus Switch */}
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
            className="flex flex-col items-stretch gap-2.5 border-b border-black/[0.06] bg-gradient-to-b from-[#FCFCFD] to-[#F6F7F9] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.12)]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.12)]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#28C840] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.12)]" />
              </div>
              <span className="hidden text-[12px] text-neutral-400 md:inline">
                {SITE_HOST[site]}
              </span>
              <div className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-full bg-white px-3.5 shadow-[inset_0_1px_2px_rgba(15,23,42,0.04),0_0_0_1px_rgba(15,23,42,0.07)] transition-shadow focus-within:shadow-[0_0_0_1.5px_rgba(15,23,42,0.28)]">
                <Search className="h-3.5 w-3.5 shrink-0 text-neutral-400" aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full min-w-0 bg-transparent text-[13px] text-[#0F1115] outline-none placeholder:text-neutral-400"
                  placeholder={currentMeta.search}
                  aria-label={currentMeta.search}
                />
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-2.5 sm:justify-end">
              <span className="text-[12.5px] font-medium text-[#0F1115]">{copy.sandbox.toggle}</span>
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
                  "btn-tactile relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200",
                  on
                    ? "bg-[#0F1115] shadow-[inset_0_1px_2px_rgba(0,0,0,0.35)]"
                    : "bg-neutral-300/90 shadow-[inset_0_1px_2px_rgba(15,23,42,0.15)]",
                )}
              >
                <span
                  className={cx(
                    "block h-5 w-5 rounded-full bg-white shadow-[0_1px_3px_rgba(15,23,42,0.28)] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
                    on ? "translate-x-5" : "translate-x-0",
                  )}
                />
              </button>
            </div>
          </form>

          {/* Browser Body */}
          <div id="sandbox-stage" role="tabpanel" aria-labelledby={`site-tab-${site}`} className="relative">
            <div className="relative grid min-h-[404px] md:grid-cols-[232px_minmax(0,1fr)]">
              {/* Quiet minimal preserved left navigation */}
              <aside className="hidden flex-col justify-between border-r border-black/[0.06] bg-white/95 p-4 text-left md:absolute md:inset-y-0 md:left-0 md:z-[1] md:flex md:w-[232px] md:overflow-hidden">
                <div className="library-scroll min-h-0 flex-1 overflow-y-auto pr-1">
                  <div className="flex items-center justify-between gap-2 px-1">
                    <p className="text-[11.5px] font-medium text-neutral-400">
                      {current.subsTitle}
                    </p>
                    {activeView.kind !== "home" ? (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveView({ kind: "home" });
                          setFeedback(null);
                        }}
                        className="text-[11.5px] font-medium text-[#0F1115] hover:underline"
                      >
                        {copy.sandbox.homeNav}
                      </button>
                    ) : null}
                  </div>

                  <ul className="mt-2.5 space-y-2">
                    {current.navItems.map((item, idx) => {
                      const Icon = NAV_ICONS[idx % NAV_ICONS.length] ?? UserCheck;
                      const selected = activeView.kind === "section" && activeView.id === item.id;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => openSection(item.id, item.label, item.items)}
                            className={cx(
                              "flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[12.5px] transition-colors",
                              selected
                                ? "bg-[#F1F3F6] font-medium text-[#0F1115]"
                                : "font-medium text-neutral-700 hover:bg-[#F7F8FA] hover:text-[#0F1115]",
                            )}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <Icon className="h-3.5 w-3.5 shrink-0 text-neutral-400" aria-hidden="true" />
                              <span className="truncate">{item.label}</span>
                            </span>
                            <span className="shrink-0 text-[11px] font-normal text-neutral-400">
                              {item.count}
                            </span>
                          </button>
                          <ul className="mt-0.5 space-y-0.5">
                            {item.items.slice(0, 2).map((entry) => (
                              <li key={entry.title}>
                                <button
                                  type="button"
                                  title={`${entry.author} · ${entry.meta}`}
                                  onClick={() => openSection(item.id, item.label, item.items)}
                                  className="flex w-full min-w-0 items-baseline rounded-md px-2 py-0.5 text-left transition-colors hover:bg-[#F7F8FA]"
                                >
                                  <span className="min-w-0 flex-1 truncate text-[12px] leading-[1.4] text-neutral-500">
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
                </div>

                <div className="mt-3 shrink-0 border-t border-black/[0.06] pt-3">
                  <button
                    type="button"
                    onClick={() =>
                      openSection(
                        "bookmarks",
                        current.bookmarks,
                        current.navItems[1].items,
                      )
                    }
                    className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[12.5px] font-medium text-neutral-700 transition-colors hover:bg-[#F7F8FA] hover:text-[#0F1115]"
                  >
                    <span className="flex items-center gap-2">
                      <Bookmark className="h-3.5 w-3.5 text-neutral-400" aria-hidden="true" />
                      <span>{current.bookmarks}</span>
                    </span>
                    <span className="text-neutral-400">→</span>
                  </button>
                </div>
              </aside>

              {/* Main Before / After Optical Arena */}
              <div
                ref={stageRef}
                onPointerMove={(e) => {
                  if (!dragging) return;
                  updateSplitFromPointer(e.clientX);
                }}
                onPointerUp={() => setDragging(false)}
                onPointerCancel={() => setDragging(false)}
                className="relative min-h-[384px] overflow-hidden bg-[#F7F8FA] p-4 sm:p-5 text-left md:col-start-2"
              >
                {activeView.kind === "home" ? (
                  <>
                    <div
                      className={cx("noise-layer relative z-[1]", smoothTransition && "stage-clip-smooth")}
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
                        <div className="min-h-[340px]" />
                      )}
                    </div>

                    {/* Serene, luminous purified canvas */}
                    <div
                      className={cx(
                        "absolute inset-0 z-[2] flex items-center justify-center p-8",
                        smoothTransition ? "stage-clip-smooth transition-opacity duration-300" : "",
                        split === 0 ? "pointer-events-none opacity-0" : "opacity-100",
                      )}
                      style={{
                        background:
                          "radial-gradient(62% 58% at 50% 42%, rgba(238,242,255,0.52), rgba(255,255,255,0.98) 68%), #ffffff",
                        ...(split > 0 && split < 100
                          ? { clipPath: `inset(0 ${100 - split}% 0 0)` }
                          : {}),
                      }}
                    >
                      <div className="w-full max-w-[520px] text-center">
                        <div
                          aria-hidden="true"
                          className="mx-auto mb-5 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0F1115] text-white shadow-[0_12px_28px_-10px_rgba(15,23,42,0.45),inset_0_1px_0_rgba(255,255,255,0.2)]"
                        >
                          <BladeMark size={18} className="text-white" />
                        </div>
                        <p
                          data-state={on ? "on" : "off"}
                          aria-hidden={!on}
                          className="calm-line text-balance text-[19px] font-medium leading-[1.52] tracking-[-0.02em] text-[#0F1115] sm:text-[20px]"
                        >
                          {copy.sandbox.calm}
                        </p>
                        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                          {current.navItems.slice(0, 3).map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => openSection(item.id, item.label, item.items)}
                              className="btn-porcelain rounded-full px-4 py-1.5 text-[12.5px] font-medium"
                            >
                              {item.label} →
                            </button>
                          ))}
                        </div>
                        {site === "douyin" ? (
                          <p className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] text-neutral-500">
                            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{copy.sandbox.douyinScrollLocked}</span>
                          </p>
                        ) : null}
                        {feedback ? (
                          <p role="status" className="mt-3 text-[12.5px] text-neutral-500">
                            {feedback}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    {/* Precision Optical Blade Handle */}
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
                      className={cx(
                        "blade-line group absolute inset-y-0 z-[3] w-[1.5px] cursor-ew-resize touch-none outline-none focus-visible:ring-2 focus-visible:ring-[#0F1115]",
                        smoothTransition && "transition-[left] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]",
                      )}
                      style={{ left: split === 0 ? "0px" : split === 100 ? "calc(100% - 1.5px)" : `${split}%` }}
                    >
                      <span
                        aria-hidden="true"
                        className={cx(
                          "absolute top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#0F1115] shadow-[0_8px_24px_-6px_rgba(15,23,42,0.28),0_0_0_1px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,1)] backdrop-blur-md transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-110 group-active:scale-95",
                          split === 0 ? "-left-3.5" : split === 100 ? "right-1" : "left-1/2 -translate-x-1/2",
                        )}
                      >
                        <MoveHorizontal className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </>
                ) : (
                  <Suspense fallback={<div className="min-h-[340px]" />}>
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
        </div>
      </div>

      {/* Tactile Sliding-Pill Platform Selector BELOW the stage */}
      <div className="mt-6 flex flex-col items-center gap-3.5">
        <div
          ref={tabListRef}
          role="tablist"
          aria-label={copy.sandbox.sitesLabel}
          className="library-scroll relative flex max-w-full items-center gap-1 overflow-x-auto rounded-full bg-[#F3F4F6]/90 p-1 shadow-[inset_0_1px_2px_rgba(15,23,42,0.04),0_0_0_1px_rgba(15,23,42,0.04)]"
        >
          {pillGeom.ready ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-1 left-0 rounded-full bg-white shadow-[0_2px_8px_-2px_rgba(15,23,42,0.12),0_0_0_1px_rgba(15,23,42,0.04)] transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
              style={{
                width: `${pillGeom.width}px`,
                transform: `translateX(${pillGeom.left}px)`,
              }}
            />
          ) : null}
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
                  "relative z-[1] inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] transition-colors",
                  selected
                    ? cx(
                        "font-medium text-[#0F1115]",
                        !pillGeom.ready && "bg-white shadow-sm",
                      )
                    : "text-neutral-500 hover:text-[#0F1115]",
                )}
              >
                <SiteLogo
                  site={id}
                  locale={locale}
                  className={cx("h-3.5 w-3.5", selected ? "text-[#0F1115]" : "text-neutral-400")}
                />
                <span>{item.tab}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[12.5px] text-[#767D8A]">
          <p>{on ? copy.sandbox.trapsOn(baitCount) : copy.sandbox.trapsOff(baitCount)}</p>
          <button
            type="button"
            onClick={() => {
              if (demoRunning) {
                markInteracted();
              } else {
                interactedRef.current = true;
                runCinematicSweep();
              }
            }}
            className="btn-tactile inline-flex items-center gap-1 rounded-full bg-black/[0.045] px-2.5 py-0.5 text-[11.5px] font-medium text-[#0F1115] hover:bg-black/[0.08]"
          >
            {demoRunning ? (
              <>
                <Pause className="h-3 w-3" aria-hidden="true" />
                <span>{isEn ? "Pause demo" : "暂停演示"}</span>
              </>
            ) : (
              <>
                <Play className="h-3 w-3" aria-hidden="true" />
                <span>{isEn ? "Watch the cut" : "看一刀切净"}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
