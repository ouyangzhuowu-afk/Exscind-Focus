import type { CopyLocale } from "@aegis/core";
import { ChevronDown } from "lucide-react";
import type { LandingCopy } from "../copy/landing";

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
      className="scroll-mt-20 border-t border-rule bg-paper-2 py-24 sm:py-32"
    >
      <div className="ink-container grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <h2 className="ink-section-title">{copy.faq.title}</h2>
          <p className="mt-4 text-base leading-relaxed text-ink-2">{copy.faq.subtitle}</p>
          <div className="mt-8 flex flex-col items-start gap-3 text-sm">
            <button
              type="button"
              onClick={onOpenInstall}
              className="font-semibold text-ink underline decoration-rule underline-offset-4 hover:decoration-accent"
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
              className="font-semibold text-ink-2 underline decoration-rule underline-offset-4 hover:text-ink hover:decoration-accent"
            >
              {copy.faq.openFullDoc}
            </a>
            {onOpenFeedback ? (
              <button
                type="button"
                onClick={onOpenFeedback}
                className="font-semibold text-ink-2 underline decoration-rule underline-offset-4 hover:text-ink hover:decoration-accent"
              >
                {copy.faq.openFeedback}
              </button>
            ) : null}
          </div>
        </div>

        <div className="faq-accordion ink-ruled lg:col-span-8">
          {copy.faq.items.map((item, idx) => (
            <details key={item.question} className="group" open={idx === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-base font-semibold text-ink transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
                <span>{item.question}</span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180 group-open:text-ink"
                  aria-hidden="true"
                />
              </summary>
              <p className="pb-5 text-base leading-relaxed text-ink-2">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
