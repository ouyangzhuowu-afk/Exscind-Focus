import { useState } from "react";
import type { LandingCopy, SiteCopy } from "../copy/landing";
import { BookmarkIcon, SearchIcon } from "./Icons";

const COVERS = ["#C4554A", "#C9842A", "#3E6F9A", "#7A4E78", "#3F7A55", "#A33B3B"] as const;

type SiteId = "bilibili" | "youtube" | "x";

const SITE_ORDER = ["bilibili", "youtube", "x"] as const satisfies readonly SiteId[];

interface DenoiseSandboxProps {
  readonly copy: LandingCopy;
}

export function DenoiseSandbox({ copy }: DenoiseSandboxProps) {
  const [site, setSite] = useState<SiteId>("bilibili");
  const [on, setOn] = useState(false);
  const current = siteCopy(copy, site);

  return (
    <section
      id="sandbox"
      aria-label={copy.sandbox.label}
      data-testid="denoise-sandbox"
      data-site={site}
      data-denoised={on ? "true" : "false"}
      className="mx-auto w-full max-w-[1020px] overflow-hidden rounded-[12px] border border-border bg-canvas"
    >
      <div className="flex h-11 items-center gap-3 border-b border-border bg-surface px-3">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-[#C4C2B8]" />
          <span className="h-2 w-2 rounded-full bg-[#C4C2B8]" />
          <span className="h-2 w-2 rounded-full bg-[#C4C2B8]" />
        </div>
        <div role="tablist" aria-label={copy.sandbox.sitesLabel} className="flex min-w-0 flex-1 gap-1">
          {SITE_ORDER.map((id) => {
            const item = siteCopy(copy, id);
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
                className={
                  selected
                    ? "shrink-0 border border-border bg-canvas px-2.5 py-1 text-[12px] text-ink"
                    : "shrink-0 px-2.5 py-1 text-[12px] text-muted"
                }
              >
                {item.tab}
              </button>
            );
          })}
        </div>
        <p className="hidden shrink-0 items-center gap-2 font-mono text-[12px] sm:flex">
          <span
            className={on ? "h-1.5 w-1.5 rounded-full bg-sage" : "h-1.5 w-1.5 rounded-full bg-ochre"}
            aria-hidden="true"
          />
          <span className={on ? "text-sage" : "text-ochre"}>
            {on ? copy.sandbox.active : copy.sandbox.exposed}
          </span>
        </p>
      </div>

      <div id="sandbox-stage" role="tabpanel" aria-labelledby={`site-tab-${site}`} className="relative">
        <div className="border-b border-border p-3">
          <label className="flex h-9 items-center gap-2 rounded-[6px] border border-border bg-surface px-3 focus-within:border-sage">
            <SearchIcon className="text-muted" />
            <input
              className="w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-muted"
              placeholder={current.search}
              aria-label={current.search}
            />
          </label>
        </div>
        <div className="grid min-h-[320px] md:grid-cols-[200px_minmax(0,1fr)]">
          <aside className="border-b border-border p-4 md:border-b-0 md:border-r">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              {current.subsTitle}
            </p>
            <ul className="mt-3 space-y-2">
              {current.subs.map((item) => (
                <li key={item} className="text-[13px] text-ink">
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-5 flex items-center gap-2 text-[13px] text-ink">
              <BookmarkIcon className="text-muted" />
              {current.bookmarks}
            </p>
          </aside>
          <div className="relative min-h-[280px] p-4">
            <p
              data-state={on ? "on" : "off"}
              aria-hidden={on ? "false" : "true"}
              className="calm-line pointer-events-none absolute inset-x-0 top-4 z-[2] px-8 text-center font-mono text-[13px] leading-6 text-muted"
            >
              {copy.sandbox.calm}
            </p>
            <div
              className="noise-layer relative z-[1] grid gap-3 lg:grid-cols-[minmax(0,1fr)_188px]"
              data-testid="noise-layer"
              data-state={on ? "dissolved" : "exposed"}
              aria-hidden={on ? "true" : "false"}
            >
              <div>
                <p className="mb-3 flex items-center gap-2 text-[12px] text-ink">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C4473A]" aria-hidden="true" />
                  <span className="font-mono">{current.notices}</span>
                </p>
                <div className="grid grid-cols-2 gap-2 xl:grid-cols-3">
                  {current.cards.map((card, index) => {
                    const cover = COVERS[index] ?? COVERS[0];
                    return (
                      <article key={card.title} className="overflow-hidden rounded-[10px] border border-border bg-surface">
                        <div className="relative h-16" style={{ background: cover }}>
                          <span className="absolute left-1.5 top-1.5 bg-surface px-1.5 py-0.5 font-mono text-[10px] text-ink">
                            {card.badge}
                          </span>
                        </div>
                        <div className="px-2 py-2">
                          <p className="text-[13px] leading-5 text-ink">{card.title}</p>
                          <p className="mt-1 font-mono text-[11px] text-muted tabular-nums">{card.meta}</p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
              <aside className="border-border lg:border-l lg:pl-3">
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                  {current.trendingTitle}
                </p>
                <ol className="mt-3 space-y-2">
                  {current.trending.map((item, index) => (
                    <li key={item} className="flex items-center gap-2 text-[13px] text-ink">
                      <span className="w-4 font-mono text-[11px] text-muted tabular-nums">{index + 1}</span>
                      <span className="min-w-0 flex-1">{item}</span>
                      {index === 0 ? (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#C4473A]" aria-hidden="true" />
                      ) : null}
                    </li>
                  ))}
                </ol>
              </aside>
            </div>
            <div className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center">
              <button
                type="button"
                role="switch"
                aria-checked={on}
                onClick={() => setOn((value) => !value)}
                className="pointer-events-auto flex items-center gap-3 rounded-full border border-border bg-surface px-4 py-2"
              >
                <span className="font-mono text-[13px] text-ink">{copy.sandbox.toggle}</span>
                <span className="toggle-track" data-on={on ? "true" : "false"} aria-hidden="true">
                  <span className="toggle-knob" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
      <p className="flex h-10 items-center border-t border-border px-4 font-mono text-[12px] text-muted tabular-nums" aria-live="polite">
        {on ? copy.sandbox.trapsOn : copy.sandbox.trapsOff}
      </p>
    </section>
  );
}

function siteCopy(copy: LandingCopy, site: SiteId): SiteCopy {
  switch (site) {
    case "bilibili":
      return copy.sandbox.bilibili;
    case "youtube":
      return copy.sandbox.youtube;
    case "x":
      return copy.sandbox.x;
    default: {
      const unexpected: never = site;
      throw new Error(`Unknown site: ${String(unexpected)}`);
    }
  }
}
