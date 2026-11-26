import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import type { LandingCopy } from "../copy/landing";
import { DenoiseSandbox } from "./DenoiseSandbox";
import { InstallAction } from "./InstallDrawer";
import { CrosshairCorners, InteractiveHeroCanvas, MagneticWrap } from "./MotionPrimitives";

interface HeroProps {
  readonly copy: LandingCopy;
  readonly onOpenInstall: () => void;
}

export function Hero({ copy, onOpenInstall }: HeroProps) {
  const isZh = copy.hero.title.includes("多巴胺");

  return (
    <InteractiveHeroCanvas>
      <div className="relative mx-auto w-full max-w-[1120px] border-x border-white/[0.08] px-5 pb-20 pt-14 sm:px-8 sm:pt-20">
        <CrosshairCorners />

        <div className="mx-auto max-w-[820px] text-center">
          <span className="inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-white/10 bg-[#0B0C10]/90 px-3.5 py-1 font-mono text-[11px] font-medium text-zinc-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" aria-hidden="true" />
            <span>EXSCIND</span>
            <span className="font-art italic text-zinc-400">剔刃</span>
            <span className="hidden sm:inline text-zinc-600">·</span>
            <span className="hidden sm:inline text-zinc-400">LOCAL-FIRST ATTENTION ENGINE</span>
            <span className="text-zinc-600">·</span>
            <span className="text-cyan-300">0MS</span>
          </span>

          {isZh ? (
            <h1 className="hero-title mt-6 text-white">
              把互联网从<span className="font-art art-gradient font-bold">多巴胺老虎机</span>，
              <br className="hidden sm:inline" />
              还原成纯粹的<span className="font-art italic text-zinc-200">检索工具</span>。
            </h1>
          ) : (
            <h1 className="hero-title mt-6 text-white">
              Turn <span className="font-art art-gradient italic font-normal">dopamine feeds</span>{" "}
              back into a <span className="font-art italic text-zinc-200">retrieval tool</span>.
            </h1>
          )}

          <p className="mx-auto mt-5 max-w-[620px] text-[15.5px] leading-[1.75] text-zinc-400 sm:text-[17px]">
            {copy.hero.subtitle}
          </p>

          <div id="install" className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <MagneticWrap>
              <InstallAction
                label={copy.hero.install}
                onOpen={onOpenInstall}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-6 text-[14px] font-semibold text-black shadow-[0_0_36px_-8px_rgba(165,243,252,0.55)] transition-all hover:bg-cyan-50 active:scale-[0.985]"
              />
            </MagneticWrap>
            <a
              href="#method"
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#0A0B0F] px-5 text-[14px] font-medium text-zinc-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-colors hover:border-cyan-400/40 hover:bg-white/[0.04] hover:text-white"
            >
              <span>{copy.hero.focus}</span>
              <ArrowRight className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Hairline 3-column Proof Strip with Color Anchors */}
        <div className="mx-auto mt-10 grid max-w-[760px] grid-cols-1 gap-px overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-3">
          <div className="bg-[#08090D] px-4 py-3 text-center">
            <p className="font-mono text-[12px] font-semibold text-cyan-300">0ms 首帧静默</p>
            <p className="mt-0.5 text-[11.5px] text-zinc-500">document_start 零闪烁</p>
          </div>
          <div className="bg-[#08090D] px-4 py-3 text-center">
            <p className="font-mono text-[12px] font-semibold text-indigo-300">5 平台 × 5 场景</p>
            <p className="mt-0.5 text-[11.5px] text-zinc-500">首页 / 专题 / 侧栏 / 搜索 / 导航</p>
          </div>
          <div className="bg-[#08090D] px-4 py-3 text-center">
            <p className="font-mono text-[12px] font-semibold text-amber-300">0 字节上传</p>
            <p className="mt-0.5 text-[11.5px] text-zinc-500">100% 本地优先与开源审计</p>
          </div>
        </div>

        <motion.div
          initial={{ y: 10 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mt-12 w-full min-w-0"
        >
          <DenoiseSandbox copy={copy} />
        </motion.div>
      </div>
    </InteractiveHeroCanvas>
  );
}
