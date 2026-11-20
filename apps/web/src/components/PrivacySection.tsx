import type { LandingCopy } from "../copy/landing";

interface PrivacySectionProps {
  readonly copy: LandingCopy;
}

export function PrivacySection({ copy }: PrivacySectionProps) {
  return (
    <section id="privacy" className="border-t border-border bg-canvas">
      <div className="mx-auto w-full max-w-[1120px] px-5 py-20">
        <p className="font-mono text-[12px] text-sage">{copy.privacy.eyebrow}</p>
        <h2
          className="mt-3 max-w-[640px] text-[28px] text-ink"
          style={{ letterSpacing: "-0.025em", lineHeight: 1.25, fontWeight: 600 }}
        >
          {copy.privacy.title}
        </h2>
        <div className="mt-10 grid gap-px border border-border bg-border md:grid-cols-3">
          <article className="bg-canvas p-5">
            <h3 className="text-[15px] text-ink">{copy.privacy.flickerTitle}</h3>
            <p className="mt-3 text-[14px] leading-[1.65] text-muted">{copy.privacy.flickerBody}</p>
          </article>
          <article className="bg-canvas p-5">
            <h3 className="text-[15px] text-ink">{copy.privacy.localTitle}</h3>
            <p className="mt-3 text-[14px] leading-[1.65] text-muted">{copy.privacy.localBody}</p>
            <div className="mt-4 border-t border-border pt-3">
              <p className="font-mono text-[11px] text-sage">{copy.privacy.allowed}</p>
              <ul className="mt-2 space-y-2">
                {copy.privacy.allowedRows.map((row) => (
                  <li key={row} className="text-[13px] leading-6 text-ink">
                    {row}
                  </li>
                ))}
              </ul>
              <p className="mt-4 font-mono text-[11px] text-ochre">{copy.privacy.forbidden}</p>
              <ul className="mt-2 space-y-2">
                {copy.privacy.forbiddenRows.map((row) => (
                  <li key={row} className="text-[13px] leading-6 text-muted">
                    {row}
                  </li>
                ))}
              </ul>
            </div>
          </article>
          <article className="bg-canvas p-5">
            <h3 className="text-[15px] text-ink">{copy.privacy.rulesTitle}</h3>
            <p className="mt-3 text-[14px] leading-[1.65] text-muted">{copy.privacy.rulesBody}</p>
          </article>
        </div>
      </div>
    </section>
  );
}
