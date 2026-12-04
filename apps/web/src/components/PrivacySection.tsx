import type { CopyLocale } from "@aegis/core";
import { ArrowRight, ShieldCheck } from "lucide-react";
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
  const isEn = locale === "en-US";
  const privacyHref = isEn ? "/en/privacy/" : "/privacy/";

  return (
    <section id="privacy" className="scroll-mt-20 bg-white">
      {/* Reversed zig-zag cadence: anodized glass audit ledger left, calm editorial copy right */}
      <div className="mx-auto grid w-full max-w-[1220px] items-center gap-12 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-12 lg:gap-16">
        <div className="scroll-stage order-2 lg:order-1 lg:col-span-7">
          <div className="stage-sky rounded-[30px] p-4 sm:p-8">
            <div className="stage-window overflow-hidden rounded-[20px]">
              <div className="grid gap-6 p-6 sm:grid-cols-2 sm:p-8">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                    <h3 className="text-[14px] font-semibold text-[#0F1115]">{copy.privacy.allowed}</h3>
                  </div>
                  <ul className="mt-4 space-y-3 border-t border-black/[0.06] pt-4">
                    {copy.privacy.allowedRows.map((row) => (
                      <li key={row} className="text-[13.5px] leading-[1.65] text-[#4B5563]">
                        {row}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-black/[0.06] pt-6 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-neutral-300" aria-hidden="true" />
                    <h3 className="text-[14px] font-semibold text-[#0F1115]">{copy.privacy.forbidden}</h3>
                  </div>
                  <ul className="mt-4 space-y-3 border-t border-black/[0.06] pt-4">
                    {copy.privacy.forbiddenRows.map((row) => (
                      <li key={row} className="text-[13.5px] leading-[1.65] text-[#6B7280]">
                        {row}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.06] bg-[#FAFAFB] px-6 py-3 text-[11.5px] text-neutral-500 sm:px-8">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#0F1115]">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>{isEn ? "Zero-telemetry local runtime" : "零追踪纯本地运行"}</span>
                </span>
                <span className="font-mono text-[11px] text-neutral-400">
                  {isEn ? "0 bytes uploaded · Verifiable in DevTools" : "0 字节外传 · 可在 DevTools 自查"}
                </span>
              </div>
            </div>
          </div>
        </div>

        <FadeUp className="order-1 lg:order-2 lg:col-span-5">
          <p className="font-display-num text-[52px] text-[#0F1115] sm:text-[64px]">
            0<span className="ml-1 italic text-[#767D8A]">B</span>
          </p>
          <h2 className="section-title mt-3">
            {isEn ? (
              <>
                <span>Your data stays </span>
                <span className="font-editorial italic font-normal">on this device.</span>
              </>
            ) : (
              <>
                <span>你的记录只留在</span>
                <span className="font-editorial-zh font-semibold">这台设备上。</span>
              </>
            )}
          </h2>
          <p className="mt-4 text-[16px] leading-[1.75] text-[#525866]">{copy.privacy.subtitle}</p>
          <p className="mt-5 text-[14.5px] leading-[1.7] text-[#4B5563]">{copy.privacy.rulesBody}</p>
          <a
            href={privacyHref}
            onClick={(event) => {
              if (!onOpenPrivacyPage) return;
              event.preventDefault();
              onOpenPrivacyPage();
            }}
            className="group mt-7 inline-flex items-center gap-1.5 text-[14.5px] font-medium text-[#0F1115] transition-opacity hover:opacity-75"
          >
            <span>{copy.privacy.fullPolicyCta}</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </a>
        </FadeUp>
      </div>
    </section>
  );
}
