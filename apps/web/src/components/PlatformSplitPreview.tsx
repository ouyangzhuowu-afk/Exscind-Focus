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
      className="ink-frame overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule bg-paper-2 px-5 py-3">
        <div className="flex items-center gap-2.5">
          <span
            className={cx("h-2 w-2 rounded-full", denoised ? "bg-accent" : "bg-danger")}
            aria-hidden="true"
          />
          <span className="font-mono text-xs text-muted">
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
          className="inline-flex items-center gap-2.5 rounded-control border border-rule bg-paper py-1 pl-3 pr-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink active:translate-y-px"
        >
          <span>{isEn ? "Exscind Focus Cleanup" : "Exscind Focus 净化"}</span>
          <span
            className={cx(
              "inline-flex h-5 w-9 items-center rounded-full border p-0.5 transition-colors",
              denoised ? "border-ink bg-ink" : "border-rule-2 bg-paper-3",
            )}
          >
            <span
              className={cx(
                "block h-3.5 w-3.5 rounded-full bg-paper transition-transform",
                denoised ? "translate-x-4" : "translate-x-0",
              )}
            />
          </span>
        </button>
      </div>

      <div className="grid divide-y divide-rule bg-paper md:grid-cols-2 md:divide-x md:divide-y-0">
        <div className="p-5 sm:p-6">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold text-danger">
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
          <ul className="mt-4 divide-y divide-rule border-t border-rule">
            {hiddenItems.map((item) => (
              <li
                key={item}
                className={cx(
                  "py-3 text-sm leading-relaxed transition-opacity",
                  denoised ? "text-muted line-through opacity-75" : "text-ink",
                )}
              >
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-paper-2 p-5 sm:p-6">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold text-accent">
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isEn ? "Kept intact & interactive" : "完整保留可正常操作"}</span>
          </div>
          <ul className="mt-4 divide-y divide-rule border-t border-rule">
            {keptItems.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 py-3 text-sm leading-relaxed text-ink"
              >
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
