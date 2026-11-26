import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import type { LandingCopy } from "../copy/landing";
import { DenoiseSandbox } from "./DenoiseSandbox";
import { InstallAction } from "./InstallDrawer";
import { CrosshairCorners } from "./MotionPrimitives";

interface HeroProps {
  readonly copy: LandingCopy;
  readonly onOpenInstall: () => void;
}

export function Hero({ copy, onOpenInstall }: HeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-white/[0.08] bg-black">
      <div className="arch-grid arch-top-light pointer-events-none absolute inset-0" />
      <div className="relative mx-auto w-full max-w-[1120px] border-x border-white/[0.08] px-5 pb-20 pt-14 sm:px-8 sm:pt-20">
        <CrosshairCorners />

        <div className="mx-auto max-w-[760px] text-center">
          <span className="inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-white/10 bg-[#0A0A0B] px-3.5 py-1 font-mono text-[11px] font-medium text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-white" aria-hidden="true" />
            <span>EXSCIND 剔刃</span>
            <span className="hidden sm:inline text-zinc-600">/</span>
            <span className="hidden sm:inline">LOCAL-FIRST ATTENTION ENGINE</span>
            <span className="text-zinc-600">/</span>
            <span className="text-zinc-200">0MS</span>
          </span>

          <h1 className="hero-title mt-6 text-white">{copy.hero.title}</h1>

          <p className="mx-auto mt-5 max-w-[600px] text-[15.5px] leading-[1.75] text-zinc-400 sm:text-[17px]">
            {copy.hero.subtitle}
          </p>

          <div id="install" className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <InstallAction
              label={copy.hero.install}
              onOpen={onOpenInstall}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-white px-5 text-[14px] font-semibold text-black transition-colors hover:bg-zinc-200 active:scale-[0.985]"
            />
            <a
              href="#method"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-white/15 bg-[#09090B] px-5 text-[14px] font-medium text-zinc-200 transition-colors hover:border-white/25 hover:bg-white/[0.04] hover:text-white"
            >
              <span>{copy.hero.focus}</span>
              <ArrowRight className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Hairline 3-column Proof Strip */}
        <div className="mx-auto mt-10 grid max-w-[720px] grid-cols-1 gap-px overflow-hidden rounded-lg border border-white/[0.08] bg-white/[0.08] sm:grid-cols-3">
          <div className="bg-[#09090B] px-4 py-3 text-center">
            <p className="font-mono text-[12px] font-medium text-white">0ms 首帧静默</p>
            <p className="mt-0.5 text-[11.5px] text-zinc-500">document_start 零闪烁</p>
          </div>
          <div className="bg-[#09090B] px-4 py-3 text-center">
            <p className="font-mono text-[12px] font-medium text-white">5 平台 × 5 场景</p>
            <p className="mt-0.5 text-[11.5px] text-zinc-500">首页 / 专题 / 侧栏 / 搜索 / 导航</p>
          </div>
          <div className="bg-[#09090B] px-4 py-3 text-center">
            <p className="font-mono text-[12px] font-medium text-white">0 字节上传</p>
            <p className="mt-0.5 text-[11.5px] text-zinc-500">100% 本地优先与开源审计</p>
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
