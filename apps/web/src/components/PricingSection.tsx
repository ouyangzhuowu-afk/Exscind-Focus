import { useState } from "react";
import type { CopyLocale, LicensePlanCode, LicenseRegion } from "@aegis/core";
import { Check } from "lucide-react";
import { pricesFor, type LandingCopy } from "../copy/landing";
import { cx } from "../lib/cx";
import type { ClientDevice } from "../lib/device";
import { checkoutUrl, isPublicBeta } from "../lib/release";
import { InstallAction } from "./InstallAction";
import { FadeUp, SpotlightCard } from "./MotionPrimitives";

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
    <section id="pricing" className="scroll-mt-20 bg-white">
      <div className="mx-auto w-full max-w-[1220px] px-5 py-24 sm:px-8 sm:py-32">
        <FadeUp className="mx-auto max-w-[680px] text-center">
          <h2 className="section-title">
            {locale === "zh-CN" && copy.pricing.title.includes("，") ? (
              <>
                <span>{copy.pricing.title.slice(0, copy.pricing.title.indexOf("，") + 1)}</span>
                <span className="font-editorial-zh font-semibold">
                  {copy.pricing.title.slice(copy.pricing.title.indexOf("，") + 1)}
                </span>
              </>
            ) : (
              copy.pricing.title
            )}
          </h2>
          {showBeta ? (
            <div
              data-testid="public-beta-pricing"
              className="flat-card mx-auto mt-5 max-w-[600px] rounded-2xl px-5 py-3.5 text-[14px] leading-7 text-[#4B5563]"
            >
              <span className="font-medium text-[#111111]">{copy.beta.label}</span>
              <p className="mt-0.5">{copy.pricing.betaLead}</p>
            </div>
          ) : null}
          {showCnComingSoon ? (
            <div
              data-testid="cn-checkout-coming-soon"
              className="flat-card mx-auto mt-5 max-w-[600px] rounded-2xl px-5 py-3.5 text-[13.5px] leading-7 text-[#4B5563]"
            >
              <p>{copy.pricing.cnComingSoonLead}</p>
            </div>
          ) : null}

          {locale === "zh-CN" ? (
            <div className="mt-7 flex justify-center">
              <div
                role="tablist"
                aria-label={copy.pricing.regionLabel}
                className="inline-flex flex-wrap gap-1 rounded-full bg-[#F3F4F6] p-1"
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
            </div>
          ) : null}
        </FadeUp>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {/* Tier 1: Free — tactile porcelain craft card */}
          <SpotlightCard
            data-testid="tier-free"
            className="flex flex-col justify-between rounded-[26px] p-8"
          >
            <div className="relative z-[1]">
              <h3 className="text-[16.5px] font-medium text-[#0F1115]">{copy.pricing.freeName}</h3>
              <p
                data-testid="price-free"
                className="font-display-num mt-5 text-[48px] text-[#0F1115]"
              >
                {prices.free}
              </p>
              <p className="mt-2.5 text-[13.5px] text-[#6B7280]">{copy.pricing.forever}</p>
              <FeatureList items={copy.pricing.freeFeatures} />
            </div>
            <div className="relative z-[1] mt-8">
              <InstallAction
                label={copy.pricing.freeCta}
                device={device}
                onOpen={onOpenInstall}
                className="btn-porcelain inline-flex h-11 w-full items-center justify-center rounded-full px-4 text-[13.5px] font-medium"
              />
            </div>
          </SpotlightCard>

          {/* Tier 2: Pro — lifted glass-white pedestal with tactile hover elevation */}
          <article
            data-testid="tier-annual"
            className="lifted-card lifted-card-hover order-first flex flex-col justify-between rounded-[26px] p-8 md:order-none"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-[16.5px] font-medium text-[#111111]">
                    {billingCycle === "annual" ? copy.pricing.annualName : copy.pricing.subName}
                  </h3>
                  <span className="rounded-full bg-[#111111] px-2.5 py-0.5 text-[11px] font-medium text-white">
                    {copy.pricing.subBadge}
                  </span>
                </div>
                <div
                  role="group"
                  aria-label={copy.pricing.subName}
                  className="inline-flex items-center rounded-full bg-[#F3F4F6] p-0.5"
                >
                  <button
                    type="button"
                    data-testid="billing-annual"
                    aria-pressed={billingCycle === "annual"}
                    onClick={() => setBillingCycle("annual")}
                    className={cx(
                      "rounded-full px-2.5 py-0.5 text-[11.5px] transition-colors",
                      billingCycle === "annual"
                        ? "bg-white font-medium text-[#111111]"
                        : "text-neutral-500 hover:text-[#111111]",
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
                      "rounded-full px-2.5 py-0.5 text-[11.5px] transition-colors",
                      billingCycle === "quarterly"
                        ? "bg-white font-medium text-[#111111]"
                        : "text-neutral-500 hover:text-[#111111]",
                    )}
                  >
                    {copy.pricing.billingQuarterly}
                  </button>
                </div>
              </div>
              <p
                data-testid="price-annual"
                className="font-display-num mt-5 text-[48px] text-[#0F1115]"
              >
                {billingCycle === "annual" ? prices.annual : prices.quarterly}
              </p>
              <p className="mt-2.5 text-[13.5px] text-[#6B7280]">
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
                className="btn-obsidian inline-flex h-11 w-full items-center justify-center rounded-full px-4 text-[13.5px] font-medium"
                disabledClassName="inline-flex h-11 w-full cursor-not-allowed items-center justify-center rounded-full bg-[#EBECEE] px-4 text-[13.5px] font-medium text-neutral-400"
              />
            </div>
          </article>

          {/* Tier 3: V1.x Buyout — tactile craft card */}
          <SpotlightCard
            data-testid="tier-pro"
            className="flex flex-col justify-between rounded-[26px] p-8"
          >
            <div className="relative z-[1]">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[16.5px] font-medium text-[#0F1115]">{copy.pricing.proName}</h3>
                <span className="text-[12px] text-[#6B7280]">{copy.pricing.proBadge}</span>
              </div>
              <div className="mt-5 flex items-baseline gap-2.5">
                <span
                  data-testid="price-early"
                  className="font-display-num text-[48px] text-[#0F1115]"
                >
                  {prices.early}
                </span>
                <span
                  data-testid="price-regular"
                  aria-label={copy.pricing.regular}
                  className="text-[16px] text-neutral-400 line-through tabular-nums"
                >
                  {prices.regular}
                </span>
              </div>
              <p className="mt-2.5 text-[13.5px] text-[#4B5563]">{copy.pricing.proAnchor}</p>
              <FeatureList items={copy.pricing.buyoutFeatures} />
            </div>
            <div className="relative z-[1] mt-8">
              <PlanAction
                href={lifetimeCheckout}
                onSelect={zpayAvailable ? () => onOpenCnCheckout("pro_lifetime_early") : undefined}
                label={copy.pricing.proCta}
                betaLabel={copy.pricing.betaPaidCta}
                unavailableLabel={copy.pricing.unavailablePaidCta}
                showBeta={showBeta}
                className="btn-porcelain inline-flex h-11 w-full items-center justify-center rounded-full px-4 text-[13.5px] font-medium"
                disabledClassName="inline-flex h-11 w-full cursor-not-allowed items-center justify-center rounded-full bg-[#EBECEE] px-4 text-[13.5px] font-medium text-neutral-400"
              />
            </div>
          </SpotlightCard>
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
        "btn-tactile rounded-full px-4 py-1.5 text-left text-[13px] transition-colors",
        selected
          ? "bg-white font-medium text-[#111111]"
          : "text-neutral-500 hover:text-[#111111]",
      )}
    >
      {label}
    </button>
  );
}

function FeatureList({ items }: { readonly items: readonly string[] }) {
  return (
    <ul className="mt-6 space-y-3 border-t border-black/[0.06] pt-6">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5 text-[14px] leading-[1.6] text-[#4B5563]">
          <Check className="mt-1 h-4 w-4 shrink-0 text-[#111111]" aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
