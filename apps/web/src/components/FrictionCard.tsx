import { useEffect, useRef, useState } from "react";
import type { LandingCopy } from "../copy/landing";
import { FocusRing } from "./FocusRing";

const TIER = 50;

type ValidatorModule = typeof import("@aegis/core/validator");

let validatorPromise: Promise<ValidatorModule> | null = null;
function loadValidator(): Promise<ValidatorModule> {
  validatorPromise ??= import("@aegis/core/validator");
  return validatorPromise;
}

interface FrictionCardProps {
  readonly copy: LandingCopy;
}

export function FrictionCard({ copy }: FrictionCardProps) {
  const [text, setText] = useState("");
  const [pasteNotice, setPasteNotice] = useState(false);
  const [cooldownSignal, setCooldownSignal] = useState(0);
  const [validator, setValidator] = useState<ValidatorModule | null>(null);
  const timer = useRef<number | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  const ensureValidator = () => {
    if (validator !== null) return;
    void loadValidator().then((mod) => {
      if (mountedRef.current) setValidator(mod);
    });
  };

  const validation =
    text.length > 0 && validator !== null
      ? validator.validateEssay(text, TIER)
      : { effectiveCount: 0, accepted: false };
  const preview =
    text.length > 0 && validator !== null ? validator.previewEssay(text, TIER) : null;
  const rawCount =
    text.length > 0 && validator !== null ? validator.tokenizeEssay(text).length : 0;
  const collapsed = rawCount > validation.effectiveCount;
  const showHint =
    preview !== null &&
    (preview.repetitionRejected ||
      collapsed ||
      (validation.effectiveCount >= TIER && preview.diversityRejected));
  const countLabel = copy.focus.wordCount(validation.effectiveCount, TIER);
  const progressPct = Math.min(100, (validation.effectiveCount / TIER) * 100);

  const blockPaste = () => {
    setPasteNotice(true);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPasteNotice(false), 2000);
  };

  return (
    <div className="geist-surface rounded-[12px] p-6 sm:p-8">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[16px] font-medium text-white">{copy.focus.sheetTitle}</h3>
        <p
          data-testid="word-count"
          className={
            validation.accepted
              ? "font-mono text-[12px] text-emerald-400 tabular-nums"
              : "font-mono text-[12px] text-zinc-400 tabular-nums"
          }
        >
          {countLabel}
        </p>
      </div>
      <p className="mt-2 text-[14px] leading-[1.65] text-zinc-400">{copy.focus.dayEssay(TIER)}</p>
      <p className="mt-1 text-[13px] leading-6 text-zinc-400">{copy.focus.sheetNote}</p>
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
          onFocus={ensureValidator}
          onChange={(event) => {
            const next = event.target.value;
            if (next.length > 0) ensureValidator();
            setText(next);
          }}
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
          <p className="px-4 pb-3 text-[12px] text-zinc-400">{copy.focus.pasteBlocked}</p>
        ) : null}
      </div>
      <div className="mt-4 border-t border-white/[0.08] pt-3.5">
        <p
          className={showHint ? "min-h-6 text-[13px] leading-6 text-ochre" : "min-h-6 text-[13px] leading-6 text-zinc-400"}
          data-testid={showHint ? "friction-hint" : undefined}
        >
          {showHint ? copy.focus.duplicateHint : null}
        </p>
        <button
          type="button"
          disabled={!validation.accepted}
          onClick={() => setCooldownSignal((n) => n + 1)}
          className="btn-tactile mt-3 h-9 rounded-full bg-white px-5 text-[13px] font-medium text-black hover:bg-zinc-200 disabled:border disabled:border-white/10 disabled:bg-white/[0.04] disabled:text-zinc-500"
        >
          {copy.focus.enterCooldown}
        </button>
      </div>
      <p className="mt-4 text-center text-[13px] text-zinc-400">{copy.focus.emergencyPass(2)}</p>
      <FocusRing copy={copy} externalStartSignal={cooldownSignal} />
    </div>
  );
}
