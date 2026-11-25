import type { LicenseRegion } from "@aegis/core";
import { Check, Sparkles } from "lucide-react";
import { pricesFor, type LandingCopy } from "../copy/landing";
import { cx } from "../lib/cx";
import { isPublicBeta } from "../lib/release";

interface PricingSectionProps {
  readonly copy: LandingCopy;
  readonly region: LicenseRegion;
  readonly onRegion: (region: LicenseRegion) => void;
  readonly showBeta?: boolean;
}

export function PricingSection({
  copy,
  region,
  onRegion,
  showBeta = isPublicBeta(),
}: PricingSectionProps) {
  const prices = pricesFor(region);

  return (
    <section id="pricing" className="border-t border-border bg-canvas">
      <div className="mx-auto w-full max-w-[1120px] px-5 py-24">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 font-mono text-[11.5px] text-sage shadow-aegis-xs">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copy.pricing.eyebrow}</span>
        </span>
        <h2
          className="mt-4 text-[28px] text-ink sm:text-[34px]"
          style={{ letterSpacing: "-0.025em", lineHeight: 1.22, fontWeight: 600 }}
        >
          {copy.pricing.title}
        </h2>
        {showBeta ? (
          <p
            data-testid="public-beta-pricing"
            className="mt-4 max-w-[660px] rounded-xl border border-sage/25 bg-sage-soft px-4 py-3 text-[14.5px] leading-7 text-ink"
          >
            {copy.pricing.betaLead}
          </p>
        ) : null}

        <div
          role="tablist"
          aria-label={copy.pricing.regionLabel}
          className="mt-6 inline-flex flex-wrap gap-1.5 rounded-xl border border-border bg-surface-subtle p-1"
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

        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          <article className="aegis-card-elevated rounded-2xl p-6">
            <h3 className="text-[16px] font-semibold text-ink">{copy.pricing.freeName}</h3>
            <p data-testid="price-free" className="mt-4 font-mono text-[30px] font-semibold text-ink tabular-nums">
              {prices.free}
            </p>
            <p className="mt-1 text-[13px] text-muted">{copy.pricing.forever}</p>
            <FeatureList items={copy.pricing.freeFeatures} />
          </article>

          <article
            data-testid="tier-pro"
            className="aegis-card-elevated rounded-2xl border-[1.5px] border-sage p-6 shadow-aegis-md"
          >
            <h3 className="text-[16px] font-semibold text-ink">{copy.pricing.proName}</h3>
            <p className="mt-1 font-mono text-[12px] text-muted">{copy.pricing.devices}</p>
            <dl className="mt-4 space-y-2 rounded-xl border border-border bg-surface-subtle p-3.5">
              <PriceRow testId="price-early" label={copy.pricing.early} value={prices.early} />
              <PriceRow testId="price-regular" label={copy.pricing.regular} value={prices.regular} />
            </dl>
            <FeatureList items={copy.pricing.proFeatures} />
            <div data-testid="tier-pro-ai" className="mt-5 border-t border-border pt-4">
              <PriceRow testId="price-pro-ai" label={copy.pricing.proAi} value={prices.proAi} />
              <PriceRow testId="price-upgrade" label={copy.pricing.upgrade} value={prices.upgrade} />
              <Discount line={copy.pricing.halfPrice} tier="pro_ai" />
            </div>
            <Discount line={copy.pricing.halfPrice} tier="pro" />
          </article>

          <article data-testid="tier-pro-plus" className="aegis-card-elevated rounded-2xl p-6">
            <h3 className="text-[16px] font-semibold text-ink">{copy.pricing.plusName}</h3>
            <p className="mt-1 text-[13px] text-muted">{copy.pricing.coming}</p>
            <p data-testid="price-plus" className="mt-4 font-mono text-[30px] font-semibold text-ink tabular-nums">
              {copy.pricing.plusPrice}
            </p>
            <FeatureList items={copy.pricing.plusFeatures} />
            <Discount line={copy.pricing.halfPrice} tier="pro_plus" />
          </article>
        </div>
      </div>
    </section>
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
        "rounded-lg px-3.5 py-2 text-left text-[13px] font-medium transition-all",
        selected
          ? "border border-border bg-card text-ink shadow-aegis-xs"
          : "text-muted hover:text-ink",
      )}
    >
      {label}
    </button>
  );
}

function FeatureList({ items }: { readonly items: readonly string[] }) {
  return (
    <ul className="mt-5 space-y-2.5 border-t border-border pt-4">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2 text-[13px] leading-6 text-ink">
          <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-sage" aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function PriceRow({
  label,
  value,
  testId,
}: {
  readonly label: string;
  readonly value: string;
  readonly testId: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd data-testid={testId} className="font-mono text-[18px] font-semibold text-ink tabular-nums">
        {value}
      </dd>
    </div>
  );
}

function Discount({ line, tier }: { readonly line: string; readonly tier: string }) {
  return (
    <p data-buyout-discount={tier} className="mt-4 text-[13px] leading-6 text-sage">
      {line}
    </p>
  );
}
