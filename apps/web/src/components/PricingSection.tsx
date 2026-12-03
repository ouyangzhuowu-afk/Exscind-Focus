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
    <section id="pricing" className="scroll-mt-20 bg-white">
      <div className="mx-auto w-full max-w-[1160px] px-5 py-20 sm:px-8 sm:py-28">
        <FadeUp className="mx-auto max-w-[680px] text-center">
          <p className="font-mono text-[12px] font-medium text-teal-700">{copy.pricing.eyebrow}</p>
          <h2 className="section-title mt-3">{copy.pricing.title}</h2>
          {showBeta ? (
            <div
              data-testid="public-beta-pricing"
              className="mx-auto mt-4 max-w-[640px] rounded-2xl border border-teal-200/80 bg-teal-50/70 px-4 py-3 text-[14px] leading-7 text-slate-700"
            >
              <span className="mb-1 inline-flex rounded-full bg-teal-600/10 px-2.5 py-0.5 font-mono text-[12px] font-medium text-teal-800">
                {copy.beta.label}
              </span>
              <p className="mt-1">{copy.pricing.betaLead}</p>
            </div>
          ) : null}
          {showCnComingSoon ? (
            <div
              data-testid="cn-checkout-coming-soon"
              className="mx-auto mt-4 max-w-[640px] rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-[13.5px] leading-7 text-slate-700"
            >
              <p>{copy.pricing.cnComingSoonLead}</p>
            </div>
          ) : null}

          {locale === "zh-CN" ? (
            <div className="mt-7 flex justify-center">
              <div
                role="tablist"
                aria-label={copy.pricing.regionLabel}
                className="inline-flex flex-wrap gap-1 rounded-full border border-slate-200 bg-slate-100/90 p-1"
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

        <div className="mt-11 grid gap-6 md:grid-cols-3">
          {/* Tier 1: Free */}
          <article
            data-testid="tier-free"
            className="flex flex-col justify-between rounded-[26px] border border-slate-200/90 bg-[#F8FAFC] p-7 sm:p-8"
          >
            <div>
              <h3 className="text-[17px] font-semibold text-[#111318]">{copy.pricing.freeName}</h3>
              <p
                data-testid="price-free"
                className="mt-5 font-mono text-[40px] font-semibold leading-none tracking-tight text-[#111318] tabular-nums"
              >
                {prices.free}
              </p>
              <p className="mt-2.5 text-[13.5px] text-slate-500">{copy.pricing.forever}</p>
              <FeatureList items={copy.pricing.freeFeatures} />
            </div>
            <div className="mt-8 pt-2">
              <InstallAction
                label={copy.pricing.freeCta}
                device={device}
                onOpen={onOpenInstall}
                className="btn-tactile inline-flex h-11 w-full items-center justify-center rounded-full border border-slate-300 bg-white px-4 text-[13.5px] font-medium text-[#111318] shadow-xs hover:border-slate-400 hover:bg-slate-50"
              />
            </div>
          </article>

          {/* Tier 2: Pro (Featured) */}
          <article
            data-testid="tier-annual"
            className="order-first flex flex-col justify-between rounded-[26px] border-2 border-teal-600 bg-white p-7 shadow-[0_24px_64px_-24px_rgba(13,148,136,0.22)] sm:p-8 md:order-none"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-[17px] font-semibold text-[#111318]">
                    {billingCycle === "annual" ? copy.pricing.annualName : copy.pricing.subName}
                  </h3>
                  <span className="rounded-full bg-teal-50 px-2.5 py-0.5 font-mono text-[11.5px] font-semibold text-teal-800 ring-1 ring-teal-200">
                    {copy.pricing.subBadge}
                  </span>
                </div>
                <div
                  role="group"
                  aria-label={copy.pricing.subName}
                  className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 p-0.5"
                >
                  <button
                    type="button"
                    data-testid="billing-annual"
                    aria-pressed={billingCycle === "annual"}
                    onClick={() => setBillingCycle("annual")}
                    className={cx(
                      "rounded-full px-2.5 py-0.5 font-mono text-[11.5px] transition-colors",
                      billingCycle === "annual"
                        ? "bg-white font-semibold text-[#111318] shadow-xs"
                        : "text-slate-500 hover:text-[#111318]",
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
                      "rounded-full px-2.5 py-0.5 font-mono text-[11.5px] transition-colors",
                      billingCycle === "quarterly"
                        ? "bg-white font-semibold text-[#111318] shadow-xs"
                        : "text-slate-500 hover:text-[#111318]",
                    )}
                  >
                    {copy.pricing.billingQuarterly}
                  </button>
                </div>
              </div>
              <p
                data-testid="price-annual"
                className="mt-5 font-mono text-[40px] font-semibold leading-none tracking-tight text-[#111318] tabular-nums"
              >
                {billingCycle === "annual" ? prices.annual : prices.quarterly}
              </p>
              <p className="mt-2.5 text-[13.5px] text-slate-600">
                {billingCycle === "annual" ? prices.annualNote : copy.pricing.quarterlyNote}
              </p>
              <FeatureList items={copy.pricing.subFeatures} accent />
            </div>
            <div className="mt-8 pt-2">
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
                className="btn-tactile inline-flex h-11 w-full items-center justify-center rounded-full bg-[#111318] px-4 text-[13.5px] font-medium text-white shadow-[0_12px_28px_-10px_rgba(17,19,24,0.45)] hover:bg-[#272B36]"
                disabledClassName="inline-flex h-11 w-full cursor-not-allowed items-center justify-center rounded-full border border-slate-200 bg-slate-100 px-4 text-[13.5px] font-medium text-slate-400"
              />
            </div>
          </article>

          {/* Tier 3: V1.x Buyout */}
          <article
            data-testid="tier-pro"
            className="flex flex-col justify-between rounded-[26px] border border-slate-200/90 bg-white p-7 shadow-[0_12px_36px_-22px_rgba(15,23,42,0.12)] sm:p-8"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[17px] font-semibold text-[#111318]">{copy.pricing.proName}</h3>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11.5px] font-medium text-slate-700">
                  {copy.pricing.proBadge}
                </span>
              </div>
              <div className="mt-5 flex items-baseline gap-3">
                <span
                  data-testid="price-early"
                  className="font-mono text-[40px] font-semibold leading-none tracking-tight text-[#111318] tabular-nums"
                >
                  {prices.early}
                </span>
                <span
                  data-testid="price-regular"
                  aria-label={copy.pricing.regular}
                  className="font-mono text-[16px] text-slate-400 line-through tabular-nums"
                >
                  {prices.regular}
                </span>
              </div>
              <p className="mt-2.5 text-[13.5px] font-medium text-teal-800">{copy.pricing.proAnchor}</p>
              <p className="mt-1 text-[12.5px] text-slate-500">{copy.pricing.buyoutNote}</p>
              <FeatureList items={copy.pricing.buyoutFeatures} />
            </div>
            <div className="mt-8 pt-2">
              <PlanAction
                href={lifetimeCheckout}
                onSelect={zpayAvailable ? () => onOpenCnCheckout("pro_lifetime_early") : undefined}
                label={copy.pricing.proCta}
                betaLabel={copy.pricing.betaPaidCta}
                unavailableLabel={copy.pricing.unavailablePaidCta}
                showBeta={showBeta}
                className="btn-tactile inline-flex h-11 w-full items-center justify-center rounded-full border border-slate-300 bg-white px-4 text-[13.5px] font-medium text-[#111318] hover:border-[#111318] hover:bg-slate-50"
                disabledClassName="inline-flex h-11 w-full cursor-not-allowed items-center justify-center rounded-full border border-slate-200 bg-slate-100 px-4 text-[13.5px] font-medium text-slate-400"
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
        "btn-tactile rounded-full px-4 py-1.5 text-left text-[12.5px] font-medium transition-all",
        selected
          ? "bg-white font-semibold text-[#111318] shadow-xs"
          : "text-slate-500 hover:text-[#111318]",
      )}
    >
      {label}
    </button>
  );
}

function FeatureList({
  items,
  accent = false,
}: {
  readonly items: readonly string[];
  readonly accent?: boolean;
}) {
  return (
    <ul className="mt-6 space-y-3 border-t border-slate-200/80 pt-5">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5 text-[13.5px] leading-[1.65] text-slate-600">
          <Check
            className={cx("mt-1 h-4 w-4 shrink-0", accent ? "text-teal-600" : "text-slate-700")}
            aria-hidden="true"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
