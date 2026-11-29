import { useState } from "react";
import type { CopyLocale, LicensePlanCode, LicenseRegion } from "@aegis/core";
import { Check } from "lucide-react";
import { pricesFor, type LandingCopy } from "../copy/landing";
import { cx } from "../lib/cx";
import type { ClientDevice } from "../lib/device";
import { checkoutUrl, isPublicBeta } from "../lib/release";
import { InstallAction } from "./InstallAction";
import { FadeUp } from "./MotionPrimitives";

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
    <section id="pricing" className="border-b border-white/[0.08] bg-[#050506]">
      <div className="mx-auto w-full max-w-[1120px] border-x border-white/[0.08] px-5 py-20 sm:px-8 sm:py-24">
        <FadeUp>
          <p className="text-[13px] font-medium text-zinc-400">{copy.pricing.eyebrow}</p>
          <h2 className="section-title mt-3">{copy.pricing.title}</h2>
          {showBeta ? (
            <div
              data-testid="public-beta-pricing"
              className="mt-4 max-w-[680px] rounded-lg border border-white/12 bg-[#09090B] px-4 py-3 text-[14px] leading-7 text-zinc-300"
            >
              <span className="mb-1 inline-flex rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[12px] font-medium text-emerald-300">
                {copy.beta.label}
              </span>
              <p className="mt-1">{copy.pricing.betaLead}</p>
            </div>
          ) : null}
          {showCnComingSoon ? (
            <div
              data-testid="cn-checkout-coming-soon"
              className="mt-4 max-w-[680px] rounded-lg border border-white/12 bg-[#09090B] px-4 py-3 text-[13.5px] leading-7 text-zinc-300"
            >
              <p>{copy.pricing.cnComingSoonLead}</p>
            </div>
          ) : null}
        </FadeUp>

        {locale === "zh-CN" ? (
          <div
            role="tablist"
            aria-label={copy.pricing.regionLabel}
            className="mt-6 inline-flex flex-wrap gap-1 rounded-full border border-white/10 bg-[#09090B] p-1"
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

        <div className="mt-8 grid gap-px overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-3">
          <article
            data-testid="tier-free"
            className="flex flex-col justify-between bg-[#09090B] p-7 sm:p-8"
          >
            <div>
              <h3 className="text-[16px] font-medium text-white">{copy.pricing.freeName}</h3>
              <p
                data-testid="price-free"
                className="mt-4 font-mono text-[36px] font-medium leading-none text-white tabular-nums"
              >
                {prices.free}
              </p>
              <p className="mt-2.5 text-[13px] text-zinc-400">{copy.pricing.forever}</p>
              <FeatureList items={copy.pricing.freeFeatures} />
            </div>
            <div className="mt-7 pt-2">
              <InstallAction
                label={copy.pricing.freeCta}
                device={device}
                onOpen={onOpenInstall}
                className="btn-tactile inline-flex h-10 w-full items-center justify-center rounded-full border border-white/15 bg-transparent px-4 text-[13px] font-medium text-zinc-200 hover:border-white/35 hover:text-white"
              />
            </div>
          </article>

          <article
            data-testid="tier-annual"
            className="order-first flex flex-col justify-between border-t-[1.5px] border-t-white bg-[#0F0F12] p-7 sm:p-8 md:order-none"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-[16px] font-medium text-white">
                    {billingCycle === "annual" ? copy.pricing.annualName : copy.pricing.subName}
                  </h3>
                  <span className="rounded-full border border-white/25 bg-white/[0.08] px-2 py-0.5 font-mono text-[12px] font-medium text-white">
                    {copy.pricing.subBadge}
                  </span>
                </div>
                <div
                  role="group"
                  aria-label={copy.pricing.subName}
                  className="inline-flex items-center rounded-full border border-white/15 bg-[#050506] p-0.5"
                >
                  <button
                    type="button"
                    data-testid="billing-annual"
                    aria-pressed={billingCycle === "annual"}
                    onClick={() => setBillingCycle("annual")}
                    className={cx(
                      "rounded-full px-2.5 py-0.5 font-mono text-[12px] transition-colors",
                      billingCycle === "annual"
                        ? "bg-white font-semibold text-black"
                        : "text-zinc-400 hover:text-white",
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
                      "rounded-full px-2.5 py-0.5 font-mono text-[12px] transition-colors",
                      billingCycle === "quarterly"
                        ? "bg-white font-semibold text-black"
                        : "text-zinc-400 hover:text-white",
                    )}
                  >
                    {copy.pricing.billingQuarterly}
                  </button>
                </div>
              </div>
              <p
                data-testid="price-annual"
                className="mt-4 font-mono text-[36px] font-medium leading-none text-white tabular-nums"
              >
                {billingCycle === "annual" ? prices.annual : prices.quarterly}
              </p>
              <p className="mt-2.5 text-[13px] text-zinc-400">
                {billingCycle === "annual" ? prices.annualNote : copy.pricing.quarterlyNote}
              </p>
              <FeatureList items={copy.pricing.subFeatures} />
            </div>
            <div className="mt-7 pt-2">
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
                className="btn-tactile inline-flex h-10 w-full items-center justify-center rounded-full bg-white px-4 text-[13px] font-medium text-black hover:bg-zinc-200"
                disabledClassName="inline-flex h-10 w-full cursor-not-allowed items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-4 text-[13px] font-medium text-zinc-400"
              />
            </div>
          </article>

          <article
            data-testid="tier-pro"
            className="flex flex-col justify-between bg-[#09090B] p-7 sm:p-8"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[16px] font-medium text-white">{copy.pricing.proName}</h3>
                <span className="rounded-full border border-white/20 bg-white/[0.05] px-2.5 py-0.5 font-mono text-[12px] font-medium text-zinc-200">
                  {copy.pricing.proBadge}
                </span>
              </div>
              <div className="mt-4 flex items-baseline gap-3">
                <span
                  data-testid="price-early"
                  className="font-mono text-[36px] font-medium leading-none text-white tabular-nums"
                >
                  {prices.early}
                </span>
                <span
                  data-testid="price-regular"
                  aria-label={copy.pricing.regular}
                  className="font-mono text-[16px] text-zinc-500 line-through tabular-nums"
                >
                  {prices.regular}
                </span>
              </div>
              <p className="mt-2.5 text-[13px] font-medium text-zinc-200">{copy.pricing.proAnchor}</p>
              <p className="mt-1 text-[12.5px] text-zinc-400">{copy.pricing.buyoutNote}</p>
              <FeatureList items={copy.pricing.buyoutFeatures} />
            </div>
            <div className="mt-7 pt-2">
              <PlanAction
                href={lifetimeCheckout}
                onSelect={zpayAvailable ? () => onOpenCnCheckout("pro_lifetime_early") : undefined}
                label={copy.pricing.proCta}
                betaLabel={copy.pricing.betaPaidCta}
                unavailableLabel={copy.pricing.unavailablePaidCta}
                showBeta={showBeta}
                className="btn-tactile inline-flex h-10 w-full items-center justify-center rounded-full border border-white/20 bg-white/[0.06] px-4 text-[13px] font-medium text-white hover:border-white/40 hover:bg-white/[0.12]"
                disabledClassName="inline-flex h-10 w-full cursor-not-allowed items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-4 text-[13px] font-medium text-zinc-400"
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
        "btn-tactile rounded-full px-3.5 py-1.5 text-left text-[12.5px] font-medium transition-colors",
        selected ? "bg-white font-semibold text-black" : "text-zinc-400 hover:text-white",
      )}
    >
      {label}
    </button>
  );
}

function FeatureList({ items }: { readonly items: readonly string[] }) {
  return (
    <ul className="mt-6 space-y-2.5 border-t border-white/[0.08] pt-5">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5 text-[13.5px] leading-6 text-zinc-300">
          <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-white" aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
