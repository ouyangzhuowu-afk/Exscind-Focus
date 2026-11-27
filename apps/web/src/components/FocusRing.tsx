import { useEffect, useRef, useState } from "react";
import { copyFor, type CopyLocale } from "@aegis/core";
import type { LandingCopy } from "../copy/landing";

const DURATION_MS = 60_000;
const SIZE = 112;
const STROKE = 1.5;
const RADIUS = (SIZE - STROKE) / 2 - 6;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface FocusRingProps {
  readonly copy: LandingCopy;
  readonly locale: CopyLocale;
  readonly externalStartSignal?: number;
}

export function formatFocusClock(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function FocusRing({ copy, locale, externalStartSignal = 0 }: FocusRingProps) {
  const core = copyFor(locale);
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
  const arc = paused ? "var(--aegis-text-secondary)" : "var(--aegis-sage)";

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
    <div className="mt-5 border-t border-white/[0.08] pt-4">
      <div className="flex flex-col items-center gap-3">
        <div className="relative" style={{ width: SIZE, height: SIZE }}>
          <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke="rgba(255,255,255,0.12)"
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
          <p className="absolute inset-0 flex items-center justify-center font-mono text-[22px] text-white tabular-nums">
            {formatFocusClock(remaining)}
          </p>
        </div>
        {running && paused ? (
          <p className="text-center text-[13px] leading-6 text-ochre">{core.unlock.focusPaused}</p>
        ) : null}
        {finished ? (
          <div className="flex w-full flex-col gap-2">
            <p className="text-center text-[13px] text-zinc-400">{copy.focus.previewDone}</p>
            <button
              type="button"
              onClick={() => {
                setFinished(false);
                remainingRef.current = DURATION_MS;
                setRemaining(DURATION_MS);
              }}
              className="btn-tactile h-[38px] rounded-full bg-sage px-4 text-[13.5px] font-medium text-white"
            >
              {core.unlock.backToFocus}
            </button>
            <button
              type="button"
              onClick={start}
              className="btn-tactile h-[38px] rounded-full border border-ochre px-4 text-[13.5px] text-ochre"
            >
              {copy.focus.restart}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={start}
            disabled={running}
            className="btn-tactile h-[38px] rounded-full border border-white/15 bg-[#09090B] px-4 text-[13px] text-zinc-200 hover:border-white/35 hover:text-white disabled:opacity-50"
          >
            {copy.focus.preview}
          </button>
        )}
      </div>
    </div>
  );
}
