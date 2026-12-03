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
    <div className="flex h-full flex-col justify-between gap-4 rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/75 pb-3">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[12px] font-medium text-teal-700">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{chronologicalBadge}</span>
            </span>
            <h3 className="mt-1 text-[16px] font-semibold text-[#111318]">
              {activeView.kind === "search"
                ? searchResultsTitle(activeView.query)
                : activeView.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onBackHome}
            className="btn-tactile inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[12px] font-medium text-slate-700 hover:border-slate-300 hover:bg-white hover:text-[#111318]"
          >
            <ArrowLeft className="h-3 w-3" aria-hidden="true" />
            <span>{backToHomeLabel}</span>
          </button>
        </div>

        <ul className="mt-4 space-y-2.5">
          {activeView.items.map((item) => (
            <li
              key={item.title}
              className="rounded-xl border border-slate-200/80 bg-[#FAFBFD] p-3.5 transition-colors hover:border-teal-200 hover:bg-white"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-slate-600">
                  <Radio className="h-3 w-3 text-teal-600" aria-hidden="true" />
                  <span>{item.author}</span>
                </span>
                <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[11.5px] font-medium text-slate-600">
                  {item.tag}
                </span>
              </div>
              <p className="mt-1.5 text-[14px] font-medium leading-[1.45] text-[#111318]">
                {item.title}
              </p>
              <p className="mt-1 font-mono text-[12px] text-slate-500">{item.meta}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/75 pt-3">
        {feedback ? (
          <p role="status" className="font-mono text-[12px] font-medium text-teal-700">
            {feedback}
          </p>
        ) : (
          <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-slate-500">
            <Sparkles className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
            <span>{notices}</span>
          </span>
        )}
        {showDouyinLock ? (
          <span className="inline-flex items-center gap-1 text-[12px] font-medium text-cyan-800">
            <Lock className="h-3 w-3" aria-hidden="true" />
            <span>{douyinScrollLocked}</span>
          </span>
        ) : null}
      </div>
    </div>
  );
}
