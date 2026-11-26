import type { CopyLocale } from "@aegis/core";
import type { LandingCopy } from "../copy/landing";
import { FrictionCard } from "./FrictionCard";
import { CrosshairCorners, FadeUp } from "./MotionPrimitives";

interface FocusShowcaseProps {
  readonly copy: LandingCopy;
  readonly locale: CopyLocale;
}

export function FocusShowcase({ copy, locale }: FocusShowcaseProps) {
  return (
    <section
      id="method"
      data-theme="dark"
      className="relative border-b border-white/[0.08] bg-[#050506] text-ink"
    >
      <div className="relative mx-auto grid w-full max-w-[1120px] gap-10 border-x border-white/[0.08] px-5 py-24 sm:px-8 lg:grid-cols-12">
        <CrosshairCorners />

        <FadeUp className="lg:col-span-5">
          <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-zinc-500">
            {copy.focus.eyebrow}
          </p>
          <h2 className="font-editorial silver-ink mt-3 text-[30px] font-normal leading-[1.18] tracking-[-0.02em] sm:text-[38px]">
            {copy.focus.title}
          </h2>
          <p className="mt-4 text-[14.5px] leading-[1.8] text-zinc-400">{copy.focus.body}</p>
          <ol className="mt-7 divide-y divide-white/[0.08] border-t border-white/[0.08]">
            {copy.focus.points.map((point, index) => (
              <li key={point} className="flex items-start gap-3.5 py-4">
                <span className="font-mono text-[12px] font-medium text-zinc-500 tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="text-[13.5px] leading-[1.7] text-zinc-300">{point}</p>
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
