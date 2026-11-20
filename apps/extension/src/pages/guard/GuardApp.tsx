import { useEffect, useState } from "react";
import type { PublicSnapshot } from "../../shared/model";
import type { ExtRequest } from "../../shared/messages";
import {
  ACTIVE_FOCUS_COOLDOWN_MS,
  FREE_COUNTDOWN_MS,
  emergencyPassAvailability,
  isNightProtection,
  zhCN,
  zonedParts,
} from "@aegis/core";
import { formatHms, pad2 } from "../../shared/format";
import { resolveGuardTheme } from "../../ui/theme";
import { EssaySheet } from "./EssaySheet";
import { FocusRing } from "./FocusRing";
import { createGuardRunner, runGuardFrame } from "./clock";
import type { GuardClock } from "./clock";

interface GuardAppProps {
  snapshot: PublicSnapshot | null;
  tamper: boolean;
  dispatch: (command: ExtRequest) => Promise<unknown>;
}

export function GuardApp({ snapshot, tamper, dispatch }: GuardAppProps) {
  const [text, setText] = useState("");
  const [clock, setClock] = useState<GuardClock | null>(null);
  const [freeLeft, setFreeLeft] = useState<number | null>(null);

  useEffect(() => {
    if (!snapshot) return;
    const theme = resolveGuardTheme(
      tamper,
      snapshot.settings.themeMode,
      snapshot.nowMs,
      snapshot.focus.timeZone,
    );
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("aegis.theme", snapshot.settings.themeMode);
  }, [snapshot, tamper]);

  const phaseKind = snapshot?.focus.phase.kind;
  const seededElapsed = snapshot?.focus.phase.kind === "cooldown" ? snapshot.focus.phase.elapsedMs : 0;

  useEffect(() => {
    if (phaseKind !== "cooldown") return;
    let runner = createGuardRunner(ACTIVE_FOCUS_COOLDOWN_MS, performance.now(), seededElapsed);
    let frame = 0;
    let lastSent = runner.clock.elapsedMs;
    const loop = (now: number) => {
      const attentive = document.visibilityState === "visible" && document.hasFocus();
      runner = runGuardFrame(runner, now, attentive);
      setClock(runner.clock);
      const gained = runner.clock.elapsedMs - lastSent;
      if (gained > 0 && (gained >= 1000 || runner.clock.elapsedMs >= runner.clock.requiredMs)) {
        lastSent = runner.clock.elapsedMs;
        void dispatch({
          type: "guard-tick",
          deltaMs: gained,
          tabVisible: true,
          windowFocused: true,
        });
      }
      if (runner.clock.elapsedMs < runner.clock.requiredMs) frame = requestAnimationFrame(loop);
    };
    const markAway = () => {
      if (document.visibilityState === "visible" && document.hasFocus()) return;
      runner = runGuardFrame(runner, performance.now(), false);
      setClock(runner.clock);
    };
    document.addEventListener("visibilitychange", markAway);
    window.addEventListener("blur", markAway);
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", markAway);
      window.removeEventListener("blur", markAway);
    };
    // Restart only when the cooldown phase itself begins.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, phaseKind]);

  const freeElapsed = snapshot?.focus.phase.kind === "free_countdown" ? snapshot.focus.phase.elapsedMs : 0;

  useEffect(() => {
    if (phaseKind !== "free_countdown") return;
    const ends = Date.now() + (FREE_COUNTDOWN_MS - freeElapsed);
    let sent = false;
    const timer = window.setInterval(() => {
      const left = Math.max(0, ends - Date.now());
      setFreeLeft(left);
      if (left === 0 && !sent) {
        sent = true;
        void dispatch({
          type: "guard-tick",
          deltaMs: FREE_COUNTDOWN_MS - freeElapsed,
          tabVisible: true,
          windowFocused: true,
        });
      }
    }, 200);
    return () => window.clearInterval(timer);
  }, [dispatch, freeElapsed, phaseKind]);

  if (!snapshot) return <main className="guard" />;

  const parts = zonedParts(snapshot.nowMs, snapshot.focus.timeZone);
  const night = isNightProtection(parts);
  const clockLabel = `${pad2(parts.hour)}:${pad2(parts.minute)}`;
  const remainingLock =
    snapshot.focus.lock.lockUntilMs === null
      ? 0
      : Math.max(0, snapshot.focus.lock.lockUntilMs - snapshot.nowMs);
  const meta = [clockLabel];
  if (tamper) meta.push(zhCN.unlock.tamperBadge);
  else if (night) meta.push(zhCN.unlock.nightBadge);
  if (remainingLock > 0) meta.push(`剩余专注 ${formatHms(remainingLock)}`);
  const phase = snapshot.focus.phase;
  const tier = phase.kind === "writing" ? phase.essayTier : night || tamper ? 150 : 50;
  const title = night ? zhCN.unlock.midnightTitle(clockLabel) : `现在是 ${clockLabel}。`;
  const lede = night ? zhCN.unlock.midnightEssay : zhCN.unlock.dayEssay(tier);
  const pass = emergencyPassAvailability({
    tier: snapshot.license.tier,
    passesRemaining: snapshot.focus.lock.passesRemaining,
    proPlusSyncEnabled: snapshot.focus.proPlusSyncEnabled,
    offline: snapshot.focus.offline,
  });
  const cooldownDone =
    phase.kind === "confirm" || (clock !== null && clock.elapsedMs >= clock.requiredMs && phase.kind === "cooldown");

  return (
    <main className="guard">
      <article className="sheet">
        <p className="micro mono">{meta.join(" · ")}</p>
        <h1>{title}</h1>
        <p className="lede">{lede}</p>
        {phase.kind === "writing" ? (
          <EssaySheet
            tier={phase.essayTier}
            text={text}
            onText={setText}
            onReturn={() => void dispatch({ type: "guard-return" })}
            onCooldown={() => void dispatch({ type: "guard-submit", text })}
          />
        ) : null}
        {phase.kind === "free_countdown" ? (
          <FocusRing
            totalMs={FREE_COUNTDOWN_MS}
            remainingMs={freeLeft ?? FREE_COUNTDOWN_MS - phase.elapsedMs}
            paused={false}
          />
        ) : null}
        {phase.kind === "cooldown" && !cooldownDone && clock ? (
          <FocusRing
            totalMs={clock.requiredMs}
            remainingMs={Math.max(0, clock.requiredMs - clock.elapsedMs)}
            paused={clock.paused}
          />
        ) : null}
        {cooldownDone ? (
          <div className="actions">
            <button type="button" className="btn-primary" onClick={() => void dispatch({ type: "guard-return" })}>
              {zhCN.unlock.backToFocus}
            </button>
            <button type="button" className="btn-ochre" onClick={() => void dispatch({ type: "guard-confirm" })}>
              {zhCN.unlock.confirmRelease}
            </button>
          </div>
        ) : null}
        {phase.kind === "idle" ? <p className="lede">当前没有生效中的专注锁。</p> : null}
        <p className="pass">
          <button type="button" disabled={!pass.available} onClick={() => void dispatch({ type: "guard-pass" })}>
            {zhCN.unlock.emergencyPass(snapshot.focus.lock.passesRemaining)}
          </button>
          {!pass.available && pass.reason === "offline_synced" ? (
            <span className="hint">{zhCN.unlock.offlinePassDisabled}</span>
          ) : null}
        </p>
      </article>
    </main>
  );
}
