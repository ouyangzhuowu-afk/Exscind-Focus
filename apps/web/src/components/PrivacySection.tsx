import type { CopyLocale } from "@aegis/core";
import { ArrowRight } from "lucide-react";
import type { LandingCopy } from "../copy/landing";
import { FadeUp } from "./MotionPrimitives";

interface PrivacySectionProps {
  readonly copy: LandingCopy;
  readonly locale?: CopyLocale;
  readonly onOpenPrivacyPage?: () => void;
}

export function PrivacySection({
  copy,
  locale = "zh-CN",
  onOpenPrivacyPage,
}: PrivacySectionProps) {
  const privacyHref = locale === "en-US" ? "/en/privacy/" : "/privacy/";

  return (
    <section id="privacy" className="scroll-mt-20 bg-white">
      {/* Reversed zig-zag cadence (Visual Left, Editorial Copy Right — Sider rhythm) */}
      <div className="mx-auto grid w-full max-w-[1160px] items-center gap-12 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-12 lg:gap-16">
        <div className="order-2 lg:order-1 lg:col-span-7">
          <div className="stage-sky rounded-[28px] p-4 sm:p-8">
            <div className="stage-window grid gap-6 rounded-[18px] p-6 sm:grid-cols-2 sm:p-8">
              <div>
                <h3 className="text-[14px] font-semibold text-[#111111]">{copy.privacy.allowed}</h3>
                <ul className="mt-4 space-y-3 border-t border-black/[0.06] pt-4">
                  {copy.privacy.allowedRows.map((row) => (
                    <li key={row} className="text-[13.5px] leading-[1.65] text-[#4B5563]">
                      {row}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-black/[0.06] pt-6 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                <h3 className="text-[14px] font-semibold text-[#111111]">{copy.privacy.forbidden}</h3>
                <ul className="mt-4 space-y-3 border-t border-black/[0.06] pt-4">
                  {copy.privacy.forbiddenRows.map((row) => (
                    <li key={row} className="text-[13.5px] leading-[1.65] text-[#6B7280]">
                      {row}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        <FadeUp className="order-1 lg:order-2 lg:col-span-5">
          <h2 className="section-title">{copy.privacy.title}</h2>
          <p className="mt-4 text-[16px] leading-[1.75] text-[#6B7280]">{copy.privacy.subtitle}</p>
          <p className="mt-5 text-[14.5px] leading-[1.7] text-[#4B5563]">{copy.privacy.rulesBody}</p>
          <a
            href={privacyHref}
            onClick={(event) => {
              if (!onOpenPrivacyPage) return;
              event.preventDefault();
              onOpenPrivacyPage();
            }}
            className="mt-7 inline-flex items-center gap-1.5 text-[14.5px] font-medium text-[#111111] transition-opacity hover:opacity-70"
          >
            <span>{copy.privacy.fullPolicyCta}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </FadeUp>
      </div>
    </section>
  );
}
