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
  const [cooldownSignal, setCooldownSignal] = useState(0);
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
  const progressPct = Math.min(100, (validation.effectiveCount / TIER) * 100);

  const blockPaste = () => {
    setPasteNotice(true);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPasteNotice(false), 2000);
  };

  return (
    <div className="geist-surface rounded-[12px] p-6 sm:p-8">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[15px] font-medium text-white">{copy.focus.sheetTitle}</h3>
        <p
          data-testid="word-count"
          className={
            validation.accepted
              ? "font-mono text-[12px] text-sage tabular-nums"
              : "font-mono text-[12px] text-muted tabular-nums"
          }
        >
          {countLabel}
        </p>
      </div>
      <p className="mt-2 text-[14px] leading-[1.65] text-muted">{core.unlock.dayEssay(TIER)}</p>
      <p className="mt-1 text-[13px] leading-6 text-muted">{copy.focus.sheetNote}</p>
      <div className="relative mt-4 overflow-hidden rounded-lg border border-white/10 bg-[#050506]">
        <div
          aria-hidden="true"
          className="h-[1.5px] bg-white transition-[width] duration-200"
          style={{ width: `${progressPct}%` }}
        />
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
          className="aegis-essay min-h-[168px] w-full resize-y bg-transparent p-4 text-ink outline-none"
        />
        {pasteNotice ? (
          <p className="px-4 pb-3 text-[12px] text-muted">{core.unlock.pasteBlocked}</p>
        ) : null}
      </div>
      <div className="mt-4 border-t border-white/[0.08] pt-3.5">
        <p
          className={showHint ? "min-h-6 text-[13px] leading-6 text-ochre" : "min-h-6 text-[13px] leading-6 text-muted"}
          data-testid={showHint ? "friction-hint" : undefined}
        >
          {showHint ? core.unlock.duplicateHint : null}
        </p>
        <button
          type="button"
          disabled={!validation.accepted}
          onClick={() => setCooldownSignal((n) => n + 1)}
          className="btn-tactile mt-3 h-9 rounded-full bg-white px-5 text-[13px] font-medium text-black hover:bg-zinc-200 disabled:border disabled:border-white/10 disabled:bg-white/[0.04] disabled:text-zinc-500"
        >
          {core.unlock.enterCooldown}
        </button>
      </div>
      <p className="mt-4 text-center text-[13px] text-muted">{core.unlock.emergencyPass(2)}</p>
      <FocusRing copy={copy} locale={locale} externalStartSignal={cooldownSignal} />
    </div>
  );
}
