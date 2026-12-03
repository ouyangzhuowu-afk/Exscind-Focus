import type { LandingCopy } from "../copy/landing";
import { FrictionCard } from "./FrictionCard";
import { FadeUp } from "./MotionPrimitives";

interface FocusShowcaseProps {
  readonly copy: LandingCopy;
}

export function FocusShowcase({ copy }: FocusShowcaseProps) {
  return (
    <section
      id="method"
      data-theme="light"
      className="relative scroll-mt-20 bg-white text-[#111318]"
    >
      <div className="mx-auto grid w-full max-w-[1160px] items-center gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-12">
        <FadeUp className="lg:col-span-5">
          <p className="font-mono text-[12px] font-medium text-teal-700">{copy.focus.eyebrow}</p>
          <h2 className="section-title mt-3">{copy.focus.title}</h2>
          <p className="mt-4 text-[16px] leading-[1.75] text-slate-600">{copy.focus.body}</p>
          <ol className="mt-8 divide-y divide-slate-200/80 border-t border-slate-200/80">
            {copy.focus.points.map((point, index) => (
              <li key={point} className="flex items-start gap-4 py-4">
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-50 font-mono text-[11px] font-semibold text-teal-800 tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="text-[14.5px] leading-[1.7] text-slate-700">{point}</p>
              </li>
            ))}
          </ol>
        </FadeUp>
        <div className="lg:col-span-7">
          <div className="airy-sage-stage rounded-[28px] p-4 sm:p-7">
            <FrictionCard copy={copy} />
          </div>
        </div>
      </div>
    </section>
  );
}
