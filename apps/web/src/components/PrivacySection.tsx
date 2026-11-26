import { FileCode2, HardDrive, Zap } from "lucide-react";
import type { LandingCopy } from "../copy/landing";
import { CrosshairCorners, FadeUp } from "./MotionPrimitives";

interface PrivacySectionProps {
  readonly copy: LandingCopy;
}

export function PrivacySection({ copy }: PrivacySectionProps) {
  return (
    <section id="privacy" className="border-b border-white/[0.08] bg-black">
      <div className="relative mx-auto w-full max-w-[1120px] border-x border-white/[0.08] px-5 py-24 sm:px-8">
        <CrosshairCorners />

        <FadeUp>
          <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-zinc-500">
            {copy.privacy.eyebrow}
          </p>
          <h2
            className="mt-3 max-w-[700px] text-[28px] text-white sm:text-[36px]"
            style={{ letterSpacing: "-0.03em", lineHeight: 1.2, fontWeight: 600 }}
          >
            {copy.privacy.title}
          </h2>
        </FadeUp>

        <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-3">
          <article className="bg-[#09090B] p-6 sm:p-7">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-black text-zinc-300">
              <Zap className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-[16px] font-semibold text-white">{copy.privacy.flickerTitle}</h3>
            <p className="mt-2.5 text-[14px] leading-[1.65] text-zinc-400">{copy.privacy.flickerBody}</p>
          </article>

          <article className="bg-[#09090B] p-6 sm:p-7">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-black text-zinc-300">
              <HardDrive className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-[16px] font-semibold text-white">{copy.privacy.localTitle}</h3>
            <p className="mt-2.5 text-[14px] leading-[1.65] text-zinc-400">{copy.privacy.localBody}</p>
            <div className="mt-5 rounded-lg border border-white/[0.08] bg-black p-3.5">
              <p className="font-mono text-[11px] font-semibold text-white">{copy.privacy.allowed}</p>
              <ul className="mt-2 space-y-1.5">
                {copy.privacy.allowedRows.map((row) => (
                  <li key={row} className="text-[12.5px] leading-5 text-zinc-300">
                    {row}
                  </li>
                ))}
              </ul>
              <p className="mt-4 font-mono text-[11px] font-semibold text-zinc-500">{copy.privacy.forbidden}</p>
              <ul className="mt-2 space-y-1.5">
                {copy.privacy.forbiddenRows.map((row) => (
                  <li key={row} className="text-[12.5px] leading-5 text-zinc-500">
                    {row}
                  </li>
                ))}
              </ul>
            </div>
          </article>

          <article className="bg-[#09090B] p-6 sm:p-7">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-black text-zinc-300">
              <FileCode2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-[16px] font-semibold text-white">{copy.privacy.rulesTitle}</h3>
            <p className="mt-2.5 text-[14px] leading-[1.65] text-zinc-400">{copy.privacy.rulesBody}</p>
          </article>
        </div>
      </div>
    </section>
  );
}
