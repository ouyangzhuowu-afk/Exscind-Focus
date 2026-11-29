import type { CopyLocale } from "@aegis/core";
import { ArrowRight } from "lucide-react";
import type { LandingCopy } from "../copy/landing";
import type { ClientDevice } from "../lib/device";
import { chromeStoreUrl, edgeStoreUrl } from "../lib/release";
import { DenoiseSandbox } from "./DenoiseSandbox";
import { InstallAction, installCtaLabel } from "./InstallAction";

interface HeroProps {
  readonly copy: LandingCopy;
  readonly locale: CopyLocale;
  readonly device: ClientDevice;
  readonly onOpenInstall: () => void;
}

export function Hero({ copy, locale, device, onOpenInstall }: HeroProps) {
  const isZh = locale === "zh-CN";
  const ctaLabel = installCtaLabel(copy, device, false);

  return (
    <section className="relative border-b border-white/[0.08] bg-[#050506]">
      <div className="mx-auto w-full max-w-[1120px] border-x border-white/[0.08] px-5 pb-20 pt-12 sm:px-8 sm:pt-16">
        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={chromeStoreUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-[12px] text-emerald-300 transition-colors hover:border-emerald-400/60 hover:text-emerald-200"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
            <span>{copy.hero.chromeLiveBadge}</span>
          </a>
          <a
            href={edgeStoreUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 font-mono text-[12px] text-zinc-300 transition-colors hover:border-white/35 hover:text-white"
          >
            <span>{copy.hero.edgeLiveBadge}</span>
          </a>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            {isZh ? (
              <h1 className="hero-title text-white">{copy.hero.titleLead}</h1>
            ) : (
              <h1 className="hero-title text-white">
                <span>{copy.hero.titleLead} </span>
                <span className="font-editorial italic font-normal text-white">
                  {copy.hero.titleAccent}
                </span>
              </h1>
            )}
          </div>

          <div className="lg:col-span-5">
            <p className="text-[16px] leading-[1.7] text-zinc-400">{copy.hero.subtitle}</p>
            <div id="install" className="mt-6 flex flex-wrap items-center gap-3">
              <InstallAction
                label={ctaLabel}
                device={device}
                onOpen={onOpenInstall}
                className="btn-tactile inline-flex h-11 items-center justify-center rounded-full bg-white px-6 text-[13.5px] font-medium text-black hover:bg-zinc-200"
              />
              <a
                href="#method"
                className="btn-tactile inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-white/15 bg-[#0A0A0C] px-5 text-[13.5px] font-medium text-zinc-200 hover:border-white/35 hover:text-white"
              >
                <span>{copy.hero.focus}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
            <p className="mt-3 text-[12.5px] text-zinc-400">{copy.hero.trustLine}</p>
          </div>
        </div>

        <div className="mt-12 sm:mt-14">
          <DenoiseSandbox copy={copy} locale={locale} />
        </div>
      </div>
    </section>
  );
}
