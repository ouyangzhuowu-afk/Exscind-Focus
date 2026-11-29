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
    <section id="privacy" className="border-b border-white/[0.08] bg-[#08080A]">
      <div className="mx-auto w-full max-w-[1120px] border-x border-white/[0.08] px-5 py-20 sm:px-8 sm:py-24">
        <FadeUp className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-[13px] font-medium text-zinc-400">{copy.privacy.eyebrow}</p>
            <h2 className="section-title mt-3 max-w-[700px]">{copy.privacy.title}</h2>
            <p className="mt-3 max-w-[640px] text-[15px] leading-[1.7] text-zinc-400">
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
            className="text-[13px] font-medium text-zinc-200 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
          >
            {copy.privacy.fullPolicyCta}
          </a>
        </FadeUp>

        <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-2">
          <article className="bg-[#0B0B0E] p-6 sm:p-7">
            <div className="flex items-center gap-2 text-[14px] font-medium text-emerald-300">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <h3>{copy.privacy.allowed}</h3>
            </div>
            <ul className="mt-4 space-y-2.5 border-t border-white/[0.08] pt-4">
              {copy.privacy.allowedRows.map((row) => (
                <li key={row} className="text-[13.5px] leading-6 text-zinc-300">
                  {row}
                </li>
              ))}
            </ul>
          </article>

          <article className="bg-[#0B0B0E] p-6 sm:p-7">
            <div className="flex items-center gap-2 text-[14px] font-medium text-zinc-200">
              <ShieldOff className="h-4 w-4 text-zinc-400" aria-hidden="true" />
              <h3>{copy.privacy.forbidden}</h3>
            </div>
            <ul className="mt-4 space-y-2.5 border-t border-white/[0.08] pt-4">
              {copy.privacy.forbiddenRows.map((row) => (
                <li key={row} className="text-[13.5px] leading-6 text-zinc-400">
                  {row}
                </li>
              ))}
            </ul>
          </article>
        </div>

        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-white/[0.08] bg-[#0B0B0E] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/10 bg-[#050506] text-zinc-300">
              <FileCode2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-[15px] font-medium text-white">{copy.privacy.rulesTitle}</h3>
              <p className="mt-1 text-[13.5px] leading-6 text-zinc-400">{copy.privacy.rulesBody}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
