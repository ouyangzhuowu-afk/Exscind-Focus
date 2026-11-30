import { useState } from "react";
import { Check, EyeOff, Search } from "lucide-react";
import type { PlatformSeoPageCopy } from "../copy/enSeoPages";
import { cx } from "../lib/cx";

interface PlatformSplitPreviewProps {
  readonly page: PlatformSeoPageCopy;
}

export function PlatformSplitPreview({ page }: PlatformSplitPreviewProps) {
  const [denoised, setDenoised] = useState(true);
  const isEn = page.locale === "en-US";
  const hiddenItems = page.previewBeforeItems ?? page.surfaces.map((s) => s.disappears);
  const keptItems = page.previewAfterItems ?? page.surfaces.map((s) => s.stays);

  return (
    <section
      aria-label={isEn ? `${page.platform} clean preview` : `${page.platform} 净化效果对照`}
      data-testid="platform-split-preview"
      data-site={page.platform}
      data-denoised={denoised ? "true" : "false"}
      className="geist-surface overflow-hidden rounded-[14px] border border-white/[0.08] bg-[#08080A]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0A0A0C] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span
            className={cx("h-2 w-2 rounded-full", denoised ? "bg-emerald-400" : "bg-amber-400")}
            aria-hidden="true"
          />
          <span className="font-mono text-[12px] text-zinc-300">
            {denoised
              ? isEn
                ? "document_start active · 0ms flash"
                : "首帧 0ms 已启用 · 无推荐闪烁"
              : isEn
                ? "Default algorithmic feed exposed"
                : "默认推荐流暴露中"}
          </span>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={denoised}
          onClick={() => setDenoised((prev) => !prev)}
          className="inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-[#050506] py-1 pl-3 pr-1.5 text-[12.5px] font-medium text-zinc-100 transition-colors hover:border-white/25"
        >
          <span>{isEn ? "Exscind Focus Cleanup" : "Exscind Focus 净化"}</span>
          <span
            className={cx(
              "inline-flex h-5 w-9 items-center rounded-full border p-0.5 transition-colors",
              denoised ? "border-emerald-400 bg-emerald-400" : "border-white/20 bg-zinc-800",
            )}
          >
            <span
              className={cx(
                "block h-3.5 w-3.5 rounded-full transition-transform",
                denoised ? "translate-x-4 bg-[#050506]" : "translate-x-0 bg-white",
              )}
            />
          </span>
        </button>
      </div>

      <div className="grid gap-px bg-white/[0.08] md:grid-cols-2">
        <div className="bg-[#070709] p-5 sm:p-6">
          <div className="flex items-center gap-2 font-mono text-[12px] text-amber-300">
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {denoised
                ? isEn
                  ? "Hidden before first paint"
                  : "首帧渲染前已隐藏"
                : isEn
                  ? "Distraction surfaces active"
                  : "当前可见的干扰入口"}
            </span>
          </div>
          <ul className="mt-4 space-y-2.5">
            {hiddenItems.map((item) => (
              <li
                key={item}
                className={cx(
                  "rounded-lg border px-3.5 py-2.5 text-[13.5px] leading-relaxed transition-opacity",
                  denoised
                    ? "border-white/[0.06] bg-white/[0.02] text-zinc-500 line-through opacity-75"
                    : "border-amber-400/25 bg-amber-400/[0.06] text-amber-100",
                )}
              >
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-[#09090B] p-5 sm:p-6">
          <div className="flex items-center gap-2 font-mono text-[12px] text-emerald-300">
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isEn ? "Kept intact & interactive" : "完整保留可正常操作"}</span>
          </div>
          <ul className="mt-4 space-y-2.5">
            {keptItems.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.05] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-zinc-100"
              >
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
