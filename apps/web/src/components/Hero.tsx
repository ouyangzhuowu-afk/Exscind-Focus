import { ArrowRight, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import type { LandingCopy } from "../copy/landing";
import { DenoiseSandbox } from "./DenoiseSandbox";
import { InstallAction } from "./InstallDrawer";

interface HeroProps {
  readonly copy: LandingCopy;
  readonly onOpenInstall: () => void;
}

export function Hero({ copy, onOpenInstall }: HeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-white/[0.06] bg-[#07080A]">
      <div className="obsidian-grid obsidian-aurora pointer-events-none absolute inset-0 opacity-85" />
      <div className="relative mx-auto w-full max-w-[1140px] px-5 pb-24 pt-14 sm:pt-20">
        <div className="mx-auto max-w-[820px] text-center">
          <span className="inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] font-medium text-emerald-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:px-3.5 sm:py-1.5 sm:text-[11.5px]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>EXSCIND 剔刃</span>
            <span className="hidden sm:inline">· LOCAL-FIRST ATTENTION DEFENSE</span>
            <span>· 0MS FIRST PAINT</span>
          </span>

          <h1 className="hero-title mt-6 text-white">
            {copy.hero.title}
          </h1>

          <p className="mx-auto mt-5 max-w-[660px] text-[15.5px] leading-[1.75] text-zinc-300 sm:text-[17.5px]">
            {copy.hero.subtitle}
          </p>

          <div id="install" className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <InstallAction
              label={copy.hero.install}
              onOpen={onOpenInstall}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-emerald-300/40 bg-emerald-400 px-6 text-[14.5px] font-semibold text-zinc-950 shadow-[0_0_32px_-6px_rgba(52,211,153,0.65)] transition-all hover:bg-emerald-300 active:scale-[0.985]"
            />
            <a
              href="#method"
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-5 text-[14.5px] font-medium text-zinc-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              <span>{copy.hero.focus}</span>
              <ArrowRight className="h-4 w-4 text-zinc-400" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-mono text-[11.5px] text-zinc-400">
            <span>5 大主流平台全场景</span>
            <span aria-hidden="true">·</span>
            <span>document_start 0ms 零闪烁</span>
            <span aria-hidden="true">·</span>
            <span>0 字节行为数据上传</span>
          </div>
        </div>

        <motion.div
          initial={{ y: 8 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="mt-12 w-full min-w-0"
        >
          <DenoiseSandbox copy={copy} />
        </motion.div>
      </div>
    </section>
  );
}
