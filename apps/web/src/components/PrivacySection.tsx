import { FileCode2, HardDrive, ShieldCheck, Zap } from "lucide-react";
import type { LandingCopy } from "../copy/landing";
import { FadeUp, SpotlightCard } from "./MotionPrimitives";

interface PrivacySectionProps {
  readonly copy: LandingCopy;
}

export function PrivacySection({ copy }: PrivacySectionProps) {
  return (
    <section id="privacy" className="border-t border-white/[0.06] bg-[#07080A]">
      <div className="mx-auto w-full max-w-[1140px] px-5 py-24">
        <FadeUp>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 font-mono text-[11.5px] text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.privacy.eyebrow}</span>
          </span>
          <h2
            className="mt-4 max-w-[700px] text-[28px] text-white sm:text-[36px]"
            style={{ letterSpacing: "-0.03em", lineHeight: 1.2, fontWeight: 600 }}
          >
            {copy.privacy.title}
          </h2>
        </FadeUp>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <SpotlightCard className="p-6">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
              <Zap className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-[16px] font-semibold text-white">{copy.privacy.flickerTitle}</h3>
            <p className="mt-2.5 text-[14px] leading-[1.65] text-zinc-400">{copy.privacy.flickerBody}</p>
          </SpotlightCard>

          <SpotlightCard className="p-6">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
              <HardDrive className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-[16px] font-semibold text-white">{copy.privacy.localTitle}</h3>
            <p className="mt-2.5 text-[14px] leading-[1.65] text-zinc-400">{copy.privacy.localBody}</p>
            <div className="mt-5 rounded-xl border border-white/[0.08] bg-black/40 p-3.5">
              <p className="font-mono text-[11px] font-semibold text-emerald-300">{copy.privacy.allowed}</p>
              <ul className="mt-2 space-y-1.5">
                {copy.privacy.allowedRows.map((row) => (
                  <li key={row} className="text-[12.5px] leading-5 text-zinc-200">
                    {row}
                  </li>
                ))}
              </ul>
              <p className="mt-4 font-mono text-[11px] font-semibold text-amber-300">{copy.privacy.forbidden}</p>
              <ul className="mt-2 space-y-1.5">
                {copy.privacy.forbiddenRows.map((row) => (
                  <li key={row} className="text-[12.5px] leading-5 text-zinc-400">
                    {row}
                  </li>
                ))}
              </ul>
            </div>
          </SpotlightCard>

          <SpotlightCard className="p-6">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
              <FileCode2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-[16px] font-semibold text-white">{copy.privacy.rulesTitle}</h3>
            <p className="mt-2.5 text-[14px] leading-[1.65] text-zinc-400">{copy.privacy.rulesBody}</p>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
