import type { LicenseRegion } from "@aegis/core";
import { Check } from "lucide-react";
import { pricesFor, type LandingCopy } from "../copy/landing";
import { cx } from "../lib/cx";
import { isPublicBeta } from "../lib/release";
import { FadeUp, SectionIndex } from "./MotionPrimitives";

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
    <section id="pricing" className="border-b border-[#141413]/10 bg-[#F6F4EE]">
      <div className="mx-auto w-full max-w-[1160px] px-5 py-24 sm:px-8 sm:py-28">
        <FadeUp>
          <SectionIndex index="05" label={copy.pricing.eyebrow} />
          <h2 className="font-editorial mt-4 text-[32px] font-normal leading-[1.18] tracking-[-0.02em] text-[#141413] sm:text-[44px]">
            {copy.pricing.title}
          </h2>
          {showBeta ? (
            <p
              data-testid="public-beta-pricing"
              className="mt-5 max-w-[680px] border-l-2 border-[#141413] bg-[#ECE9E0]/60 px-4 py-3 text-[14.5px] leading-7 text-[#3E3D39]"
            >
              {copy.pricing.betaLead}
            </p>
          ) : null}
        </FadeUp>

        <div
          role="tablist"
          aria-label={copy.pricing.regionLabel}
          className="mt-7 inline-flex flex-wrap gap-1 rounded-[6px] border border-[#141413]/15 bg-[#FCFBF8] p-1"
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

        <div className="mt-10 grid border-l border-t border-[#141413]/12 lg:grid-cols-3">
          <article className="border-b border-r border-[#141413]/12 bg-[#F6F4EE] p-7 sm:p-8">
            <h3 className="text-[16px] font-medium text-[#141413]">{copy.pricing.freeName}</h3>
            <p data-testid="price-free" className="mt-4 font-mono text-[32px] font-medium text-[#141413] tabular-nums">
              {prices.free}
            </p>
            <p className="mt-1 text-[13px] text-[#7A7770]">{copy.pricing.forever}</p>
            <FeatureList items={copy.pricing.freeFeatures} />
          </article>

          <article
            data-testid="tier-pro"
            className="relative border-b border-r border-[#141413]/12 border-t-2 border-t-[#141413] bg-[#FCFBF8] p-7 sm:p-8"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[16px] font-medium text-[#141413]">{copy.pricing.proName}</h3>
              <span className="rounded-[4px] border border-[#141413]/25 px-2 py-0.5 font-mono text-[10.5px] font-medium text-[#141413]">
                PRO
              </span>
            </div>
            <p className="mt-1 font-mono text-[12px] text-[#7A7770]">{copy.pricing.devices}</p>
            <dl className="mt-4 space-y-2 rounded-[6px] border border-[#141413]/10 bg-[#F6F4EE] p-3.5">
              <PriceRow testId="price-early" label={copy.pricing.early} value={prices.early} />
              <PriceRow testId="price-regular" label={copy.pricing.regular} value={prices.regular} />
            </dl>
            <FeatureList items={copy.pricing.proFeatures} />
            <div data-testid="tier-pro-ai" className="mt-5 border-t border-[#141413]/10 pt-4">
              <PriceRow testId="price-pro-ai" label={copy.pricing.proAi} value={prices.proAi} />
              <PriceRow testId="price-upgrade" label={copy.pricing.upgrade} value={prices.upgrade} />
              <Discount line={copy.pricing.halfPrice} tier="pro_ai" />
            </div>
            <Discount line={copy.pricing.halfPrice} tier="pro" />
          </article>

          <article
            data-testid="tier-pro-plus"
            className="border-b border-r border-[#141413]/12 bg-[#F6F4EE] p-7 sm:p-8"
          >
            <h3 className="text-[16px] font-medium text-[#141413]">{copy.pricing.plusName}</h3>
            <p className="mt-1 text-[13px] text-[#7A7770]">{copy.pricing.coming}</p>
            <p data-testid="price-plus" className="mt-4 font-mono text-[32px] font-medium text-[#141413] tabular-nums">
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
        "btn-tactile rounded-[4px] px-3.5 py-1.5 text-left text-[12.5px] font-medium transition-colors",
        selected ? "bg-[#141413] text-[#F6F4EE]" : "text-[#5C5A54] hover:text-[#141413]",
      )}
    >
      {label}
    </button>
  );
}

function FeatureList({ items }: { readonly items: readonly string[] }) {
  return (
    <ul className="mt-5 space-y-2.5 border-t border-[#141413]/10 pt-4">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2 text-[13px] leading-6 text-[#3E3D39]">
          <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-[#2F5D4E]" aria-hidden="true" />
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
      <dt className="text-[13px] text-[#5C5A54]">{label}</dt>
      <dd data-testid={testId} className="font-mono text-[18px] font-medium text-[#141413] tabular-nums">
        {value}
      </dd>
    </div>
  );
}

function Discount({ line, tier }: { readonly line: string; readonly tier: string }) {
  return (
    <p data-buyout-discount={tier} className="mt-4 text-[13px] leading-6 text-[#5C5A54]">
      {line}
    </p>
  );
}
