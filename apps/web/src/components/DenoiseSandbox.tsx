import { useEffect, useRef, useState } from "react";
import type { CopyLocale } from "@aegis/core";
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Clock,
  EyeOff,
  FolderHeart,
  Layers,
  Lock,
  MoveHorizontal,
  Radio,
  Search,
  Sparkles,
  UserCheck,
} from "lucide-react";
import type { LandingCopy, SandboxItemCopy } from "../copy/landing";
import { cx } from "../lib/cx";
import { SiteLogo } from "./MotionPrimitives";
import { PlatformNoiseView, type SandboxSiteId } from "./PlatformMockups";

const SITE_ORDER = [
  "bilibili",
  "youtube",
  "zhihu",
  "x",
  "xiaohongshu",
  "douyin",
] as const satisfies readonly SandboxSiteId[];

const SITE_HOST: Record<SandboxSiteId, string> = {
  bilibili: "www.bilibili.com",
  youtube: "www.youtube.com",
  zhihu: "www.zhihu.com",
  x: "x.com/home",
  xiaohongshu: "www.xiaohongshu.com/explore",
  douyin: "www.douyin.com",
};

const SITE_BRAND_COLOR: Record<SandboxSiteId, string> = {
  bilibili: "text-[#FB7299]",
  youtube: "text-[#EF4444]",
  zhihu: "text-[#3B82F6]",
  x: "text-white",
  xiaohongshu: "text-[#F43F5E]",
  douyin: "text-[#2EECE6]",
};

const NAV_ICONS = [UserCheck, FolderHeart, Clock, Layers] as const;

type SandboxActiveView =
  | { readonly kind: "home" }
  | {
      readonly kind: "section";
      readonly id: string;
      readonly title: string;
      readonly items: readonly SandboxItemCopy[];
    }
  | {
      readonly kind: "search";
      readonly query: string;
      readonly items: readonly SandboxItemCopy[];
    };

interface DenoiseSandboxProps {
  readonly copy: LandingCopy;
  readonly locale: CopyLocale;
}

export function DenoiseSandbox({ copy, locale }: DenoiseSandboxProps) {
  const [site, setSite] = useState<SandboxSiteId>("bilibili");
  const [split, setSplit] = useState<number>(0);
  const [query, setQuery] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<SandboxActiveView>({ kind: "home" });
  const [dragging, setDragging] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const on = split >= 50;
  const current = copy.sandbox[site];

  useEffect(() => {
    setFeedback(null);
    setActiveView({ kind: "home" });
  }, [site, locale]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const updateSplitFromPointer = (clientX: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const pct = Math.round(((clientX - rect.left) / Math.max(1, rect.width)) * 100);
    setSplit(Math.max(0, Math.min(100, pct)));
  };

  const openSection = (id: string, title: string, items: readonly SandboxItemCopy[]) => {
    setSplit(100);
    setActiveView({ kind: "section", id, title, items });
    setFeedback(copy.sandbox.quickJumpFeedback(title));
  };

  return (
    <section
      id="sandbox"
      translate="no"
      aria-label={copy.sandbox.label}
      data-testid="denoise-sandbox"
      data-site={site}
      data-denoised={on ? "true" : "false"}
      className="geist-surface notranslate relative mx-auto w-full overflow-hidden rounded-[14px]"
    >
      {/* Top Browser Chrome */}
      <div className="flex flex-wrap items-center gap-3 border-b border-white/[0.08] bg-[#0A0A0C] px-4 py-2.5">
        <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        </div>

        <div
          role="tablist"
          aria-label={copy.sandbox.sitesLabel}
          className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto overflow-y-hidden py-0.5"
        >
          {SITE_ORDER.map((id) => {
            const item = copy.sandbox[id];
            const selected = id === site;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                id={`site-tab-${id}`}
                aria-selected={selected}
                aria-controls="sandbox-stage"
                onClick={() => setSite(id)}
                className={cx(
                  "relative inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium transition-colors",
                  selected
                    ? "border-white/15 bg-white/[0.08] text-white"
                    : "border-transparent text-zinc-400 hover:text-zinc-100",
                )}
              >
                <SiteLogo
                  site={id}
                  locale={locale}
                  className={cx("h-3.5 w-3.5", selected ? SITE_BRAND_COLOR[id] : "")}
                />
                <span>{item.tab}</span>
              </button>
            );
          })}
        </div>

        <p className="hidden shrink-0 items-center gap-2 font-mono text-[11px] sm:flex">
          <span
            className={cx("h-1.5 w-1.5 rounded-full", on ? "bg-emerald-400" : "bg-amber-400/90")}
            aria-hidden="true"
          />
          <span className={on ? "font-medium text-emerald-300" : "font-medium text-amber-300/90"}>
            {on ? copy.sandbox.active : copy.sandbox.exposed}
          </span>
        </p>
      </div>

      {/* Browser Stage */}
      <div id="sandbox-stage" role="tabpanel" aria-labelledby={`site-tab-${site}`} className="relative">
        {/* Address Pill + Preserved Search Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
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
          className="flex flex-wrap items-center gap-3 border-b border-white/[0.06] bg-[#0B0B0E] px-4 py-2.5"
        >
          <div className="hidden items-center gap-2 rounded-md border border-white/[0.08] bg-[#050506] px-2.5 py-1.5 font-mono text-[11px] text-zinc-400 md:flex">
            <span
              className={cx("h-1.5 w-1.5 rounded-full", on ? "bg-emerald-400" : "bg-amber-400/90")}
              aria-hidden="true"
            />
            <span>{SITE_HOST[site]}</span>
          </div>
          <div className="flex h-9 min-w-[200px] flex-1 items-center gap-2.5 rounded-lg border border-white/10 bg-[#050506] px-3 transition-colors focus-within:border-white/35">
            <Search className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
            <input
              ref={searchInputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-transparent text-[13px] text-zinc-100 outline-none placeholder:text-zinc-500"
              placeholder={current.search}
              aria-label={current.search}
            />
            <button
              type="button"
              aria-label={copy.sandbox.searchShortcut}
              onClick={() => searchInputRef.current?.focus()}
              className="hidden rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 transition-colors hover:border-white/25 hover:text-zinc-200 sm:inline"
            >
              ⌘K
            </button>
          </div>
        </form>

        <div className="relative grid min-h-[380px] md:grid-cols-[268px_minmax(0,1fr)]">
          {/* Preserved Left Subscriptions & Direct Navigation Sidebar */}
          <aside className="flex flex-col justify-between border-b border-white/[0.06] bg-[#08080A] p-3.5 text-left md:absolute md:inset-y-0 md:left-0 md:z-[1] md:w-[268px] md:overflow-hidden md:border-b-0 md:border-r">
            <div className="library-scroll min-h-0 flex-1 overflow-y-auto pr-1">
              <div className="flex items-center justify-between gap-2 px-1">
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-zinc-500">
                  {current.subsTitle}
                </p>
                {activeView.kind !== "home" ? (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveView({ kind: "home" });
                      setFeedback(null);
                    }}
                    className="font-mono text-[10px] text-zinc-400 transition-colors hover:text-white"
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
                            ? "bg-white/[0.1] text-white"
                            : "text-zinc-300 hover:bg-white/[0.05] hover:text-white",
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <Icon className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
                          <span className="truncate">{item.label}</span>
                        </span>
                        <span className="shrink-0 rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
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
                              className="flex w-full min-w-0 items-baseline gap-1.5 rounded-md px-2.5 py-0.5 text-left transition-colors hover:bg-white/[0.05]"
                            >
                              <span className="min-w-0 flex-1 truncate text-[11px] leading-[1.35] text-zinc-200">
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
                  "mt-3 flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-[12px] font-medium transition-colors",
                  activeView.kind === "section" && activeView.id === "bookmarks"
                    ? "border-white/30 bg-white/[0.08] text-white"
                    : "border-white/10 bg-white/[0.03] text-zinc-200 hover:border-white/25 hover:bg-white/[0.07]",
                )}
              >
                <span className="flex items-center gap-2">
                  <Bookmark className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
                  <span>{current.bookmarks}</span>
                </span>
                <span className="font-mono text-[10px] text-zinc-500">→</span>
              </button>
            </div>

            {/* Creators or Douyin Shield Status Footer */}
            <div className="mt-3 shrink-0 border-t border-white/[0.06] pt-3">
              <p className="px-1 font-mono text-[10px] uppercase tracking-[0.11em] text-zinc-500">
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
                      className="flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-left transition-colors hover:bg-white/[0.05]"
                    >
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] font-mono text-[9px] font-semibold text-zinc-200">
                        {creator.handle}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11.5px] font-medium text-zinc-200">
                          {creator.name}
                        </span>
                        <span className="block truncate text-[10px] text-zinc-500">
                          {creator.note}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              {current.mutedEntries ? (
                <div className="mt-3 rounded-lg border border-white/[0.07] bg-[#050506] p-2">
                  <p className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-zinc-500">
                    {copy.sandbox.hiddenEntriesLabel}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {current.mutedEntries.map((entry) => (
                      <span
                        key={entry}
                        className={cx(
                          "rounded px-1.5 py-0.5 text-[10px]",
                          on
                            ? "border border-white/[0.05] bg-white/[0.02] text-zinc-600 line-through"
                            : "border border-[#2EECE6]/25 bg-[#2EECE6]/10 text-[#2EECE6]",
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
            className="relative min-h-[340px] overflow-hidden bg-[#050506] p-4 text-left md:col-start-2"
          >
            {activeView.kind === "home" ? (
              <>
                {/* Layer A: Platform Noisy Feed */}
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
                  <PlatformNoiseView site={site} locale={locale} current={current} />
                </div>

                {/* Layer B: Purified Monochrome Calm Sanctuary */}
                <div
                  className={cx(
                    "absolute inset-0 z-[2] flex items-center justify-center bg-[#070709] p-6 transition-opacity duration-200",
                    split === 0 ? "pointer-events-none opacity-0" : "opacity-100",
                  )}
                  style={
                    split > 0 && split < 100
                      ? { clipPath: `inset(0 ${100 - split}% 0 0)` }
                      : undefined
                  }
                >
                  <div className="w-full max-w-lg rounded-xl border border-white/12 bg-[#0D0D10] p-6 text-center shadow-[0_24px_64px_-24px_rgba(0,0,0,0.9)]">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 font-mono text-[11px] font-medium text-zinc-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                      {copy.sandbox.sanctuaryBadge}
                    </span>
                    <p
                      data-state={on ? "on" : "off"}
                      aria-hidden={!on}
                      className="calm-line mt-3 font-editorial text-[19px] leading-[1.6] text-zinc-100"
                    >
                      {copy.sandbox.calm}
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      {current.navItems.slice(0, 3).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => openSection(item.id, item.label, item.items)}
                          className="btn-tactile rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11.5px] text-zinc-300 hover:border-white/30 hover:text-white"
                        >
                          {item.label} →
                        </button>
                      ))}
                    </div>
                    {site === "douyin" ? (
                      <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#2EECE6]/25 bg-[#2EECE6]/10 px-3 py-1 text-[11px] text-[#2EECE6]">
                        <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>{copy.sandbox.douyinScrollLocked}</span>
                      </p>
                    ) : null}
                    {feedback ? (
                      <p role="status" className="mt-3 font-mono text-[11.5px] text-emerald-400">
                        {feedback}
                      </p>
                    ) : null}
                  </div>
                </div>

                {/* Always-Discoverable Optical Blade Handle */}
                <div
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setDragging(true);
                    updateSplitFromPointer(e.clientX);
                  }}
                  aria-hidden="true"
                  className="blade-line group absolute inset-y-0 z-[3] w-px cursor-ew-resize touch-none"
                  style={{ left: split === 0 ? "0px" : split === 100 ? "calc(100% - 1px)" : `${split}%` }}
                >
                  <span
                    className={cx(
                      "absolute top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-[#0A0A0C] text-white shadow-lg transition-transform group-hover:scale-110",
                      split === 0 ? "-left-3" : split === 100 ? "right-1" : "left-1/2 -translate-x-1/2",
                    )}
                  >
                    <MoveHorizontal className="h-3.5 w-3.5" />
                  </span>
                </div>
              </>
            ) : (
              /* Chronological Destination Content Panel when User Clicks Sidebar or Searches */
              <div className="flex h-full flex-col justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#09090C] p-5">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
                    <div>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{copy.sandbox.chronologicalBadge}</span>
                      </span>
                      <h3 className="mt-1 text-[16px] font-medium text-white">
                        {activeView.kind === "search"
                          ? copy.sandbox.searchResultsTitle(activeView.query)
                          : activeView.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveView({ kind: "home" });
                        setFeedback(null);
                      }}
                      className="btn-tactile inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[11.5px] font-medium text-zinc-200 hover:border-white/35 hover:text-white"
                    >
                      <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                      <span>{copy.sandbox.backToHome}</span>
                    </button>
                  </div>

                  <ul className="mt-4 space-y-2.5">
                    {activeView.items.map((item) => (
                      <li
                        key={item.title}
                        className="rounded-lg border border-white/[0.08] bg-[#0D0D11] p-3.5 transition-colors hover:border-white/20"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-300">
                            <Radio className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                            <span>{item.author}</span>
                          </span>
                          <span className="rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium text-zinc-300">
                            {item.tag}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[13.5px] font-medium leading-[1.45] text-white">
                          {item.title}
                        </p>
                        <p className="mt-1 font-mono text-[11px] text-zinc-500">{item.meta}</p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
                  {feedback ? (
                    <p role="status" className="font-mono text-[11.5px] text-emerald-400">
                      {feedback}
                    </p>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-400">
                      <Sparkles className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      <span>{current.notices}</span>
                    </span>
                  )}
                  {site === "douyin" ? (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#2EECE6]">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      <span>{copy.sandbox.douyinScrollLocked}</span>
                    </span>
                  ) : null}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Live Shield Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] bg-[#070709] px-5 py-2 font-mono text-[10.5px] text-zinc-400">
        <span className="truncate text-zinc-400">{current.shieldSummary}</span>
        <span className={on ? "shrink-0 text-emerald-400" : "shrink-0 text-zinc-500"}>
          {on ? copy.sandbox.activeLabel : copy.sandbox.standbyLabel}
        </span>
      </div>

      {/* Surgical Control Dock with Hairline Range Scrubber */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] bg-[#0A0A0C] px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-2.5 text-[12.5px]">
          <EyeOff
            className={cx("h-4 w-4", on ? "text-emerald-400" : "text-amber-400/90")}
            aria-hidden="true"
          />
          <span className={on ? "font-medium text-zinc-200" : "font-medium text-amber-300/90"}>
            {on ? copy.sandbox.trapsOn : copy.sandbox.trapsOff}
          </span>
          <label className="flex items-center gap-2 rounded border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10.5px] text-zinc-400">
            <span>{copy.sandbox.dragHint}</span>
            <input
              type="range"
              min={0}
              max={100}
              value={split}
              aria-label={copy.sandbox.dragLabel}
              onChange={(e) => {
                const next = Number(e.target.value);
                setSplit(next);
                if (next < 50) setActiveView({ kind: "home" });
              }}
              className="h-1 w-20 cursor-ew-resize accent-white sm:w-24"
            />
          </label>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[13px] font-medium text-zinc-100">{copy.sandbox.toggle}</span>
          <button
            type="button"
            role="switch"
            aria-label={copy.sandbox.toggle}
            aria-checked={on}
            onClick={() => {
              const nextOn = !on;
              setSplit(nextOn ? 100 : 0);
              if (!nextOn) setActiveView({ kind: "home" });
            }}
            className={cx(
              "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-colors",
              on ? "border-white bg-white" : "border-white/15 bg-zinc-800",
            )}
          >
            <span
              className={cx(
                "block h-4 w-4 rounded-full shadow-sm transition-transform",
                on ? "translate-x-5 bg-black" : "translate-x-0 bg-white",
              )}
            />
          </button>
        </div>
      </div>
    </section>
  );
}
