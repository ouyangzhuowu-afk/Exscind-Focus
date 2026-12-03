import { useEffect, useRef, useState } from "react";
import type { LandingCopy } from "../copy/landing";

const DURATION_MS = 60_000;
const SIZE = 108;
const STROKE = 2.5;
const RADIUS = (SIZE - STROKE) / 2 - 6;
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
  const arc = paused ? "#94A3B8" : "#0D9488";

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
    <div className="mt-5 border-t border-slate-200/80 pt-5">
      <div className="flex flex-col items-center gap-3.5 sm:flex-row sm:justify-center sm:gap-6">
        <div className="relative shrink-0" style={{ width: SIZE, height: SIZE }}>
          <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth={STROKE}
            />
            <circle
              className="focus-arc"
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke={arc}
              strokeWidth={STROKE}
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
            />
          </svg>
          <p className="absolute inset-0 flex items-center justify-center font-mono text-[21px] font-semibold text-[#111318] tabular-nums">
            {formatFocusClock(remaining)}
          </p>
        </div>
        <div className="flex flex-col items-center gap-2 sm:items-start">
          {running && paused ? (
            <p className="text-center text-[13px] leading-6 font-medium text-amber-700 sm:text-left">
              {copy.focus.focusPaused}
            </p>
          ) : null}
          {finished ? (
            <div className="flex flex-col gap-2">
              <p className="text-center text-[13px] text-slate-600 sm:text-left">{copy.focus.previewDone}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFinished(false);
                    remainingRef.current = DURATION_MS;
                    setRemaining(DURATION_MS);
                  }}
                  className="btn-tactile h-9 rounded-full bg-teal-600 px-4 text-[13px] font-medium text-white hover:bg-teal-700"
                >
                  {copy.focus.backToFocus}
                </button>
                <button
                  type="button"
                  onClick={start}
                  className="btn-tactile h-9 rounded-full border border-slate-300 bg-white px-4 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                >
                  {copy.focus.restart}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={start}
              disabled={running}
              className="btn-tactile h-10 rounded-full border border-slate-200 bg-white px-5 text-[13px] font-medium text-slate-700 shadow-xs hover:border-slate-300 hover:bg-slate-50 hover:text-[#111318] disabled:opacity-50"
            >
              {copy.focus.preview}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
