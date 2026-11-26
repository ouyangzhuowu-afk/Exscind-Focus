import { ArrowRight } from "lucide-react";
import type { LandingCopy } from "../copy/landing";
import { DenoiseSandbox } from "./DenoiseSandbox";
import { InstallAction } from "./InstallDrawer";
import { FadeUp } from "./MotionPrimitives";

interface HeroProps {
  readonly copy: LandingCopy;
  readonly onOpenInstall: () => void;
}

export function Hero({ copy, onOpenInstall }: HeroProps) {
  const isZh = copy.hero.title.includes("多巴胺");

  return (
    <section className="border-b border-[#141413]/10 bg-[#F6F4EE]">
      <div className="mx-auto w-full max-w-[1160px] px-5 pb-20 pt-14 sm:px-8 sm:pb-28 sm:pt-20">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#141413]/10 pb-4 font-mono text-[11px] tracking-[0.14em] text-[#8A877F]">
          <span>01 / EXSCIND — 剔刃</span>
          <span>LOCAL-FIRST · DOCUMENT_START · 0MS</span>
        </div>

        <FadeUp className="mt-12 grid gap-10 sm:mt-16 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            {isZh ? (
              <h1 className="font-editorial hero-title text-[#141413]">
                把互联网从<span className="whitespace-nowrap">多巴胺老虎机</span>，
                <br className="hidden sm:inline" />
                还原成纯粹的
                <span className="italic underline decoration-[#141413]/25 decoration-[1px] underline-offset-[10px]">
                  检索工具
                </span>
                。
              </h1>
            ) : (
              <h1 className="font-editorial hero-title text-[#141413]">
                Turn the internet from a dopamine slot machine back into a{" "}
                <span className="italic underline decoration-[#141413]/25 decoration-[1px] underline-offset-[10px]">
                  retrieval tool
                </span>
                .
              </h1>
            )}
          </div>

          <div className="lg:col-span-4">
            <p className="text-[15px] leading-[1.8] text-[#5C5A54]">{copy.hero.subtitle}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <InstallAction
                label={copy.hero.install}
                onOpen={onOpenInstall}
                className="btn-tactile inline-flex h-11 items-center justify-center rounded-[6px] bg-[#141413] px-5 text-[13.5px] font-medium text-[#F6F4EE] hover:bg-[#2B2B29]"
              />
              <a
                href="#method"
                className="btn-tactile inline-flex h-11 items-center justify-center gap-1.5 rounded-[6px] border border-[#141413]/18 bg-transparent px-4 text-[13.5px] font-medium text-[#141413] hover:border-[#141413]/45 hover:bg-[#ECE9E0]/60"
              >
                <span>{copy.hero.focus}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </FadeUp>

        <div className="mb-4 mt-16 flex items-center justify-between font-mono text-[11px] tracking-[0.12em] text-[#8A877F] sm:mt-20">
          <span>PLATE 01 · BEFORE / AFTER</span>
          <span>DRAG BLADE OR TOGGLE</span>
        </div>

        <DenoiseSandbox copy={copy} />
      </div>
    </section>
  );
}
