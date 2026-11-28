import type { CopyLocale } from "@aegis/core";
import { ArrowRight } from "lucide-react";
import { REPO_URL, type LandingCopy } from "../copy/landing";
import { APP_VERSION_TAG, edgeStoreUrl } from "../lib/release";
import { DenoiseSandbox } from "./DenoiseSandbox";
import { InstallAction } from "./InstallDrawer";
import { BlueprintHeroCanvas, CrosshairCorners, KineticMaskLine } from "./MotionPrimitives";

interface HeroProps {
  readonly copy: LandingCopy;
  readonly locale: CopyLocale;
  readonly onOpenInstall: () => void;
}

export function Hero({ copy, locale, onOpenInstall }: HeroProps) {
  const isZh = locale === "zh-CN";

  return (
    <BlueprintHeroCanvas>
      <div className="relative mx-auto w-full max-w-[1120px] border-x border-white/[0.08] px-5 pb-20 pt-14 sm:px-8 sm:pt-20">
        <CrosshairCorners />

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-4 font-mono text-[11px] tracking-[0.14em] text-zinc-500">
          <span>
            {isZh ? "EXSCIND · 剔刃 / SURGICAL ATTENTION ENGINE" : "EXSCIND / SURGICAL ATTENTION ENGINE"}
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`${REPO_URL}/releases/latest`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-0.5 text-[10.5px] tracking-[0.08em] text-zinc-300 transition-colors hover:border-white/35 hover:text-white"
            >
              {APP_VERSION_TAG} · {copy.hero.statusSites}
            </a>
            <a
              href={edgeStoreUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10.5px] tracking-[0.08em] text-emerald-300 transition-colors hover:border-emerald-400/60 hover:text-emerald-200"
            >
              {copy.hero.edgeLiveBadge}
            </a>
            <span>DOCUMENT_START · 0.0MS · LOCAL-FIRST</span>
          </div>
        </div>

        <div className="mt-12 grid gap-10 sm:mt-16 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            {isZh ? (
              <h1 className="hero-title text-white">
                <KineticMaskLine delay={0.02}>
                  <span className="silver-ink">把互联网从</span>
                  <span className="relative mx-0.5 inline-block whitespace-nowrap text-zinc-400">
                    多巴胺老虎机
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-white/75 to-transparent"
                    />
                  </span>
                  <span className="silver-ink">，</span>
                </KineticMaskLine>
                <br className="hidden sm:inline" />
                <KineticMaskLine delay={0.1}>
                  <span className="silver-ink">还原成纯粹的</span>
                  <span className="font-editorial italic font-normal text-white">检索工具</span>
                  <span className="silver-ink">。</span>
                </KineticMaskLine>
              </h1>
            ) : (
              <h1 className="hero-title text-white">
                <KineticMaskLine delay={0.02}>
                  <span className="silver-ink">Turn the internet from a </span>
                  <span className="relative inline-block text-zinc-400">
                    dopamine slot machine
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-white/75 to-transparent"
                    />
                  </span>
                  <span className="silver-ink"> back into a </span>
                  <span className="font-editorial italic font-normal text-white">retrieval tool</span>
                  <span className="silver-ink">.</span>
                </KineticMaskLine>
              </h1>
            )}
          </div>

          <div className="lg:col-span-4">
            <p className="text-[14.5px] leading-[1.8] text-zinc-400">{copy.hero.subtitle}</p>
            <div id="install" className="mt-7 flex flex-wrap items-center gap-3">
              <InstallAction
                label={copy.hero.install}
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
          </div>
        </div>

        <div className="mt-14 sm:mt-16">
          <DenoiseSandbox copy={copy} locale={locale} />
        </div>
      </div>
    </BlueprintHeroCanvas>
  );
}
