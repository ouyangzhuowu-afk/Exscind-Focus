import type { CopyLocale } from "@aegis/core";
import type { LandingCopy } from "../copy/landing";
import { FrictionCard } from "./FrictionCard";

interface FocusShowcaseProps {
  readonly copy: LandingCopy;
  readonly locale: CopyLocale;
}

export function FocusShowcase({ copy, locale }: FocusShowcaseProps) {
  return (
    <section id="method" data-theme="dark" className="bg-canvas text-ink">
      <div className="mx-auto grid w-full max-w-[1120px] gap-10 px-5 py-20 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="font-mono text-[12px] text-sage">{copy.focus.eyebrow}</p>
          <h2
            className="mt-3 text-[28px] text-ink"
            style={{ letterSpacing: "-0.025em", lineHeight: 1.25, fontWeight: 600 }}
          >
            {copy.focus.title}
          </h2>
          <p className="mt-4 text-[15px] leading-[1.65] text-muted">{copy.focus.body}</p>
          <ol className="mt-6 space-y-4">
            {copy.focus.points.map((point, index) => (
              <li key={point} className="border-t border-border pt-4">
                <span className="font-mono text-[12px] text-muted tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="mt-2 text-[14px] leading-[1.65] text-ink">{point}</p>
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
