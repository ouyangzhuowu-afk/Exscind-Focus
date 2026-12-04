import type { LandingCopy } from "../copy/landing";
import { FrictionCard } from "./FrictionCard";
import { FadeUp } from "./MotionPrimitives";

interface FocusShowcaseProps {
  readonly copy: LandingCopy;
}

export function FocusShowcase({ copy }: FocusShowcaseProps) {
  const isZh = /[\u4e00-\u9fff]/.test(copy.focus.title);
  const splitPoint = isZh ? 5 : copy.focus.title.lastIndexOf(" ");

  return (
    <section
      id="method"
      data-theme="dark"
      className="obsidian-studio relative scroll-mt-20 overflow-hidden"
    >
      <div className="mx-auto grid w-full max-w-[1220px] items-center gap-12 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-12 lg:gap-16">
        <FadeUp className="lg:col-span-5">
          <p className="font-editorial text-[18px] italic text-indigo-300/90">
            {isZh ? "Focus Lock · 冷静专注锁" : "Focus Lock · Deliberate Friction"}
          </p>
          <h2 className="mt-3 text-[30px] font-medium leading-[1.2] tracking-[-0.028em] text-white sm:text-[44px]">
            {isZh ? (
              <>
                <span className="block">{copy.focus.title.slice(0, splitPoint)}</span>
                <span className="font-editorial-zh block font-semibold text-white">
                  {copy.focus.title.slice(splitPoint)}
                </span>
              </>
            ) : splitPoint > 0 ? (
              <>
                <span>{copy.focus.title.slice(0, splitPoint + 1)}</span>
                <span className="font-editorial italic font-normal text-indigo-200">
                  {copy.focus.title.slice(splitPoint + 1)}
                </span>
              </>
            ) : (
              copy.focus.title
            )}
          </h2>
          <p className="mt-5 text-[16px] leading-[1.75] text-slate-300/85">{copy.focus.body}</p>
          <ul className="mt-8 space-y-4 border-t border-white/[0.1] pt-6">
            {copy.focus.points.map((point) => (
              <li key={point} className="text-[14.5px] leading-[1.7] text-slate-300/90">
                {point}
              </li>
            ))}
          </ul>
        </FadeUp>

        <div className="scroll-stage lg:col-span-7">
          <div className="rounded-[30px] bg-white/[0.05] p-3.5 shadow-[0_32px_90px_-24px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.14)] ring-1 ring-white/[0.1] backdrop-blur-md sm:p-6">
            <div style={{ colorScheme: "light" }} className="text-[#0F1115]">
              <FrictionCard copy={copy} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
