import type { LicenseRegion } from "@aegis/core";
import { Check } from "lucide-react";
import { pricesFor, type LandingCopy } from "../copy/landing";
import { cx } from "../lib/cx";
import { isPublicBeta } from "../lib/release";
import { BorderBeam, CrosshairCorners, FadeUp } from "./MotionPrimitives";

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
    <section id="pricing" className="border-b border-white/[0.08] bg-black">
      <div className="relative mx-auto w-full max-w-[1120px] border-x border-white/[0.08] px-5 py-24 sm:px-8">
        <CrosshairCorners />

        <FadeUp>
          <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-zinc-500">
            {copy.pricing.eyebrow}
          </p>
          <h2
            className="mt-3 text-[28px] text-white sm:text-[36px]"
            style={{ letterSpacing: "-0.03em", lineHeight: 1.2, fontWeight: 600 }}
          >
            {copy.pricing.title}
          </h2>
          {showBeta ? (
            <p
              data-testid="public-beta-pricing"
              className="mt-4 max-w-[680px] rounded-lg border border-white/15 bg-[#09090B] px-4 py-3 text-[14.5px] leading-7 text-zinc-200"
            >
              {copy.pricing.betaLead}
            </p>
          ) : null}
        </FadeUp>

        <div
          role="tablist"
          aria-label={copy.pricing.regionLabel}
          className="mt-6 inline-flex flex-wrap gap-1 rounded-md border border-white/10 bg-[#09090B] p-1"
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

        <div className="mt-8 grid gap-px overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.08] lg:grid-cols-3">
          <article className="bg-[#09090B] p-6 sm:p-7">
            <h3 className="text-[16px] font-semibold text-white">{copy.pricing.freeName}</h3>
            <p data-testid="price-free" className="mt-4 font-mono text-[32px] font-semibold text-white tabular-nums">
              {prices.free}
            </p>
            <p className="mt-1 text-[13px] text-zinc-500">{copy.pricing.forever}</p>
            <FeatureList items={copy.pricing.freeFeatures} />
          </article>

          <article
            data-testid="tier-pro"
            className="relative overflow-hidden bg-[#101219] p-6 sm:p-7"
          >
            <BorderBeam />
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[16px] font-semibold text-white">{copy.pricing.proName}</h3>
              <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-cyan-300">
                PRO
              </span>
            </div>
            <p className="mt-1 font-mono text-[12px] text-zinc-400">{copy.pricing.devices}</p>
            <dl className="mt-4 space-y-2 rounded-lg border border-white/[0.08] bg-black p-3.5">
              <PriceRow testId="price-early" label={copy.pricing.early} value={prices.early} />
              <PriceRow testId="price-regular" label={copy.pricing.regular} value={prices.regular} />
            </dl>
            <FeatureList items={copy.pricing.proFeatures} />
            <div data-testid="tier-pro-ai" className="mt-5 border-t border-white/[0.08] pt-4">
              <PriceRow testId="price-pro-ai" label={copy.pricing.proAi} value={prices.proAi} />
              <PriceRow testId="price-upgrade" label={copy.pricing.upgrade} value={prices.upgrade} />
              <Discount line={copy.pricing.halfPrice} tier="pro_ai" />
            </div>
            <Discount line={copy.pricing.halfPrice} tier="pro" />
          </article>

          <article data-testid="tier-pro-plus" className="bg-[#09090B] p-6 sm:p-7">
            <h3 className="text-[16px] font-semibold text-white">{copy.pricing.plusName}</h3>
            <p className="mt-1 text-[13px] text-zinc-500">{copy.pricing.coming}</p>
            <p data-testid="price-plus" className="mt-4 font-mono text-[32px] font-semibold text-white tabular-nums">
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
        "rounded px-3.5 py-1.5 text-left text-[12.5px] font-medium transition-colors",
        selected ? "bg-white font-semibold text-black" : "text-zinc-400 hover:text-white",
      )}
    >
      {label}
    </button>
  );
}

function FeatureList({ items }: { readonly items: readonly string[] }) {
  return (
    <ul className="mt-5 space-y-2.5 border-t border-white/[0.08] pt-4">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2 text-[13px] leading-6 text-zinc-300">
          <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-white" aria-hidden="true" />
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
      <dt className="text-[13px] text-zinc-400">{label}</dt>
      <dd data-testid={testId} className="font-mono text-[18px] font-semibold text-white tabular-nums">
        {value}
      </dd>
    </div>
  );
}

function Discount({ line, tier }: { readonly line: string; readonly tier: string }) {
  return (
    <p data-buyout-discount={tier} className="mt-4 text-[13px] leading-6 text-zinc-300">
      {line}
    </p>
  );
}
