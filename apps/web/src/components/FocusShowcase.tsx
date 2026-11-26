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
      className="relative border-b border-white/[0.08] bg-black text-ink"
    >
      <div className="relative mx-auto grid w-full max-w-[1120px] gap-10 border-x border-white/[0.08] px-5 py-24 sm:px-8 lg:grid-cols-12">
        <CrosshairCorners />

        <FadeUp className="lg:col-span-5">
          <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-zinc-500">
            {copy.focus.eyebrow}
          </p>
          <h2
            className="mt-3 text-[28px] text-white sm:text-[34px]"
            style={{ letterSpacing: "-0.03em", lineHeight: 1.2, fontWeight: 600 }}
          >
            {copy.focus.title}
          </h2>
          <p className="mt-4 text-[15px] leading-[1.7] text-zinc-400">{copy.focus.body}</p>
          <ol className="mt-7 divide-y divide-white/[0.08] overflow-hidden rounded-lg border border-white/[0.08] bg-[#09090B]">
            {copy.focus.points.map((point, index) => (
              <li key={point} className="flex items-start gap-3.5 p-4">
                <span className="font-mono text-[12px] font-semibold text-zinc-500 tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="text-[13.5px] leading-[1.6] text-zinc-200">{point}</p>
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
