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
      className="stage-window overflow-hidden rounded-[18px]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-[#F6F8FA] px-5 py-3">
        <div className="flex items-center gap-2.5">
          <span
            className={cx("h-2 w-2 rounded-full", denoised ? "bg-teal-500" : "bg-amber-500")}
            aria-hidden="true"
          />
          <span className="font-mono text-[12px] text-slate-600">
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
          className="inline-flex items-center gap-2.5 rounded-full border border-slate-200 bg-white py-1 pl-3 pr-1.5 text-[12.5px] font-medium text-[#111318] shadow-xs transition-colors hover:border-slate-300"
        >
          <span>{isEn ? "Exscind Focus Cleanup" : "Exscind Focus 净化"}</span>
          <span
            className={cx(
              "inline-flex h-5 w-9 items-center rounded-full border p-0.5 transition-colors",
              denoised ? "border-teal-600 bg-teal-600" : "border-slate-300 bg-slate-200",
            )}
          >
            <span
              className={cx(
                "block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform",
                denoised ? "translate-x-4" : "translate-x-0",
              )}
            />
          </span>
        </button>
      </div>

      <div className="grid divide-y divide-slate-200/80 bg-white md:grid-cols-2 md:divide-x md:divide-y-0">
        <div className="p-5 sm:p-6">
          <div className="flex items-center gap-2 font-mono text-[12px] font-medium text-amber-700">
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
                  "rounded-xl border px-3.5 py-2.5 text-[13.5px] leading-relaxed transition-opacity",
                  denoised
                    ? "border-slate-200/80 bg-slate-50 text-slate-400 line-through opacity-80"
                    : "border-amber-200 bg-amber-50/70 text-amber-950",
                )}
              >
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-[#FAFDFC] p-5 sm:p-6">
          <div className="flex items-center gap-2 font-mono text-[12px] font-medium text-teal-700">
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isEn ? "Kept intact & interactive" : "完整保留可正常操作"}</span>
          </div>
          <ul className="mt-4 space-y-2.5">
            {keptItems.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 rounded-xl border border-teal-200/80 bg-white px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[#111318] shadow-xs"
              >
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
