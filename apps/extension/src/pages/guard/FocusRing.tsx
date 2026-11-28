import { copyFor, type CopyLocale } from "@aegis/core";
import { formatClock } from "../../shared/format";

interface FocusRingProps {
  remainingMs: number;
  totalMs: number;
  paused: boolean;
  locale?: CopyLocale;
}

export function FocusRing({ remainingMs, totalMs, paused, locale = "zh-CN" }: FocusRingProps) {
  const core = copyFor(locale);
  const size = 136;
  const stroke = 1.5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = totalMs <= 0 ? 0 : 1 - remainingMs / totalMs;
  const offset = circumference * (1 - Math.min(1, Math.max(0, progress)));
  return (
    <div className="ring-wrap">
      <div className="ring">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
          <circle cx="68" cy="68" r={radius} fill="none" stroke="var(--aegis-border)" strokeWidth={stroke} />
          <circle
            cx="68"
            cy="68"
            r={radius}
            fill="none"
            stroke={paused ? "var(--aegis-text-secondary)" : "var(--aegis-sage)"}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform="rotate(-90 68 68)"
          />
        </svg>
        <div className="ring-time mono">{formatClock(remainingMs)}</div>
      </div>
      {paused ? <p className="ochre">{core.unlock.focusPaused}</p> : null}
    </div>
  );
}
