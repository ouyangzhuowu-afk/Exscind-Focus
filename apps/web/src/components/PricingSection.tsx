import type { LicenseRegion } from "@aegis/core";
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
      <div className="mx-auto w-full max-w-[1120px] px-5 py-20">
        <p className="font-mono text-[12px] text-sage">{copy.pricing.eyebrow}</p>
        <h2
          className="mt-3 text-[28px] text-ink"
          style={{ letterSpacing: "-0.025em", lineHeight: 1.25, fontWeight: 600 }}
        >
          {copy.pricing.title}
        </h2>
        {showBeta ? (
          <p data-testid="public-beta-pricing" className="mt-4 max-w-[640px] text-[15px] leading-7 text-ink">
            {copy.pricing.betaLead}
          </p>
        ) : null}
        <div role="tablist" aria-label={copy.pricing.regionLabel} className="mt-6 flex flex-wrap gap-2">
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
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          <article className="rounded-[10px] border border-border bg-surface p-5">
            <h3 className="text-[15px] text-ink">{copy.pricing.freeName}</h3>
            <p data-testid="price-free" className="mt-4 font-mono text-[28px] text-ink tabular-nums">
              {prices.free}
            </p>
            <p className="mt-1 text-[13px] text-muted">{copy.pricing.forever}</p>
            <FeatureList items={copy.pricing.freeFeatures} />
          </article>
          <article
            data-testid="tier-pro"
            className="rounded-[10px] border-[1.5px] border-sage bg-surface p-5"
          >
            <h3 className="text-[15px] text-ink">{copy.pricing.proName}</h3>
            <p className="mt-1 font-mono text-[12px] text-muted">{copy.pricing.devices}</p>
            <dl className="mt-4 space-y-2">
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
          <article data-testid="tier-pro-plus" className="rounded-[10px] border border-border bg-surface p-5">
            <h3 className="text-[15px] text-ink">{copy.pricing.plusName}</h3>
            <p className="mt-1 text-[13px] text-muted">{copy.pricing.coming}</p>
            <p data-testid="price-plus" className="mt-4 font-mono text-[28px] text-ink tabular-nums">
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
        "rounded-[6px] border px-3 py-2 text-left text-[13px]",
        selected ? "border-sage text-ink" : "border-border text-muted",
      )}
    >
      {label}
    </button>
  );
}

function FeatureList({ items }: { readonly items: readonly string[] }) {
  return (
    <ul className="mt-5 space-y-2 border-t border-border pt-4">
      {items.map((item) => (
        <li key={item} className="text-[13px] leading-6 text-ink">
          {item}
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
      <dd data-testid={testId} className="font-mono text-[18px] text-ink tabular-nums">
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
