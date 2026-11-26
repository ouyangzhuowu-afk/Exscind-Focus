import { useEffect, useRef, useState } from "react";
import {
  copyFor,
  previewEssay,
  tokenizeEssay,
  validateEssay,
  type CopyLocale,
} from "@aegis/core";
import type { LandingCopy } from "../copy/landing";
import { FocusRing } from "./FocusRing";

const TIER = 50;

interface FrictionCardProps {
  readonly copy: LandingCopy;
  readonly locale: CopyLocale;
}

export function FrictionCard({ copy, locale }: FrictionCardProps) {
  const core = copyFor(locale);
  const [text, setText] = useState("");
  const [pasteNotice, setPasteNotice] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  const validation = validateEssay(text, TIER);
  const preview = previewEssay(text, TIER);
  const rawCount = tokenizeEssay(text).length;
  const collapsed = rawCount > validation.effectiveCount;
  const showHint =
    preview.repetitionRejected ||
    collapsed ||
    (validation.effectiveCount >= TIER && preview.diversityRejected);
  const countLabel = core.unlock.wordCount(validation.effectiveCount, TIER);

  const blockPaste = () => {
    setPasteNotice(true);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPasteNotice(false), 2000);
  };

  return (
    <div className="rounded-[10px] border border-white/10 bg-[#1A1A18] p-6 sm:p-8">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[15px] font-medium text-[#ECE9E1]">{copy.focus.sheetTitle}</h3>
        <p
          data-testid="word-count"
          className={
            validation.accepted
              ? "font-mono text-[12px] text-sage tabular-nums"
              : "font-mono text-[12px] text-[#8E8A80] tabular-nums"
          }
        >
          {countLabel}
        </p>
      </div>
      <p className="mt-2 text-[14px] leading-[1.65] text-[#A39F95]">{core.unlock.dayEssay(TIER)}</p>
      <p className="mt-1 text-[13px] leading-6 text-[#8E8A80]">{copy.focus.sheetNote}</p>
      <div className="relative mt-4">
        <textarea
          value={text}
          aria-label={copy.focus.sheetTitle}
          spellCheck={false}
          autoComplete="off"
          onChange={(event) => setText(event.target.value)}
          onPaste={(event) => {
            event.preventDefault();
            blockPaste();
          }}
          onDrop={(event) => {
            event.preventDefault();
            blockPaste();
          }}
          className="aegis-essay min-h-[168px] w-full resize-y rounded-[6px] border border-white/10 bg-[#131312] p-4 text-[#ECE9E1] outline-none transition-colors focus:border-white/30"
        />
        {pasteNotice ? (
          <p className="mt-2 text-[12px] text-[#A39F95]">{core.unlock.pasteBlocked}</p>
        ) : null}
      </div>
      <div className="mt-4 border-t border-white/10 pt-3.5">
        <p
          className={
            showHint
              ? "min-h-6 text-[13px] leading-6 text-ochre"
              : "min-h-6 text-[13px] leading-6 text-[#8E8A80]"
          }
          data-testid={showHint ? "friction-hint" : undefined}
        >
          {showHint ? core.unlock.duplicateHint : null}
        </p>
        <button
          type="button"
          disabled={!validation.accepted}
          className="btn-tactile mt-3 h-9 rounded-[6px] bg-[#ECE9E1] px-4 text-[13px] font-medium text-[#131312] hover:bg-white disabled:border disabled:border-white/10 disabled:bg-white/[0.04] disabled:text-[#8E8A80]"
        >
          {core.unlock.enterCooldown}
        </button>
      </div>
      <p className="mt-4 text-center text-[13px] text-[#8E8A80]">{core.unlock.emergencyPass(2)}</p>
      <FocusRing copy={copy} locale={locale} />
    </div>
  );
}
