import type { CopyLocale } from "@aegis/core";
import type { LandingCopy } from "../copy/landing";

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
    <section id="privacy" className="scroll-mt-20 border-t border-rule bg-paper-2 py-24 sm:py-32">
      <div className="ink-container">
        <div className="grid items-end gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="ink-section-title">{copy.privacy.title}</h2>
          </div>
          <div className="lg:col-span-6">
            <p className="text-base leading-relaxed text-ink-2">{copy.privacy.subtitle}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">{copy.privacy.rulesBody}</p>
          </div>
        </div>

        {/* Ink signature ruled 2-column audit ledger — ZERO nested cards, ZERO gradient boxes */}
        <div className="mt-12 grid gap-10 border-t border-ink pt-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <div className="flex items-center justify-between gap-3 border-b border-rule pb-4">
              <h3 className="text-lg font-bold text-ink">{copy.privacy.allowed}</h3>
              <span className="ink-tag ink-tag--in">
                {isEn ? "On demand" : "仅按需"}
              </span>
            </div>
            <ul className="divide-y divide-rule">
              {copy.privacy.allowedRows.map((row) => (
                <li key={row} className="py-4 text-sm leading-relaxed text-ink-2">
                  {row}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="flex items-center justify-between gap-3 border-b border-rule pb-4">
              <h3 className="text-lg font-bold text-ink">{copy.privacy.forbidden}</h3>
              <span className="ink-tag ink-tag--out">
                {isEn ? "Never sent" : "绝不外传"}
              </span>
            </div>
            <ul className="divide-y divide-rule">
              {copy.privacy.forbiddenRows.map((row) => (
                <li key={row} className="py-4 text-sm leading-relaxed text-muted">
                  {row}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-6 text-sm">
          <p className="font-mono text-xs text-muted">
            {isEn ? "0 bytes uploaded, inspectable in DevTools" : "0 字节外传，随时可在浏览器 DevTools 核验"}
          </p>
          <a
            href={privacyHref}
            onClick={(event) => {
              if (!onOpenPrivacyPage) return;
              event.preventDefault();
              onOpenPrivacyPage();
            }}
            className="font-semibold text-ink underline decoration-rule underline-offset-4 hover:decoration-accent"
          >
            {copy.privacy.fullPolicyCta}
          </a>
        </div>
      </div>
    </section>
  );
}
