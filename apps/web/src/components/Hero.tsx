import { ArrowRight, ShieldCheck } from "lucide-react";
import type { LandingCopy } from "../copy/landing";
import { DenoiseSandbox } from "./DenoiseSandbox";
import { InstallAction } from "./InstallDrawer";

interface HeroProps {
  readonly copy: LandingCopy;
  readonly onOpenInstall: () => void;
}

export function Hero({ copy, onOpenInstall }: HeroProps) {
  return (
    <section className="relative overflow-hidden">
      <div className="aegis-grid-bg aegis-hero-glow pointer-events-none absolute inset-0" />
      <div className="relative mx-auto w-full max-w-[1120px] px-5 pb-20 pt-10 sm:pt-14">
        <div className="mx-auto max-w-[780px] text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 font-mono text-[11.5px] font-medium text-sage shadow-aegis-xs">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>EXSCIND 剔刃 · LOCAL-FIRST ATTENTION DEFENSE · ZERO FLICKER</span>
          </span>
          <h1 className="hero-title mt-5 text-ink">{copy.hero.title}</h1>
          <p className="mx-auto mt-4 max-w-[640px] text-[16px] leading-[1.7] text-muted">
            {copy.hero.subtitle}
          </p>
          <div id="install" className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <InstallAction
              label={copy.hero.install}
              onOpen={onOpenInstall}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-sage px-6 text-[14.5px] font-medium text-white shadow-aegis-sm transition-all hover:bg-[#335f50] active:scale-[0.985]"
            />
            <a
              href="#method"
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-5 text-[14.5px] font-medium text-ink shadow-aegis-xs transition-colors hover:bg-surface-subtle"
            >
              <span>{copy.hero.focus}</span>
              <ArrowRight className="h-4 w-4 text-muted" aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="mt-12">
          <DenoiseSandbox copy={copy} />
        </div>
      </div>
    </section>
  );
}
