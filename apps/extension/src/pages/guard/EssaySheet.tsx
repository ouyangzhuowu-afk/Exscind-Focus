import { useRef, useState } from "react";
import { copyFor, previewEssay } from "@aegis/core";
import type { CopyLocale, EssayTier } from "@aegis/core";
import { extensionCopyFor } from "../../shared/i18n";

interface EssaySheetProps {
  tier: EssayTier;
  locale?: CopyLocale;
  text: string;
  onText: (value: string) => void;
  onCooldown: () => void;
  onReturn: () => void;
}

export function EssaySheet({
  tier,
  locale = "zh-CN",
  text,
  onText,
  onCooldown,
  onReturn,
}: EssaySheetProps) {
  const core = copyFor(locale);
  const t = extensionCopyFor(locale).guard;
  const preview = previewEssay(text, tier);
  const showHint =
    !preview.accepted &&
    preview.effectiveCount >= preview.requiredCount &&
    (preview.message !== undefined || preview.repetitionRejected || preview.diversityRejected);
  const [toast, setToast] = useState(false);
  const timer = useRef(0);

  const progressPct = Math.min(100, (preview.effectiveCount / preview.requiredCount) * 100);

  function block(event: { preventDefault: () => void }) {
    event.preventDefault();
    setToast(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(false), 2000);
  }

  return (
    <div>
      <div className="paper">
        <div className="paper-progress" aria-hidden="true">
          <div className="paper-progress-bar" style={{ width: `${progressPct}%` }} />
        </div>
        <textarea
          aria-label={t.essayAria}
          value={text}
          onChange={(event) => onText(event.target.value)}
          onPaste={block}
          onDrop={block}
          onDragOver={(event) => event.preventDefault()}
          onContextMenu={block}
          onKeyDown={(event) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "v") block(event);
          }}
        />
        <div className="paper-foot">
          <span className="paper-hints">
            {toast ? <span>{core.unlock.pasteBlocked}</span> : null}
            {showHint ? <span className="ochre">{core.unlock.duplicateHint}</span> : null}
          </span>
          <span className={preview.effectiveCount >= preview.requiredCount ? "mono sage paper-count" : "mono paper-count"}>
            {core.unlock.wordCount(preview.effectiveCount, preview.requiredCount)}
          </span>
        </div>
      </div>
      <div className="actions">
        <button type="button" className="btn-primary" onClick={onReturn}>
          {core.unlock.backToFocus}
        </button>
        <button type="button" className="btn-line" disabled={!preview.accepted} onClick={onCooldown}>
          {core.unlock.enterCooldown}
        </button>
      </div>
    </div>
  );
}
