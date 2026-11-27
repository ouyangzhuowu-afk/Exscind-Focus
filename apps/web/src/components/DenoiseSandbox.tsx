import { useEffect, useRef, useState } from "react";
import type { CopyLocale } from "@aegis/core";
import { Bookmark, EyeOff, MoveHorizontal, Search } from "lucide-react";
import type { LandingCopy } from "../copy/landing";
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

const SITE_RULE_SNIPPET: Record<SandboxSiteId, string> = {
  bilibili: 'html[data-aegis-site="bilibili"] .bili-feed4 .feed-card { display: none !important }',
  youtube: 'html[data-aegis-site="youtube"] ytd-rich-grid-renderer { display: none !important }',
  zhihu: 'html[data-aegis-site="zhihu"] .Topstory-recommend { display: none !important }',
  x: 'html[data-aegis-site="x"] [data-testid="primaryColumn"] section { display: none !important }',
  xiaohongshu: 'html[data-aegis-site="xiaohongshu"] #exploreFeeds { display: none !important }',
  douyin: 'html[data-aegis-site="douyin"] #slidelist { display: none !important }',
};

const SITE_BRAND_COLOR: Record<SandboxSiteId, string> = {
  bilibili: "text-[#FB7299]",
  youtube: "text-[#EF4444]",
  zhihu: "text-[#3B82F6]",
  x: "text-white",
  xiaohongshu: "text-[#F43F5E]",
  douyin: "text-[#2EECE6]",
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
  const [dragging, setDragging] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const on = split >= 50;
  const current = copy.sandbox[site];

  useEffect(() => {
    setFeedback(null);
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

  return (
    <section
      id="sandbox"
      aria-label={copy.sandbox.label}
      data-testid="denoise-sandbox"
      data-site={site}
      data-denoised={on ? "true" : "false"}
      className="geist-surface relative mx-auto w-full overflow-hidden rounded-[14px]"
    >
      {/* Top Browser Chrome */}
      <div className="flex flex-wrap items-center gap-3 border-b border-white/[0.08] bg-[#0A0A0C] px-4 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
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
                  "relative inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12px] font-medium transition-colors",
                  selected
                    ? "border-white/15 bg-white/[0.08] text-white"
                    : "border-transparent text-zinc-400 hover:text-zinc-100",
                )}
              >
                <SiteLogo
                  site={id}
                  className={cx("h-3.5 w-3.5", selected ? SITE_BRAND_COLOR[id] : "")}
                />
                <span>{item.tab}</span>
              </button>
            );
          })}
        </div>

        <div className="hidden items-center gap-2 rounded-md border border-white/[0.08] bg-[#050506] px-2.5 py-1 font-mono text-[11px] text-zinc-400 lg:flex">
          <span
            className={cx("h-1.5 w-1.5 rounded-full", on ? "bg-emerald-400" : "bg-amber-400/90")}
            aria-hidden="true"
          />
          <span>{SITE_HOST[site]}</span>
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
        {/* Preserved Search Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const q = query.trim();
            if (!q) {
              searchInputRef.current?.focus();
              return;
            }
            setSplit(100);
            setFeedback(copy.sandbox.searchFeedback(q));
          }}
          className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] bg-[#0B0B0E] px-4 py-3"
        >
          <div className="mx-auto flex h-9 w-full max-w-xl items-center gap-2.5 rounded-lg border border-white/10 bg-[#050506] px-3 transition-colors focus-within:border-white/35">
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

        <div className="grid min-h-[360px] md:grid-cols-[206px_minmax(0,1fr)]">
          {/* Preserved Left Subscriptions Sidebar */}
          <aside className="border-b border-white/[0.06] bg-[#08080A] p-4 text-left md:border-b-0 md:border-r">
            <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-zinc-500">
              {current.subsTitle}
            </p>
            <ul className="mt-3 space-y-1">
              {current.subs.map((item) => (
                <li key={item}>
                  <button
                    type="button"
                    onClick={() => {
                      setSplit(100);
                      setFeedback(copy.sandbox.quickJumpFeedback(item));
                    }}
                    className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12.5px] font-medium text-zinc-200 transition-colors hover:bg-white/[0.06] hover:text-white"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" aria-hidden="true" />
                    <span>{item}</span>
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                setSplit(100);
                setFeedback(copy.sandbox.quickJumpFeedback(current.bookmarks));
              }}
              className="mt-5 flex w-full items-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-2 text-left text-[12px] font-medium text-zinc-100 transition-colors hover:border-white/25 hover:bg-white/[0.08]"
            >
              <Bookmark className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
              <span>{current.bookmarks}</span>
            </button>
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
            className="relative min-h-[320px] overflow-hidden bg-[#050506] p-4 text-left"
          >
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
              <div className="max-w-lg rounded-xl border border-white/12 bg-[#0D0D10] p-6 text-center shadow-[0_24px_64px_-24px_rgba(0,0,0,0.9)]">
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
                  {current.subs.slice(0, 3).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setFeedback(copy.sandbox.quickJumpFeedback(s))}
                      className="btn-tactile rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11.5px] text-zinc-300 hover:border-white/30 hover:text-white"
                    >
                      {s} →
                    </button>
                  ))}
                </div>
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
              style={{ left: split === 0 ? "1px" : split === 100 ? "calc(100% - 1px)" : `${split}%` }}
            >
              <span
                className={cx(
                  "absolute top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-[#0A0A0C] text-white shadow-lg transition-transform group-hover:scale-110",
                  split === 0 ? "left-1" : split === 100 ? "right-1" : "left-1/2 -translate-x-1/2",
                )}
              >
                <MoveHorizontal className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Live Rule Injection Telemetry Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] bg-[#070709] px-5 py-2 font-mono text-[10.5px] text-zinc-500">
        <code className="truncate text-zinc-400">{SITE_RULE_SNIPPET[site]}</code>
        <span className={on ? "shrink-0 text-emerald-400" : "shrink-0 text-zinc-500"}>
          {on ? "ACTIVE · 0.00ms" : "STANDBY"}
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
              onChange={(e) => setSplit(Number(e.target.value))}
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
            onClick={() => setSplit(on ? 0 : 100)}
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
