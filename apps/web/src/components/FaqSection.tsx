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
      className="border-b border-white/[0.08] bg-[#08080A]"
    >
      <div className="mx-auto w-full max-w-[1120px] border-x border-white/[0.08] px-5 py-20 sm:px-8 sm:py-24">
        <FadeUp className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-[13px] font-medium text-zinc-400">{copy.faq.eyebrow}</p>
            <h2 className="section-title mt-3">{copy.faq.title}</h2>
          </div>
          <div className="space-y-4 lg:col-span-5">
            <p className="text-[15px] leading-[1.7] text-zinc-400">{copy.faq.subtitle}</p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenInstall}
                className="btn-tactile inline-flex h-9 items-center rounded-full bg-white px-4 text-[13px] font-medium text-black hover:bg-zinc-200"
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
                className="inline-flex h-9 items-center gap-1 rounded-full border border-white/15 bg-[#0A0A0C] px-4 text-[13px] text-zinc-300 transition-colors hover:border-white/35 hover:text-white"
              >
                <span>{copy.faq.openFullDoc}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              {onOpenFeedback ? (
                <button
                  type="button"
                  onClick={onOpenFeedback}
                  className="inline-flex h-9 items-center rounded-full border border-white/15 bg-[#0A0A0C] px-4 text-[13px] text-zinc-300 transition-colors hover:border-white/35 hover:text-white"
                >
                  {copy.faq.openFeedback}
                </button>
              ) : null}
            </div>
          </div>
        </FadeUp>

        <div className="mt-10 divide-y divide-white/[0.08] rounded-xl border border-white/[0.08] bg-[#0B0B0E]">
          {copy.faq.items.map((item, idx) => (
            <details key={item.question} className="group" open={idx === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-[15px] font-medium text-white transition-colors hover:bg-white/[0.02]">
                <span>{item.question}</span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="px-6 pb-5 text-[14px] leading-[1.7] text-zinc-400">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
