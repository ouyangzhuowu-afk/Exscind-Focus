import { ArrowUpRight, ChevronDown } from "lucide-react";
import type { CopyLocale } from "@aegis/core";
import type { LandingCopy } from "../copy/landing";
import { FadeUp } from "./MotionPrimitives";

interface FaqSectionProps {
  readonly copy: LandingCopy;
  readonly locale?: CopyLocale;
  readonly onOpenInstall: () => void;
  readonly onOpenFeedback?: () => void;
  readonly onNavigate?: (pathname: string) => void;
}

export function FaqSection({
  copy,
  locale = "zh-CN",
  onOpenInstall,
  onOpenFeedback,
  onNavigate,
}: FaqSectionProps) {
  const docsHref = locale === "en-US" ? "/en/docs/" : "/docs/";
  return (
    <section
      id="faq"
      aria-label={copy.faq.title}
      className="scroll-mt-20 bg-[#F7F8FA]"
    >
      <div className="mx-auto w-full max-w-[1160px] px-5 py-20 sm:px-8 sm:py-28">
        <FadeUp className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-[12px] font-medium text-teal-700">{copy.faq.eyebrow}</p>
            <h2 className="section-title mt-3">{copy.faq.title}</h2>
          </div>
          <div className="space-y-4 lg:col-span-5">
            <p className="text-[15.5px] leading-[1.75] text-slate-600">{copy.faq.subtitle}</p>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenInstall}
                className="btn-tactile inline-flex h-9 items-center rounded-full bg-[#111318] px-4 text-[13px] font-medium text-white hover:bg-[#272B36]"
              >
                {copy.faq.openInstall}
              </button>
              <a
                href={docsHref}
                onClick={(event) => {
                  if (!onNavigate) return;
                  event.preventDefault();
                  onNavigate(docsHref);
                }}
                className="inline-flex h-9 items-center gap-1 rounded-full border border-slate-200 bg-white px-4 text-[13px] font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-[#111318]"
              >
                <span>{copy.faq.openFullDoc}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              {onOpenFeedback ? (
                <button
                  type="button"
                  onClick={onOpenFeedback}
                  className="inline-flex h-9 items-center rounded-full border border-slate-200 bg-white px-4 text-[13px] font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-[#111318]"
                >
                  {copy.faq.openFeedback}
                </button>
              ) : null}
            </div>
          </div>
        </FadeUp>

        <div className="faq-accordion airy-card mt-10 divide-y divide-slate-200/80 overflow-hidden rounded-[24px]">
          {copy.faq.items.map((item, idx) => (
            <details key={item.question} className="group" open={idx === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-[15.5px] font-medium text-[#111318] transition-colors hover:bg-slate-50/80 [&::-webkit-details-marker]:hidden">
                <span>{item.question}</span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180 group-open:text-teal-700"
                  aria-hidden="true"
                />
              </summary>
              <p className="px-6 pb-5 text-[14.5px] leading-[1.75] text-slate-600">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
