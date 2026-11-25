import { FileCode2, HardDrive, ShieldCheck, Zap } from "lucide-react";
import type { LandingCopy } from "../copy/landing";

interface PrivacySectionProps {
  readonly copy: LandingCopy;
}

export function PrivacySection({ copy }: PrivacySectionProps) {
  return (
    <section id="privacy" className="border-t border-border bg-canvas">
      <div className="mx-auto w-full max-w-[1120px] px-5 py-24">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 font-mono text-[11.5px] text-sage shadow-aegis-xs">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copy.privacy.eyebrow}</span>
        </span>
        <h2
          className="mt-4 max-w-[680px] text-[28px] text-ink sm:text-[34px]"
          style={{ letterSpacing: "-0.025em", lineHeight: 1.22, fontWeight: 600 }}
        >
          {copy.privacy.title}
        </h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <article className="aegis-card-elevated rounded-2xl p-6">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sage-soft text-sage">
              <Zap className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-[16px] font-semibold text-ink">{copy.privacy.flickerTitle}</h3>
            <p className="mt-2.5 text-[14px] leading-[1.65] text-muted">{copy.privacy.flickerBody}</p>
          </article>

          <article className="aegis-card-elevated rounded-2xl p-6">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sage-soft text-sage">
              <HardDrive className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-[16px] font-semibold text-ink">{copy.privacy.localTitle}</h3>
            <p className="mt-2.5 text-[14px] leading-[1.65] text-muted">{copy.privacy.localBody}</p>
            <div className="mt-5 rounded-xl border border-border bg-surface-subtle p-3.5">
              <p className="font-mono text-[11px] font-semibold text-sage">{copy.privacy.allowed}</p>
              <ul className="mt-2 space-y-1.5">
                {copy.privacy.allowedRows.map((row) => (
                  <li key={row} className="text-[12.5px] leading-5 text-ink">
                    {row}
                  </li>
                ))}
              </ul>
              <p className="mt-4 font-mono text-[11px] font-semibold text-ochre">{copy.privacy.forbidden}</p>
              <ul className="mt-2 space-y-1.5">
                {copy.privacy.forbiddenRows.map((row) => (
                  <li key={row} className="text-[12.5px] leading-5 text-muted">
                    {row}
                  </li>
                ))}
              </ul>
            </div>
          </article>

          <article className="aegis-card-elevated rounded-2xl p-6">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sage-soft text-sage">
              <FileCode2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-[16px] font-semibold text-ink">{copy.privacy.rulesTitle}</h3>
            <p className="mt-2.5 text-[14px] leading-[1.65] text-muted">{copy.privacy.rulesBody}</p>
          </article>
        </div>
      </div>
    </section>
  );
}
