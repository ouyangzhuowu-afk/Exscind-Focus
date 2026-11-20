import { useRef, useState } from "react";
import { previewEssay, zhCN } from "@aegis/core";
import type { EssayTier } from "@aegis/core";

interface EssaySheetProps {
  tier: EssayTier;
  text: string;
  onText: (value: string) => void;
  onCooldown: () => void;
  onReturn: () => void;
}

export function EssaySheet({ tier, text, onText, onCooldown, onReturn }: EssaySheetProps) {
  const preview = previewEssay(text, tier);
  const showHint =
    preview.message !== undefined &&
    preview.effectiveCount >= preview.requiredCount &&
    !preview.accepted;
  const [toast, setToast] = useState(false);
  const timer = useRef(0);

  function block(event: { preventDefault: () => void }) {
    event.preventDefault();
    setToast(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(false), 2000);
  }

  return (
    <div>
      <div className="paper">
        <textarea
          aria-label="解锁原因"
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
            {toast ? <span>{zhCN.unlock.pasteBlocked}</span> : null}
            {showHint ? <span className="ochre">{preview.message}</span> : null}
          </span>
          <span className={preview.effectiveCount >= preview.requiredCount ? "mono sage paper-count" : "mono paper-count"}>
            {zhCN.unlock.wordCount(preview.effectiveCount, preview.requiredCount)}
          </span>
        </div>
      </div>
      <div className="actions">
        <button type="button" className="btn-primary" onClick={onReturn}>
          {zhCN.unlock.backToFocus}
        </button>
        <button type="button" className="btn-line" disabled={!preview.accepted} onClick={onCooldown}>
          {zhCN.unlock.enterCooldown}
        </button>
      </div>
    </div>
  );
}
