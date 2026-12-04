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
  const progressRatio = Math.min(1, validation.effectiveCount / TIER);

  const blockPaste = () => {
    setPasteNotice(true);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPasteNotice(false), 2000);
  };

  return (
    <div className="ink-well p-6 sm:p-8">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-lg font-bold text-ink">{copy.focus.sheetTitle}</h3>
        <p
          data-testid="word-count"
          className={
            validation.accepted
              ? "ink-tag ink-tag--in font-mono tabular-nums"
              : "font-mono text-sm text-muted tabular-nums"
          }
        >
          {countLabel}
        </p>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-ink-2">{copy.focus.dayEssay(TIER)}</p>

      <div className="relative mt-4 overflow-hidden rounded-control border border-rule bg-paper">
        <div
          aria-hidden="true"
          className="h-0.5 origin-left bg-accent transition-transform"
          style={{ transform: `scaleX(${progressRatio})` }}
        />
        <textarea
          value={text}
          aria-label={copy.focus.sheetTitle}
          placeholder={copy.focus.sheetNote}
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
          className="aegis-essay min-h-[128px] w-full resize-y bg-transparent p-4 text-base text-ink outline-none placeholder:text-muted"
        />
        {pasteNotice ? (
          <p className="px-4 pb-3 text-sm font-semibold text-danger">{copy.focus.pasteBlocked}</p>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p
          className={
            showHint
              ? "min-h-6 flex-1 text-sm font-semibold text-danger"
              : "min-h-6 flex-1 text-sm text-muted"
          }
          data-testid={showHint ? "friction-hint" : undefined}
        >
          {showHint ? copy.focus.duplicateHint : copy.focus.emergencyPass(2)}
        </p>
        <button
          type="button"
          disabled={!validation.accepted}
          onClick={() => setCooldownSignal((n) => n + 1)}
          className="ink-btn ink-btn--primary ink-btn--sm shrink-0"
        >
          {copy.focus.enterCooldown}
        </button>
      </div>
      <FocusRing copy={copy} externalStartSignal={cooldownSignal} />
    </div>
  );
}
