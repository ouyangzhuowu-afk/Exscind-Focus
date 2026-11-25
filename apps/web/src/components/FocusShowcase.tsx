import type { CopyLocale } from "@aegis/core";
import { Lock } from "lucide-react";
import type { LandingCopy } from "../copy/landing";
import { FrictionCard } from "./FrictionCard";

interface FocusShowcaseProps {
  readonly copy: LandingCopy;
  readonly locale: CopyLocale;
}

export function FocusShowcase({ copy, locale }: FocusShowcaseProps) {
  return (
    <section
      id="method"
      data-theme="dark"
      className="relative overflow-hidden border-t border-border bg-canvas text-ink"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(50% 45% at 80% 20%, rgba(95, 163, 135, 0.12), transparent 70%)",
        }}
      />
      <div className="relative mx-auto grid w-full max-w-[1120px] gap-10 px-5 py-24 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 font-mono text-[11.5px] text-sage">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.focus.eyebrow}</span>
          </span>
          <h2
            className="mt-4 text-[28px] text-ink sm:text-[32px]"
            style={{ letterSpacing: "-0.025em", lineHeight: 1.22, fontWeight: 600 }}
          >
            {copy.focus.title}
          </h2>
          <p className="mt-4 text-[15px] leading-[1.7] text-muted">{copy.focus.body}</p>
          <ol className="mt-7 space-y-3">
            {copy.focus.points.map((point, index) => (
              <li
                key={point}
                className="flex items-start gap-3.5 rounded-xl border border-border bg-card/60 p-4"
              >
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-sage-soft font-mono text-[11.5px] font-semibold text-sage tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="text-[13.5px] leading-[1.6] text-ink">{point}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="lg:col-span-7">
          <FrictionCard copy={copy} locale={locale} />
        </div>
      </div>
    </section>
  );
}
