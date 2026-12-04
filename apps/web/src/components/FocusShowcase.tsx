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
      className="relative scroll-mt-20 bg-white text-[#111111]"
    >
      <div className="mx-auto grid w-full max-w-[1160px] items-center gap-12 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-12 lg:gap-16">
        <FadeUp className="lg:col-span-5">
          <h2 className="section-title">{copy.focus.title}</h2>
          <p className="mt-4 text-[16px] leading-[1.75] text-[#6B7280]">{copy.focus.body}</p>
          <ul className="mt-8 space-y-4 border-t border-black/[0.07] pt-6">
            {copy.focus.points.map((point) => (
              <li key={point} className="text-[14.5px] leading-[1.7] text-[#4B5563]">
                {point}
              </li>
            ))}
          </ul>
        </FadeUp>
        <div className="scroll-stage lg:col-span-7">
          <div className="stage-apricot rounded-[30px] p-4 sm:p-8">
            <FrictionCard copy={copy} />
          </div>
        </div>
      </div>
    </section>
  );
}
