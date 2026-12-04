import { useEffect, useRef, useState } from "react";
import type { LandingCopy } from "../copy/landing";

const DURATION_MS = 60_000;
const SIZE = 88;
const STROKE = 2;
const RADIUS = (SIZE - STROKE) / 2 - 5;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface FocusRingProps {
  readonly copy: LandingCopy;
  readonly externalStartSignal?: number;
}

export function formatFocusClock(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function FocusRing({ copy, externalStartSignal = 0 }: FocusRingProps) {
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [remaining, setRemaining] = useState(DURATION_MS);
  const [finished, setFinished] = useState(false);
  const pausedRef = useRef(false);
  const remainingRef = useRef(DURATION_MS);
  const lastRef = useRef<number | null>(null);

  useEffect(() => {
    const pause = () => {
      pausedRef.current = true;
      setPaused(true);
      lastRef.current = null;
    };
    const resume = () => {
      if (document.hidden) return;
      pausedRef.current = false;
      setPaused(false);
      lastRef.current = null;
    };
    const onVisibility = () => {
      if (document.hidden) pause();
      else resume();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", pause);
    window.addEventListener("focus", resume);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", pause);
      window.removeEventListener("focus", resume);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    const tick = (now: number) => {
      if (!pausedRef.current) {
        if (lastRef.current !== null) {
          remainingRef.current = Math.max(0, remainingRef.current - (now - lastRef.current));
          setRemaining(remainingRef.current);
          if (remainingRef.current <= 0) {
            setRunning(false);
            setFinished(true);
            return;
          }
        }
        lastRef.current = now;
      }
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [running]);

  const progress = 1 - remaining / DURATION_MS;
  const dashOffset = CIRCUMFERENCE * (1 - progress);
  const arc = paused ? "#9CA3AF" : "#111111";

  const start = () => {
    remainingRef.current = DURATION_MS;
    lastRef.current = null;
    setRemaining(DURATION_MS);
    setFinished(false);
    setRunning(true);
  };

  useEffect(() => {
    if (externalStartSignal <= 0) return;
    remainingRef.current = DURATION_MS;
    lastRef.current = null;
    setRemaining(DURATION_MS);
    setFinished(false);
    setRunning(true);
  }, [externalStartSignal]);

  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.06] pt-4">
      <div className="flex items-center gap-4">
        <div className="relative shrink-0 rounded-full bg-white shadow-[0_8px_20px_-10px_rgba(15,23,42,0.16),0_0_0_1px_rgba(15,23,42,0.05)]" style={{ width: SIZE, height: SIZE }}>
          <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke="#EAECEF"
              strokeWidth={STROKE + 0.5}
            />
            <circle
              className="focus-arc"
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke={arc}
              strokeWidth={STROKE + 0.5}
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
            />
          </svg>
          <p className="absolute inset-0 flex items-center justify-center font-mono text-[16px] font-medium text-[#0F1115] tabular-nums">
            {formatFocusClock(remaining)}
          </p>
        </div>
        {running && paused ? (
          <p className="text-[13px] leading-6 text-amber-700">{copy.focus.focusPaused}</p>
        ) : null}
      </div>

      {finished ? (
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-[12.5px] text-neutral-500">{copy.focus.previewDone}</p>
          <button
            type="button"
            onClick={() => {
              setFinished(false);
              remainingRef.current = DURATION_MS;
              setRemaining(DURATION_MS);
            }}
            className="btn-tactile h-9 rounded-full bg-[#111111] px-4 text-[13px] font-medium text-white hover:bg-[#2a2a2e]"
          >
            {copy.focus.backToFocus}
          </button>
          <button
            type="button"
            onClick={start}
            className="btn-porcelain h-9 rounded-full px-4 text-[13px] font-medium"
          >
            {copy.focus.restart}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={start}
          disabled={running}
          className="btn-porcelain h-9 rounded-full px-4 text-[13px] font-medium disabled:opacity-45"
        >
          {copy.focus.preview}
        </button>
      )}
    </div>
  );
}
