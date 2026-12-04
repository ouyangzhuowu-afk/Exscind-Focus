import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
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
import { SiteLogo } from "./MotionPrimitives";
import { PlatformNoiseView, type SandboxSiteId } from "./PlatformMockups";
import type { SandboxActiveView } from "./SandboxDestinationView";

const SandboxDestinationView = lazy(() =>
  import("./SandboxDestinationView").then((m) => ({ default: m.SandboxDestinationView })),
);

const REAL_SHOT_SITES: Partial<
  Record<SandboxSiteId, { readonly before: string; readonly after: string }>
> = {
  bilibili: {
    before: "/demos/bilibili-before.webp",
    after: "/demos/bilibili-after.webp",
  },
  youtube: {
    before: "/demos/youtube-before.webp",
    after: "/demos/youtube-after.webp",
  },
  reddit: {
    before: "/demos/reddit-before.webp",
    after: "/demos/reddit-after.webp",
  },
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

  const stageRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const interactedRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);

  const isEn = locale === "en-US";
  const on = split >= 50;
  const currentMeta = copy.sandbox[site];
  const realShot = REAL_SHOT_SITES[site];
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
    animateSplit(0, 100, 1100, () => {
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

  /* Clean one-shot optical sweep when entering view under full motion preference */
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
        }, 700);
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
    <div
      id="sandbox"
      translate="no"
      aria-label={copy.sandbox.label}
      data-testid="denoise-sandbox"
      data-site={site}
      data-denoised={on ? "true" : "false"}
      className="notranslate relative w-full scroll-mt-24"
    >
      {/* Flat Ink capture frame — ZERO purple-blue gradient, ZERO hand-drawn OS chrome */}
      <div className="ink-frame">
        {/* Flat control bar: Search + Purification Switch + Ink state pill */}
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
          className="flex flex-col items-stretch gap-2.5 border-b border-rule bg-paper-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-control border border-rule bg-paper px-3">
            <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            <input
              ref={searchInputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full min-w-0 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
              placeholder={currentMeta.search}
              aria-label={currentMeta.search}
            />
          </div>

          <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
            <span className={on ? "ink-tag ink-tag--in" : "ink-tag ink-tag--out"}>
              {on ? (isEn ? "Purified" : "已净化") : (isEn ? "Original" : "原版")}
            </span>
            <span className="text-sm font-semibold text-ink">{copy.sandbox.toggle}</span>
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
                on ? "border-ink bg-ink" : "border-rule bg-paper-3",
              )}
            >
              <span
                className={cx(
                  "block h-4 w-4 rounded-full bg-paper transition-transform",
                  on ? "translate-x-5" : "translate-x-0.5",
                )}
              />
            </button>
          </div>
        </form>

        {/* Preserved personal shortcuts strip (compact single-line shelf, clean without visible scrollbar chrome) */}
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto border-b border-rule bg-paper px-4 py-2 text-xs">
          {activeView.kind !== "home" ? (
            <button
              type="button"
              onClick={() => {
                setActiveView({ kind: "home" });
                setFeedback(null);
              }}
              className="shrink-0 rounded-control bg-ink px-2.5 py-1 font-semibold text-paper"
            >
              {copy.sandbox.homeNav}
            </button>
          ) : null}
          {current.navItems.map((item, idx) => {
            const Icon = NAV_ICONS[idx % NAV_ICONS.length] ?? UserCheck;
            const firstEntry = item.items[0];
            return (
              <div key={item.id} className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => openSection(item.id, item.label, item.items)}
                  className="inline-flex items-center gap-1.5 rounded-control px-2 py-1 font-semibold text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink"
                >
                  <Icon className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                  <span>{item.label}</span>
                  <span className="font-normal text-muted">{item.count}</span>
                </button>
                {idx === 0 && firstEntry ? (
                  <button
                    type="button"
                    title={`${firstEntry.author} ${firstEntry.meta}`}
                    onClick={() => openSection(item.id, item.label, item.items)}
                    className="max-w-[180px] truncate rounded-control px-2 py-1 text-muted transition-colors hover:bg-paper-2 hover:text-ink"
                  >
                    {firstEntry.title}
                  </button>
                ) : null}
              </div>
            );
          })}
          <button
            type="button"
            onClick={() => openSection("bookmarks", current.bookmarks, current.navItems[1].items)}
            className="inline-flex shrink-0 items-center gap-1 rounded-control px-2 py-1 text-muted transition-colors hover:bg-paper-2 hover:text-ink"
          >
            <Bookmark className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
            <span>{current.bookmarks}</span>
          </button>
        </div>

        {/* Main Before / After Stage */}
        <div id="sandbox-stage" role="tabpanel" aria-labelledby={`site-tab-${site}`} className="relative">
          <div
            ref={stageRef}
            onPointerMove={(e) => {
              if (!dragging) return;
              updateSplitFromPointer(e.clientX);
            }}
            onPointerUp={() => setDragging(false)}
            onPointerCancel={() => setDragging(false)}
            className={cx(
              "relative overflow-hidden bg-paper text-left",
              activeView.kind === "home" && realShot
                ? "aspect-[1600/925] w-full"
                : "min-h-[380px] p-4 sm:p-5",
            )}
          >
            {activeView.kind === "home" ? (
              <>
                {realShot ? (
                  <>
                    {/* BEFORE: Real Chrome screenshot */}
                    <div
                      className={cx(
                        "noise-layer absolute inset-0 z-[1]",
                        smoothTransition && "ink-blade-smooth",
                      )}
                      data-testid="noise-layer"
                      data-state={on ? "dissolved" : "exposed"}
                      aria-hidden={on}
                      style={
                        split > 0 && split < 100
                          ? { clipPath: `inset(0 0 0 ${split}%)`, opacity: 1 }
                          : undefined
                      }
                    >
                      <img
                        src={realShot.before}
                        alt={
                          isEn
                            ? `Real Chrome screenshot of ${currentMeta.tab} before Exscind Focus`
                            : `${currentMeta.tab} 开启 Exscind Focus 前的真实浏览器截图`
                        }
                        width={1600}
                        height={925}
                        fetchPriority={site === copy.sandbox.defaultSite ? "high" : "auto"}
                        decoding="async"
                        draggable={false}
                        className="h-full w-full select-none object-cover object-top"
                      />
                    </div>

                    {/* AFTER: Real Chrome screenshot with Exscind Focus active */}
                    <div
                      className={cx(
                        "absolute inset-0 z-[2]",
                        smoothTransition && "ink-blade-smooth transition-opacity",
                        split === 0 ? "pointer-events-none opacity-0" : "opacity-100",
                      )}
                      style={
                        split > 0 && split < 100
                          ? { clipPath: `inset(0 ${100 - split}% 0 0)` }
                          : undefined
                      }
                    >
                      <img
                        src={realShot.after}
                        alt={
                          isEn
                            ? `Real Chrome screenshot of ${currentMeta.tab} purified by Exscind Focus`
                            : `${currentMeta.tab} 开启 Exscind Focus 后的真实浏览器截图`
                        }
                        width={1600}
                        height={925}
                        decoding="async"
                        draggable={false}
                        className="h-full w-full select-none object-cover object-top"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    {/* Interactive fallback for login-gated sites (Zhihu, X, Xiaohongshu, Douyin) */}
                    <div
                      className={cx("noise-layer relative z-[1]", smoothTransition && "ink-blade-smooth")}
                      data-testid="noise-layer"
                      data-state={on ? "dissolved" : "exposed"}
                      aria-hidden={on}
                      style={
                        split > 0 && split < 100
                          ? { clipPath: `inset(0 0 0 ${split}%)`, opacity: 1 }
                          : undefined
                      }
                    >
                      {extraReady ? (
                        <PlatformNoiseView site={site} locale={locale} current={current} />
                      ) : (
                        <div className="min-h-[340px]" />
                      )}
                    </div>

                    <div
                      className={cx(
                        "absolute inset-0 z-[2] flex items-center justify-center bg-paper p-8",
                        smoothTransition && "ink-blade-smooth transition-opacity",
                        split === 0 ? "pointer-events-none opacity-0" : "opacity-100",
                      )}
                      style={
                        split > 0 && split < 100
                          ? { clipPath: `inset(0 ${100 - split}% 0 0)` }
                          : undefined
                      }
                    >
                      <div className="max-w-md text-center">
                        <span className="ink-tag ink-tag--in">
                          {isEn ? "Feed hidden" : "推荐流已收起"}
                        </span>
                        <p className="mt-4 text-base font-semibold text-ink">
                          {isEn ? "Search and subscriptions remain active." : "搜索框与个人订阅入口保持原样。"}
                        </p>
                        {site === "douyin" ? (
                          <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-muted">
                            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{copy.sandbox.douyinScrollLocked}</span>
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </>
                )}

                {/* Compositor-only transform optical blade divider (never animates left) */}
                <div className="ink-blade-track">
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
                    className={cx("h-full w-full pointer-events-none", smoothTransition && "ink-blade-line-smooth")}
                    style={{ transform: `translateX(${split}%)` }}
                  >
                    <span
                      className="ink-blade-line"
                      style={{ transform: split === 100 ? "translateX(-2px)" : "translateX(0)" }}
                    >
                      <span
                        aria-hidden="true"
                        className={cx(
                          "absolute top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-ink bg-paper text-ink",
                          split === 0 ? "left-2" : split === 100 ? "right-2" : "-left-[17px]",
                        )}
                      >
                        <MoveHorizontal className="h-4 w-4" />
                      </span>
                    </span>
                  </div>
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

        {/* Solid flat caption bar below capture — NEVER blurred floating badge over screenshot */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule bg-paper-2 px-4 py-2.5 text-sm">
          <div className="min-w-0 flex-1">
            <p
              data-state={on ? "on" : "off"}
              aria-hidden={!on}
              className={cx("calm-line truncate font-semibold text-ink", !on && "sr-only")}
            >
              {copy.sandbox.calm}
            </p>
            {!on ? (
              <p className="truncate text-muted">{copy.sandbox.trapsOff(baitCount)}</p>
            ) : (
              <p className="truncate text-xs text-muted">{copy.sandbox.trapsOn(baitCount)}</p>
            )}
            {activeView.kind === "home" && feedback ? (
              <p role="status" className="mt-0.5 text-xs text-accent-soft-ink">
                {feedback}
              </p>
            ) : null}
          </div>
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
            className="ink-btn ink-btn--sm shrink-0"
          >
            {demoRunning ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isEn ? "Pause" : "暂停"}</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isEn ? "Watch the cut" : "看一刀切净"}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Clean wrapping Ink platform tabs (zero clipping, zero scrollbar) */}
      <div
        role="tablist"
        aria-label={copy.sandbox.sitesLabel}
        className="mt-4 flex flex-wrap items-center gap-1.5"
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
                "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control border px-3 py-1.5 text-sm font-semibold transition-colors",
                selected
                  ? "border-ink bg-ink text-paper"
                  : "border-rule bg-paper-2 text-ink-2 hover:border-ink hover:text-ink",
              )}
            >
              <SiteLogo
                site={id}
                locale={locale}
                className={cx("h-3.5 w-3.5", selected ? "text-paper" : "text-muted")}
              />
              <span>{item.tab}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
