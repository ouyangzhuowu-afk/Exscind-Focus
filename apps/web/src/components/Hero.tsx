import type { LandingCopy } from "../copy/landing";
import { DenoiseSandbox } from "./DenoiseSandbox";

interface HeroProps {
  readonly copy: LandingCopy;
}

export function Hero({ copy }: HeroProps) {
  return (
    <div className="mx-auto w-full max-w-[1120px] px-5 pb-20 pt-14">
      <div className="mx-auto max-w-[720px] text-center">
        <p className="font-mono text-[12px] text-sage">
          EXSCIND 剔刃 · LOCAL-FIRST ATTENTION DEFENSE · ZERO FLICKER
        </p>
        <h1
          className="mt-4 text-ink"
          style={{
            fontSize: "clamp(32px, 4.4vw, 50px)",
            fontWeight: 600,
            letterSpacing: "-0.03em",
            lineHeight: 1.15,
          }}
        >
          {copy.hero.title}
        </h1>
        <p className="mx-auto mt-4 max-w-[640px] text-[16px] leading-[1.65] text-muted">
          {copy.hero.subtitle}
        </p>
      </div>
      <div className="mt-10">
        <DenoiseSandbox copy={copy} />
      </div>
      <div id="install" className="mt-[28px] flex flex-wrap items-center justify-center gap-3">
        <a
          href="#install"
          className="inline-flex h-11 items-center justify-center rounded-[8px] bg-sage px-5 text-[14px] text-white"
        >
          {copy.hero.install}
        </a>
        <a
          href="#method"
          className="inline-flex h-11 items-center justify-center rounded-[8px] border border-border px-5 text-[14px] text-ink"
        >
          {copy.hero.focus}
        </a>
      </div>
    </div>
  );
}
