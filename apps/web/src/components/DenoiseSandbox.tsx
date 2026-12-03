import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { CopyLocale } from "@aegis/core";
import {
  Bookmark,
  Clock,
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
      className="notranslate relative mx-auto w-full scroll-mt-24"
    >
      {/* Luminous atmospheric stage cradling a genuinely clean browser window */}
      <div className="stage-horizon rounded-[26px] p-3.5 sm:rounded-[30px] sm:p-7 md:p-9">
        <div className="stage-window overflow-hidden rounded-[16px]">
          {/* Clean Chrome-like top toolbar: macOS dots + URL/Search + quiet Focus Switch */}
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
            className="flex flex-col items-stretch gap-2.5 border-b border-black/[0.06] bg-[#FAFAFB] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
              </div>
              <span className="hidden text-[12px] text-neutral-400 md:inline">
                {SITE_HOST[site]}
              </span>
              <div className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-full bg-white px-3.5 ring-1 ring-black/[0.07] transition-shadow focus-within:ring-black/25">
                <Search className="h-3.5 w-3.5 shrink-0 text-neutral-400" aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full min-w-0 bg-transparent text-[13px] text-[#111111] outline-none placeholder:text-neutral-400"
                  placeholder={currentMeta.search}
                  aria-label={currentMeta.search}
                />
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-2.5 sm:justify-end">
              <span className="text-[12.5px] font-medium text-[#111111]">{copy.sandbox.toggle}</span>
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
                  "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors",
                  on ? "bg-[#111111]" : "bg-neutral-300",
                )}
              >
                <span
                  className={cx(
                    "block h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
                    on ? "translate-x-5" : "translate-x-0",
                  )}
                />
              </button>
            </div>
          </form>

          {/* Browser Body */}
          <div id="sandbox-stage" role="tabpanel" aria-labelledby={`site-tab-${site}`} className="relative">
            <div className="relative grid min-h-[400px] md:grid-cols-[232px_minmax(0,1fr)]">
              {/* Quiet minimal preserved left navigation */}
              <aside className="hidden flex-col justify-between border-r border-black/[0.06] bg-white p-4 text-left md:absolute md:inset-y-0 md:left-0 md:z-[1] md:flex md:w-[232px] md:overflow-hidden">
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
                        className="text-[11.5px] font-medium text-[#111111] hover:underline"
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
                                ? "bg-[#F3F4F6] font-medium text-[#111111]"
                                : "font-medium text-neutral-700 hover:bg-[#F7F7F8] hover:text-[#111111]",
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
                                  className="flex w-full min-w-0 items-baseline rounded-md px-2 py-0.5 text-left transition-colors hover:bg-[#F7F7F8]"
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
                    className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[12.5px] font-medium text-neutral-700 transition-colors hover:bg-[#F7F7F8] hover:text-[#111111]"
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
                className="relative min-h-[380px] overflow-hidden bg-[#FAFAFB] p-4 sm:p-5 text-left md:col-start-2"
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
                        <div className="min-h-[340px]" />
                      )}
                    </div>

                    {/* Serene, unboxed pure-white purified canvas — ZERO card-inside-a-card */}
                    <div
                      className={cx(
                        "absolute inset-0 z-[2] flex items-center justify-center bg-white p-8 transition-opacity duration-200",
                        split === 0 ? "pointer-events-none opacity-0" : "opacity-100",
                      )}
                      style={
                        split > 0 && split < 100
                          ? { clipPath: `inset(0 ${100 - split}% 0 0)` }
                          : undefined
                      }
                    >
                      <div className="w-full max-w-md text-center">
                        <p
                          data-state={on ? "on" : "off"}
                          aria-hidden={!on}
                          className="calm-line text-[20px] font-medium leading-[1.55] tracking-[-0.015em] text-[#111111]"
                        >
                          {copy.sandbox.calm}
                        </p>
                        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                          {current.navItems.slice(0, 3).map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => openSection(item.id, item.label, item.items)}
                              className="btn-tactile rounded-full bg-[#F3F4F6] px-3.5 py-1.5 text-[12.5px] font-medium text-neutral-700 hover:bg-[#E8EAEE] hover:text-[#111111]"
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

                    {/* Minimal Optical Blade Handle */}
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
                      className="blade-line group absolute inset-y-0 z-[3] w-px cursor-ew-resize touch-none outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
                      style={{ left: split === 0 ? "0px" : split === 100 ? "calc(100% - 1px)" : `${split}%` }}
                    >
                      <span
                        aria-hidden="true"
                        className={cx(
                          "absolute top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#111111] shadow-md ring-1 ring-black/10 transition-transform group-hover:scale-110",
                          split === 0 ? "-left-3" : split === 100 ? "right-1" : "left-1/2 -translate-x-1/2",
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

      {/* Sider-style airy centered platform tabs BELOW the stage */}
      <div className="mt-6 flex flex-col items-center gap-3">
        <div
          role="tablist"
          aria-label={copy.sandbox.sitesLabel}
          className="library-scroll flex max-w-full items-center gap-1 overflow-x-auto px-1 py-1 sm:gap-2"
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
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[13.5px] transition-colors",
                  selected
                    ? "bg-[#F1F2F5] font-medium text-[#111111]"
                    : "text-neutral-500 hover:text-[#111111]",
                )}
              >
                <SiteLogo
                  site={id}
                  locale={locale}
                  className={cx("h-3.5 w-3.5", selected ? "text-[#111111]" : "text-neutral-400")}
                />
                <span>{item.tab}</span>
              </button>
            );
          })}
        </div>

        <p className="text-center text-[12.5px] text-[#868E96]">
          {on ? copy.sandbox.trapsOn(baitCount) : copy.sandbox.trapsOff(baitCount)}
        </p>
      </div>
    </section>
  );
}
