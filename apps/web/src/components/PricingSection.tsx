import { useState } from "react";
import type { CopyLocale, LicenseRegion } from "@aegis/core";
import { Check } from "lucide-react";
import { pricesFor, type LandingCopy } from "../copy/landing";
import { cx } from "../lib/cx";
import { checkoutUrl, isPublicBeta } from "../lib/release";
import { InstallAction } from "./InstallDrawer";
import { CrosshairCorners, FadeUp } from "./MotionPrimitives";

interface PricingSectionProps {
  readonly copy: LandingCopy;
  readonly locale?: CopyLocale;
  readonly region: LicenseRegion;
  readonly onRegion: (region: LicenseRegion) => void;
  readonly showBeta?: boolean;
  readonly onOpenInstall?: () => void;
  readonly onOpenInstallFromPricing?: () => void;
}

const HOURS_OPTIONS = [1, 2, 4, 6, 8] as const;

export function PricingSection({
  copy,
  locale = "zh-CN",
  region,
  onRegion,
  showBeta = isPublicBeta(),
  onOpenInstall = () => undefined,
  onOpenInstallFromPricing,
}: PricingSectionProps) {
  const prices = pricesFor(region, locale);
  const [dailyHours, setDailyHours] = useState<number>(2);
  const [billingCycle, setBillingCycle] = useState<"annual" | "quarterly">("annual");
  const annualHours = dailyHours * 365;
  const fullDays = (annualHours / 24).toFixed(1);
  const subCheckout = checkoutUrl(region, billingCycle);
  const lifetimeCheckout = checkoutUrl(region, "lifetime");
  const pricingFallback = onOpenInstallFromPricing ?? onOpenInstall;

  return (
    <section id="pricing" className="border-b border-white/[0.08] bg-[#08080A]">
      <div className="relative mx-auto w-full max-w-[1120px] border-x border-white/[0.08] px-5 py-24 sm:px-8">
        <CrosshairCorners />

        <FadeUp>
          <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-zinc-500">
            {copy.pricing.eyebrow}
          </p>
          <h2 className="font-editorial silver-ink mt-3 text-[30px] font-normal leading-[1.18] tracking-[-0.02em] sm:text-[40px]">
            {copy.pricing.title}
          </h2>
          {showBeta ? (
            <div
              data-testid="public-beta-pricing"
              className="mt-4 max-w-[680px] rounded-lg border border-white/12 bg-[#09090B] px-4 py-3 text-[14px] leading-7 text-zinc-300"
            >
              <span className="mb-1 inline-flex rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-300">
                {copy.beta.label}
              </span>
              <p className="mt-1">{copy.pricing.betaLead}</p>
            </div>
          ) : null}
        </FadeUp>

        {/* Interactive Time-Reclaimed ROI Bar */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#09090B] px-5 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[13px] text-zinc-300">{copy.pricing.calcLabel}</span>
            <div className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#050506] p-1">
              {HOURS_OPTIONS.map((hrs) => (
                <button
                  key={hrs}
                  type="button"
                  aria-pressed={dailyHours === hrs}
                  onClick={() => setDailyHours(hrs)}
                  className={cx(
                    "btn-tactile rounded-full px-2.5 py-0.5 font-mono text-[11.5px] transition-colors",
                    dailyHours === hrs
                      ? "bg-white font-semibold text-black"
                      : "text-zinc-400 hover:text-white",
                  )}
                >
                  {hrs}h
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span data-testid="roi-result" className="font-mono text-[13px] font-medium text-white">
              {copy.pricing.calcResult(annualHours, fullDays)}
            </span>
            <span className="font-mono text-[11.5px] text-zinc-400">
              {copy.pricing.calcAnchor(prices.perDay)}
            </span>
          </div>
        </div>

        <div
          role="tablist"
          aria-label={copy.pricing.regionLabel}
          className="mt-6 inline-flex flex-wrap gap-1 rounded-full border border-white/10 bg-[#09090B] p-1"
        >
          <RegionTab
            selected={region === "cn"}
            label={copy.pricing.cn}
            onSelect={() => onRegion("cn")}
          />
          <RegionTab
            selected={region === "global"}
            label={copy.pricing.global}
            onSelect={() => onRegion("global")}
          />
        </div>

        <div className="mt-8 grid gap-px overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-3">
          <article className="flex flex-col justify-between bg-[#09090B] p-7 sm:p-8">
            <div>
              <h3 className="text-[16px] font-medium text-white">{copy.pricing.freeName}</h3>
              <p data-testid="price-free" className="mt-4 font-mono text-[36px] font-medium leading-none text-white tabular-nums">
                {prices.free}
              </p>
              <p className="mt-2.5 text-[13px] text-zinc-500">{copy.pricing.forever}</p>
              <FeatureList items={copy.pricing.freeFeatures} />
            </div>
            <div className="mt-7 pt-2">
              <InstallAction
                label={copy.pricing.freeCta}
                onOpen={onOpenInstall}
                className="btn-tactile inline-flex h-10 w-full items-center justify-center rounded-full border border-white/15 bg-transparent px-4 text-[13px] font-medium text-zinc-200 hover:border-white/35 hover:text-white"
              />
            </div>
          </article>

          <article data-testid="tier-annual" className="flex flex-col justify-between bg-[#09090B] p-7 sm:p-8">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[16px] font-medium text-white">
                  {billingCycle === "annual" ? copy.pricing.annualName : copy.pricing.subName}
                </h3>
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
                      "rounded-full px-2.5 py-0.5 font-mono text-[10.5px] transition-colors",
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
                      "rounded-full px-2.5 py-0.5 font-mono text-[10.5px] transition-colors",
                      billingCycle === "quarterly"
                        ? "bg-white font-semibold text-black"
                        : "text-zinc-400 hover:text-white",
                    )}
                  >
                    {copy.pricing.billingQuarterly}
                  </button>
                </div>
              </div>
              <p data-testid="price-annual" className="mt-4 font-mono text-[36px] font-medium leading-none text-white tabular-nums">
                {billingCycle === "annual" ? prices.annual : prices.quarterly}
              </p>
              <p className="mt-2.5 text-[12.5px] text-zinc-400">
                {billingCycle === "annual" ? copy.pricing.annualNote : copy.pricing.quarterlyNote}
              </p>
              <FeatureList items={copy.pricing.proFeatures} />
            </div>
            <div className="mt-7 pt-2">
              <PlanAction
                href={subCheckout}
                label={billingCycle === "annual" ? copy.pricing.annualCta : copy.pricing.quarterlyCta}
                onFallback={pricingFallback}
                className="btn-tactile inline-flex h-10 w-full items-center justify-center rounded-full border border-white/20 bg-white/[0.05] px-4 text-[13px] font-medium text-white hover:border-white/40 hover:bg-white/[0.1]"
              />
            </div>
          </article>

          <article
            data-testid="tier-pro"
            className="relative flex flex-col justify-between overflow-hidden border-t-[1.5px] border-t-white bg-[#0F0F12] p-7 sm:p-8"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[16px] font-medium text-white">{copy.pricing.proName}</h3>
                <span className="rounded-full border border-white/25 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-white">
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
              <p className="mt-2.5 text-[12.5px] font-medium text-zinc-200">{copy.pricing.proAnchor}</p>
              <p className="mt-1 text-[12px] text-zinc-400">{copy.pricing.buyoutNote}</p>
              <FeatureList items={copy.pricing.proFeatures} />
            </div>
            <div className="mt-7 pt-2">
              <PlanAction
                href={lifetimeCheckout}
                label={copy.pricing.proCta}
                onFallback={pricingFallback}
                className="btn-tactile inline-flex h-10 w-full items-center justify-center rounded-full bg-white px-4 text-[13px] font-medium text-black hover:bg-zinc-200"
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
  label,
  className,
  onFallback,
}: {
  readonly href: string | null;
  readonly label: string;
  readonly className: string;
  readonly onFallback: () => void;
}) {
  if (href !== null) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        {label}
      </a>
    );
  }
  return (
    <button type="button" onClick={onFallback} className={className}>
      {label}
    </button>
  );
}

function RegionTab({
  selected,
  label,
  onSelect,
}: {
  readonly selected: boolean;
  readonly label: string;
  readonly onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onSelect}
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
        <li key={item} className="flex items-start gap-2.5 text-[13px] leading-6 text-zinc-300">
          <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-white" aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
