import { useState } from "react";
import type { CopyLocale, LicensePlanCode, LicenseRegion } from "@aegis/core";
import { Check } from "lucide-react";
import { pricesFor, type LandingCopy } from "../copy/landing";
import { cx } from "../lib/cx";
import type { ClientDevice } from "../lib/device";
import { checkoutUrl, isPublicBeta } from "../lib/release";
import { InstallAction } from "./InstallAction";

interface PricingSectionProps {
  readonly copy: LandingCopy;
  readonly locale?: CopyLocale;
  readonly region: LicenseRegion;
  readonly device?: ClientDevice;
  readonly onRegion: (region: LicenseRegion) => void;
  readonly showBeta?: boolean;
  readonly onOpenInstall?: () => void;
  readonly onOpenCnCheckout?: ((planCode: LicensePlanCode) => void) | undefined;
}

export function PricingSection({
  copy,
  locale = "zh-CN",
  region,
  device = "desktop",
  onRegion,
  showBeta = isPublicBeta(),
  onOpenInstall = () => undefined,
  onOpenCnCheckout,
}: PricingSectionProps) {
  const effectiveRegion: LicenseRegion = locale === "en-US" ? "global" : region;
  const prices = pricesFor(effectiveRegion, locale);
  const [billingCycle, setBillingCycle] = useState<"annual" | "quarterly">("annual");
  const subCheckout = checkoutUrl(effectiveRegion, billingCycle);
  const lifetimeCheckout = checkoutUrl(effectiveRegion, "lifetime");
  const zpayAvailable =
    !showBeta && effectiveRegion === "cn" && onOpenCnCheckout !== undefined;
  const showCnComingSoon =
    !showBeta &&
    effectiveRegion === "cn" &&
    !zpayAvailable &&
    subCheckout === null &&
    lifetimeCheckout === null;

  return (
    <section id="pricing" className="scroll-mt-20 border-t border-rule bg-paper py-24 sm:py-32">
      <div className="ink-container">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="ink-section-title">{copy.pricing.title}</h2>
            {showBeta ? (
              <div
                data-testid="public-beta-pricing"
                className="ink-well mt-4 max-w-[60ch] px-4 py-3 text-sm leading-relaxed text-ink-2"
              >
                <span className="font-semibold text-ink">{copy.beta.label}</span>
                <p className="mt-1">{copy.pricing.betaLead}</p>
              </div>
            ) : null}
            {showCnComingSoon ? (
              <div
                data-testid="cn-checkout-coming-soon"
                className="ink-well mt-4 max-w-[60ch] px-4 py-3 text-sm leading-relaxed text-ink-2"
              >
                <p>{copy.pricing.cnComingSoonLead}</p>
              </div>
            ) : null}
          </div>

          {locale === "zh-CN" ? (
            <div
              role="tablist"
              aria-label={copy.pricing.regionLabel}
              className="inline-flex flex-wrap gap-1 rounded-control border border-rule bg-paper-2 p-1"
            >
              <RegionTab
                selected={effectiveRegion === "cn"}
                label={copy.pricing.cn}
                onSelect={() => onRegion("cn")}
                onArrow={() => onRegion("global")}
              />
              <RegionTab
                selected={effectiveRegion === "global"}
                label={copy.pricing.global}
                onSelect={() => onRegion("global")}
                onArrow={() => onRegion("cn")}
              />
            </div>
          ) : null}
        </div>

        {/* Ink uniform flat paper wells — Pro emphasised strictly by button + teal tag */}
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {/* Tier 1: Free */}
          <article
            data-testid="tier-free"
            className="ink-well flex flex-col justify-between p-7 sm:p-8"
          >
            <div>
              <h3 className="text-lg font-bold text-ink">{copy.pricing.freeName}</h3>
              <p
                data-testid="price-free"
                className="mt-5 text-[42px] font-bold leading-none tracking-[-0.03em] text-ink tabular-nums"
              >
                {prices.free}
              </p>
              <p className="mt-2.5 text-sm text-muted">{copy.pricing.forever}</p>
              <FeatureList items={copy.pricing.freeFeatures} />
            </div>
            <div className="mt-8">
              <InstallAction
                label={copy.pricing.freeCta}
                device={device}
                onOpen={onOpenInstall}
                className="ink-btn w-full no-underline"
              />
            </div>
          </article>

          {/* Tier 2: Pro Annual / Quarterly */}
          <article
            data-testid="tier-annual"
            className="ink-well order-first flex flex-col justify-between p-7 sm:p-8 md:order-none"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-ink">
                    {billingCycle === "annual" ? copy.pricing.annualName : copy.pricing.subName}
                  </h3>
                  <span className="ink-tag ink-tag--in">{copy.pricing.subBadge}</span>
                </div>
                <div
                  role="group"
                  aria-label={copy.pricing.subName}
                  className="inline-flex items-center rounded-control border border-rule bg-paper p-0.5"
                >
                  <button
                    type="button"
                    data-testid="billing-annual"
                    aria-pressed={billingCycle === "annual"}
                    onClick={() => setBillingCycle("annual")}
                    className={cx(
                      "rounded-[8px] px-2.5 py-1 text-xs font-semibold transition-colors",
                      billingCycle === "annual" ? "bg-ink text-paper" : "text-muted hover:text-ink",
                    )}
                  >
                    {copy.pricing.billingAnnual}
                  </button>
                  <button
                    type="button"
                    data-testid="billing-quarterly"
                    aria-pressed={billingCycle === "quarterly"}
                    onClick={() => setBillingCycle("quarterly")}
                    className={cx(
                      "rounded-[8px] px-2.5 py-1 text-xs font-semibold transition-colors",
                      billingCycle === "quarterly" ? "bg-ink text-paper" : "text-muted hover:text-ink",
                    )}
                  >
                    {copy.pricing.billingQuarterly}
                  </button>
                </div>
              </div>
              <p
                data-testid="price-annual"
                className="mt-5 text-[42px] font-bold leading-none tracking-[-0.03em] text-ink tabular-nums"
              >
                {billingCycle === "annual" ? prices.annual : prices.quarterly}
              </p>
              <p className="mt-2.5 text-sm text-muted">
                {billingCycle === "annual" ? prices.annualNote : copy.pricing.quarterlyNote}
              </p>
              <FeatureList items={copy.pricing.subFeatures} />
            </div>
            <div className="mt-8">
              <PlanAction
                href={subCheckout}
                onSelect={
                  zpayAvailable
                    ? () =>
                        onOpenCnCheckout(
                          billingCycle === "annual" ? "pro_annual" : "pro_quarterly",
                        )
                    : undefined
                }
                label={billingCycle === "annual" ? copy.pricing.annualCta : copy.pricing.quarterlyCta}
                betaLabel={copy.pricing.betaPaidCta}
                unavailableLabel={copy.pricing.unavailablePaidCta}
                showBeta={showBeta}
                className="ink-btn ink-btn--primary w-full no-underline"
                disabledClassName="ink-btn w-full"
              />
            </div>
          </article>

          {/* Tier 3: V1.x Buyout */}
          <article
            data-testid="tier-pro"
            className="ink-well flex flex-col justify-between p-7 sm:p-8"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-ink">{copy.pricing.proName}</h3>
                <span className="ink-tag ink-tag--out">{copy.pricing.proBadge}</span>
              </div>
              <div className="mt-5 flex items-baseline gap-2.5">
                <span
                  data-testid="price-early"
                  className="text-[42px] font-bold leading-none tracking-[-0.03em] text-ink tabular-nums"
                >
                  {prices.early}
                </span>
                <span
                  data-testid="price-regular"
                  aria-label={copy.pricing.regular}
                  className="text-base text-muted line-through tabular-nums"
                >
                  {prices.regular}
                </span>
              </div>
              <p className="mt-2.5 text-sm text-ink-2">{copy.pricing.proAnchor}</p>
              <FeatureList items={copy.pricing.buyoutFeatures} />
            </div>
            <div className="mt-8">
              <PlanAction
                href={lifetimeCheckout}
                onSelect={zpayAvailable ? () => onOpenCnCheckout("pro_lifetime_early") : undefined}
                label={copy.pricing.proCta}
                betaLabel={copy.pricing.betaPaidCta}
                unavailableLabel={copy.pricing.unavailablePaidCta}
                showBeta={showBeta}
                className="ink-btn w-full no-underline"
                disabledClassName="ink-btn w-full"
              />
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function PlanAction({
  href,
  onSelect,
  label,
  betaLabel,
  unavailableLabel,
  showBeta,
  className,
  disabledClassName,
}: {
  readonly href: string | null;
  readonly onSelect?: (() => void) | undefined;
  readonly label: string;
  readonly betaLabel: string;
  readonly unavailableLabel: string;
  readonly showBeta: boolean;
  readonly className: string;
  readonly disabledClassName: string;
}) {
  if (href !== null) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {label}
      </a>
    );
  }
  if (onSelect !== undefined) {
    return (
      <button type="button" onClick={onSelect} className={className}>
        {label}
      </button>
    );
  }
  return (
    <button type="button" disabled className={disabledClassName}>
      {showBeta ? betaLabel : unavailableLabel}
    </button>
  );
}

function RegionTab({
  selected,
  label,
  onSelect,
  onArrow,
}: {
  readonly selected: boolean;
  readonly label: string;
  readonly onSelect: () => void;
  readonly onArrow: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      tabIndex={selected ? 0 : -1}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          onArrow();
        }
      }}
      className={cx(
        "rounded-[8px] px-3.5 py-1.5 text-sm font-semibold transition-colors",
        selected ? "bg-ink text-paper" : "text-muted hover:text-ink",
      )}
    >
      {label}
    </button>
  );
}

function FeatureList({ items }: { readonly items: readonly string[] }) {
  return (
    <ul className="mt-6 space-y-3 border-t border-rule pt-6">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-2">
          <Check className="mt-1 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
