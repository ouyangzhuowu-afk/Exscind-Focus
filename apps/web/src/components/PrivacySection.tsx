import { FileCode2, HardDrive, Zap } from "lucide-react";
import type { LandingCopy } from "../copy/landing";
import { FadeUp, SectionIndex } from "./MotionPrimitives";

interface PrivacySectionProps {
  readonly copy: LandingCopy;
}

export function PrivacySection({ copy }: PrivacySectionProps) {
  return (
    <section id="privacy" className="border-b border-[#141413]/10 bg-[#F6F4EE]">
      <div className="mx-auto w-full max-w-[1160px] px-5 py-24 sm:px-8 sm:py-28">
        <FadeUp>
          <SectionIndex index="04" label={copy.privacy.eyebrow} />
          <h2 className="font-editorial mt-4 max-w-[720px] text-[32px] font-normal leading-[1.18] tracking-[-0.02em] text-[#141413] sm:text-[44px]">
            {copy.privacy.title}
          </h2>
        </FadeUp>

        <div className="mt-12 grid border-l border-t border-[#141413]/12 md:grid-cols-3">
          <article className="border-b border-r border-[#141413]/12 bg-[#FCFBF8] p-7 sm:p-8">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-[5px] border border-[#141413]/12 bg-[#F6F4EE] text-[#141413]">
              <Zap className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-[16px] font-medium text-[#141413]">{copy.privacy.flickerTitle}</h3>
            <p className="mt-2.5 text-[14px] leading-[1.7] text-[#5C5A54]">{copy.privacy.flickerBody}</p>
          </article>

          <article className="border-b border-r border-[#141413]/12 bg-[#FCFBF8] p-7 sm:p-8">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-[5px] border border-[#141413]/12 bg-[#F6F4EE] text-[#141413]">
              <HardDrive className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-[16px] font-medium text-[#141413]">{copy.privacy.localTitle}</h3>
            <p className="mt-2.5 text-[14px] leading-[1.7] text-[#5C5A54]">{copy.privacy.localBody}</p>
            <div className="mt-6 rounded-[6px] border border-[#141413]/10 bg-[#F6F4EE] p-4">
              <p className="font-mono text-[11px] font-medium text-[#2F5D4E]">{copy.privacy.allowed}</p>
              <ul className="mt-2 space-y-1.5">
                {copy.privacy.allowedRows.map((row) => (
                  <li key={row} className="text-[12.5px] leading-5 text-[#272725]">
                    {row}
                  </li>
                ))}
              </ul>
              <p className="mt-4 font-mono text-[11px] font-medium text-[#8A877F]">{copy.privacy.forbidden}</p>
              <ul className="mt-2 space-y-1.5">
                {copy.privacy.forbiddenRows.map((row) => (
                  <li key={row} className="text-[12.5px] leading-5 text-[#6E6C65]">
                    {row}
                  </li>
                ))}
              </ul>
            </div>
          </article>

          <article className="border-b border-r border-[#141413]/12 bg-[#FCFBF8] p-7 sm:p-8">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-[5px] border border-[#141413]/12 bg-[#F6F4EE] text-[#141413]">
              <FileCode2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-[16px] font-medium text-[#141413]">{copy.privacy.rulesTitle}</h3>
            <p className="mt-2.5 text-[14px] leading-[1.7] text-[#5C5A54]">{copy.privacy.rulesBody}</p>
          </article>
        </div>
      </div>
    </section>
  );
}
