import type { CopyLocale } from "@aegis/core";
import type { LandingCopy } from "../copy/landing";
import { FrictionCard } from "./FrictionCard";
import { FadeUp } from "./MotionPrimitives";

interface FocusShowcaseProps {
  readonly copy: LandingCopy;
  readonly locale: CopyLocale;
}

export function FocusShowcase({ copy, locale }: FocusShowcaseProps) {
  return (
    <section
      id="method"
      data-theme="dark"
      className="border-b border-white/[0.08] bg-[#131312] text-[#ECE9E1]"
    >
      <div className="mx-auto grid w-full max-w-[1160px] gap-12 px-5 py-24 sm:px-8 sm:py-28 lg:grid-cols-12">
        <FadeUp className="lg:col-span-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E8A80]">
            03 / {copy.focus.eyebrow}
          </p>
          <h2 className="font-editorial mt-4 text-[30px] font-normal leading-[1.18] tracking-[-0.02em] text-[#ECE9E1] sm:text-[42px]">
            {copy.focus.title}
          </h2>
          <p className="mt-5 text-[15px] leading-[1.8] text-[#A39F95]">{copy.focus.body}</p>
          <ol className="mt-8 divide-y divide-white/10 border-t border-white/10">
            {copy.focus.points.map((point, index) => (
              <li key={point} className="flex items-start gap-4 py-4">
                <span className="font-mono text-[12px] text-[#8E8A80] tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="text-[13.5px] leading-[1.7] text-[#D8D4CA]">{point}</p>
              </li>
            ))}
          </ol>
        </FadeUp>
        <div className="lg:col-span-7">
          <FrictionCard copy={copy} locale={locale} />
        </div>
      </div>
    </section>
  );
}
