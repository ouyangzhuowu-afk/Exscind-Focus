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
      data-theme="dark"
      className="relative border-b border-white/[0.08] bg-[#050506] text-ink"
    >
      <div className="mx-auto grid w-full max-w-[1120px] gap-10 border-x border-white/[0.08] px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-12">
        <FadeUp className="lg:col-span-5">
          <p className="text-[13px] font-medium text-zinc-400">{copy.focus.eyebrow}</p>
          <h2 className="section-title mt-3">{copy.focus.title}</h2>
          <p className="mt-4 text-[16px] leading-[1.7] text-zinc-400">{copy.focus.body}</p>
          <ol className="mt-7 divide-y divide-white/[0.08] border-t border-white/[0.08]">
            {copy.focus.points.map((point, index) => (
              <li key={point} className="flex items-start gap-3.5 py-4">
                <span className="font-mono text-[12px] font-medium text-zinc-400 tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="text-[14px] leading-[1.7] text-zinc-300">{point}</p>
              </li>
            ))}
          </ol>
        </FadeUp>
        <div className="lg:col-span-7">
          <FrictionCard copy={copy} />
        </div>
      </div>
    </section>
  );
}
