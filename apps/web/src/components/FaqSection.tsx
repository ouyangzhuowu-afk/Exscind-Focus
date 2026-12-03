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
      className="scroll-mt-20 bg-white"
    >
      <div className="mx-auto w-full max-w-[820px] px-5 pb-28 pt-16 sm:px-8 sm:pb-36 sm:pt-24">
        <FadeUp className="text-center">
          <h2 className="section-title">{copy.faq.title}</h2>
          <p className="mt-3 text-[15.5px] leading-[1.7] text-[#6B7280]">{copy.faq.subtitle}</p>
        </FadeUp>

        <div className="faq-accordion mt-12 divide-y divide-black/[0.08] border-y border-black/[0.08]">
          {copy.faq.items.map((item, idx) => (
            <details key={item.question} className="group" open={idx === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[15.5px] font-medium text-[#111111] transition-opacity hover:opacity-75 [&::-webkit-details-marker]:hidden">
                <span>{item.question}</span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-neutral-400 transition-transform duration-200 group-open:rotate-180 group-open:text-[#111111]"
                  aria-hidden="true"
                />
              </summary>
              <p className="pb-5 text-[14.5px] leading-[1.75] text-[#6B7280]">{item.answer}</p>
            </details>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-[13.5px]">
          <button
            type="button"
            onClick={onOpenInstall}
            className="font-medium text-[#111111] underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-[#111111]"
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
            className="inline-flex items-center gap-1 text-[#6B7280] transition-colors hover:text-[#111111]"
          >
            <span>{copy.faq.openFullDoc}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          {onOpenFeedback ? (
            <button
              type="button"
              onClick={onOpenFeedback}
              className="text-[#6B7280] transition-colors hover:text-[#111111]"
            >
              {copy.faq.openFeedback}
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
