import type { CopyLocale } from "@aegis/core";
import { Sparkles, X } from "lucide-react";
import { pricingPageUrl } from "../shared/growth";
import { extensionCopyFor } from "../shared/i18n";

export type UpgradePromptReason = "third_site" | "scenes" | "schedule";

interface UpgradePromptCardProps {
  readonly reason: UpgradePromptReason;
  readonly locale: CopyLocale;
  readonly compact?: boolean;
  readonly onOpenLicense?: (() => void) | undefined;
  readonly onDismiss?: (() => void) | undefined;
}

export function UpgradePromptCard({
  reason,
  locale,
  compact = false,
  onOpenLicense,
  onDismiss,
}: UpgradePromptCardProps) {
  const t = extensionCopyFor(locale).upgrade;
  const copy = t.reasons[reason];
  const href = pricingPageUrl(locale);

  return (
    <div
      role="region"
      aria-label={copy.title}
      className={compact ? "upgrade-card is-compact" : "upgrade-card"}
    >
      <div className="upgrade-card-head">
        <span className="upgrade-card-title">
          <Sparkles className="icon-sm" />
          <span>{copy.title}</span>
        </span>
        {onDismiss ? (
          <button
            type="button"
            className="upgrade-card-close"
            aria-label={t.dismissAria}
            onClick={onDismiss}
          >
            <X className="icon-sm" />
          </button>
        ) : null}
      </div>
      <p className="upgrade-card-body">{copy.body}</p>
      <p className="upgrade-card-price">{copy.price}</p>
      <div className="upgrade-card-actions">
        <a className="upgrade-card-cta" href={href} target="_blank" rel="noreferrer">
          {t.cta}
        </a>
        {onOpenLicense ? (
          <button type="button" className="upgrade-card-secondary" onClick={onOpenLicense}>
            {t.enterKey}
          </button>
        ) : null}
      </div>
    </div>
  );
}
