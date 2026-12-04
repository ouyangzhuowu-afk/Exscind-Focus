import { ArrowLeft, Lock } from "lucide-react";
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
    <div className="flex h-full flex-col justify-between gap-4 bg-paper p-1">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink pb-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="text-base font-bold text-ink">
              {activeView.kind === "search"
                ? searchResultsTitle(activeView.query)
                : activeView.title}
            </h3>
            <span className="ink-tag ink-tag--in">{chronologicalBadge}</span>
          </div>
          <button
            type="button"
            onClick={onBackHome}
            className="ink-btn ink-btn--sm"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{backToHomeLabel}</span>
          </button>
        </div>

        <ul className="divide-y divide-rule">
          {activeView.items.map((item) => (
            <li key={item.title} className="py-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                <span>{item.author}</span>
                <span className="ink-tag ink-tag--out">{item.tag}</span>
              </div>
              <p className="mt-1 text-sm font-semibold text-ink">{item.title}</p>
              <p className="mt-0.5 text-xs text-muted">{item.meta}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-3 text-xs">
        {feedback ? (
          <p role="status" className="font-semibold text-accent-soft-ink">
            {feedback}
          </p>
        ) : (
          <span className="text-muted">{notices}</span>
        )}
        {showDouyinLock ? (
          <span className="inline-flex items-center gap-1 font-semibold text-ink-2">
            <Lock className="h-3 w-3" aria-hidden="true" />
            <span>{douyinScrollLocked}</span>
          </span>
        ) : null}
      </div>
    </div>
  );
}
