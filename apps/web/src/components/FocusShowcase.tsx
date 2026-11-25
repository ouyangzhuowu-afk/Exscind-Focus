import type { CopyLocale } from "@aegis/core";
import { Lock } from "lucide-react";
import type { LandingCopy } from "../copy/landing";
import { FrictionCard } from "./FrictionCard";
import { FadeUp } from "./MotionPrimitives";

interface FocusShowcaseProps {
  readonly copy: LandingCopy;
  readonly locale: CopyLocale;
}

export function FocusShowcase({ copy, locale }: FocusShowcaseProps) {
  return (
    <section
      id="method"
      data-theme="dark"
      className="relative overflow-hidden border-t border-white/[0.06] bg-[#07080A] text-ink"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(50% 45% at 80% 20%, rgba(52, 211, 153, 0.12), transparent 70%)",
        }}
      />
      <div className="relative mx-auto grid w-full max-w-[1140px] gap-10 px-5 py-24 lg:grid-cols-12">
        <FadeUp className="lg:col-span-5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 font-mono text-[11.5px] text-emerald-300">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.focus.eyebrow}</span>
          </span>
          <h2
            className="mt-4 text-[28px] text-white sm:text-[34px]"
            style={{ letterSpacing: "-0.03em", lineHeight: 1.2, fontWeight: 600 }}
          >
            {copy.focus.title}
          </h2>
          <p className="mt-4 text-[15px] leading-[1.7] text-zinc-400">{copy.focus.body}</p>
          <ol className="mt-7 space-y-3">
            {copy.focus.points.map((point, index) => (
              <li
                key={point}
                className="obsidian-card flex items-start gap-3.5 rounded-xl p-4"
              >
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-500/15 font-mono text-[11.5px] font-semibold text-emerald-300 tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="text-[13.5px] leading-[1.6] text-zinc-200">{point}</p>
              </li>
            ))}
          </ol>
        </FadeUp>
        <div className="lg:col-span-7">
          <FrictionCard copy={copy} locale={locale} />
        </div>
      </div>
    </section>
  );
}
