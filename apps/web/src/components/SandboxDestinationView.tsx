import { ArrowLeft, CheckCircle2, Lock, Radio, Sparkles } from "lucide-react";
import type { SandboxItemCopy } from "../copy/landing";

export type SandboxActiveView =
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

export interface SandboxDestinationViewProps {
  readonly activeView: Exclude<SandboxActiveView, { readonly kind: "home" }>;
  readonly chronologicalBadge: string;
  readonly searchResultsTitle: (query: string) => string;
  readonly backToHomeLabel: string;
  readonly feedback: string | null;
  readonly notices: string;
  readonly showDouyinLock: boolean;
  readonly douyinScrollLocked: string;
  readonly onBackHome: () => void;
}

export function SandboxDestinationView({
  activeView,
  chronologicalBadge,
  searchResultsTitle,
  backToHomeLabel,
  feedback,
  notices,
  showDouyinLock,
  douyinScrollLocked,
  onBackHome,
}: SandboxDestinationViewProps) {
  return (
    <div className="flex h-full flex-col justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#09090C] p-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{chronologicalBadge}</span>
            </span>
            <h3 className="mt-1 text-[16px] font-medium text-white">
              {activeView.kind === "search"
                ? searchResultsTitle(activeView.query)
                : activeView.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onBackHome}
            className="btn-tactile inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[12px] font-medium text-zinc-200 hover:border-white/35 hover:text-white"
          >
            <ArrowLeft className="h-3 w-3" aria-hidden="true" />
            <span>{backToHomeLabel}</span>
          </button>
        </div>

        <ul className="mt-4 space-y-2.5">
          {activeView.items.map((item) => (
            <li
              key={item.title}
              className="rounded-lg border border-white/[0.08] bg-[#0D0D11] p-3.5 transition-colors hover:border-white/20"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-zinc-300">
                  <Radio className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                  <span>{item.author}</span>
                </span>
                <span className="rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[12px] font-medium text-zinc-300">
                  {item.tag}
                </span>
              </div>
              <p className="mt-1.5 text-[14px] font-medium leading-[1.45] text-white">
                {item.title}
              </p>
              <p className="mt-1 font-mono text-[12px] text-zinc-400">{item.meta}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
        {feedback ? (
          <p role="status" className="font-mono text-[12px] text-emerald-400">
            {feedback}
          </p>
        ) : (
          <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-zinc-400">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            <span>{notices}</span>
          </span>
        )}
        {showDouyinLock ? (
          <span className="inline-flex items-center gap-1 text-[12px] text-[#2EECE6]">
            <Lock className="h-3 w-3" aria-hidden="true" />
            <span>{douyinScrollLocked}</span>
          </span>
        ) : null}
      </div>
    </div>
  );
}
