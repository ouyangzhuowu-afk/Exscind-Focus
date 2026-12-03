import type { CopyLocale } from "@aegis/core";
import { FileCode2, ShieldCheck, ShieldOff } from "lucide-react";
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
    <section id="privacy" className="scroll-mt-20 bg-[#F7F8FA]">
      <div className="mx-auto w-full max-w-[1160px] px-5 py-20 sm:px-8 sm:py-28">
        <FadeUp className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[12px] font-medium text-teal-700">{copy.privacy.eyebrow}</p>
            <h2 className="section-title mt-3 max-w-[700px]">{copy.privacy.title}</h2>
            <p className="mt-3 max-w-[640px] text-[15.5px] leading-[1.75] text-slate-600">
              {copy.privacy.subtitle}
            </p>
          </div>
          <a
            href={privacyHref}
            onClick={(event) => {
              if (!onOpenPrivacyPage) return;
              event.preventDefault();
              onOpenPrivacyPage();
            }}
            className="text-[13.5px] font-medium text-teal-700 underline decoration-teal-300 underline-offset-4 transition-colors hover:text-teal-900 hover:decoration-teal-700"
          >
            {copy.privacy.fullPolicyCta}
          </a>
        </FadeUp>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <article className="airy-card rounded-[24px] p-7 sm:p-8">
            <div className="flex items-center gap-2.5 text-[15px] font-semibold text-teal-800">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3>{copy.privacy.allowed}</h3>
            </div>
            <ul className="mt-5 space-y-3 border-t border-slate-100 pt-5">
              {copy.privacy.allowedRows.map((row) => (
                <li key={row} className="flex items-start gap-2.5 text-[14px] leading-[1.7] text-slate-700">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" aria-hidden="true" />
                  <span>{row}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="airy-card rounded-[24px] p-7 sm:p-8">
            <div className="flex items-center gap-2.5 text-[15px] font-semibold text-[#111318]">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <ShieldOff className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3>{copy.privacy.forbidden}</h3>
            </div>
            <ul className="mt-5 space-y-3 border-t border-slate-100 pt-5">
              {copy.privacy.forbiddenRows.map((row) => (
                <li key={row} className="flex items-start gap-2.5 text-[14px] leading-[1.7] text-slate-600">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" aria-hidden="true" />
                  <span>{row}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>

        <div className="airy-card mt-5 flex flex-col gap-3 rounded-[22px] p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <FileCode2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-[15.5px] font-semibold text-[#111318]">{copy.privacy.rulesTitle}</h3>
              <p className="mt-1 text-[14px] leading-[1.7] text-slate-600">{copy.privacy.rulesBody}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
