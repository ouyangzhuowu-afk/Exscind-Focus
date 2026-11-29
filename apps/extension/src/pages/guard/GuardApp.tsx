import { useCallback, useEffect, useRef, useState } from "react";
import type { PublicSnapshot } from "../../shared/model";
import type { CommandReply, ExtRequest } from "../../shared/messages";
import {
  ACTIVE_FOCUS_COOLDOWN_MS,
  FREE_COUNTDOWN_MS,
  copyFor,
  emergencyPassAvailability,
  isFocusLocked,
  isNightProtection,
  zonedParts,
} from "@aegis/core";
import { formatHms, pad2 } from "../../shared/format";
import { extensionCopyFor } from "../../shared/i18n";
import { resolveLocale } from "../../shared/locale";
import { resolveGuardTheme } from "../../ui/theme";
import { EssaySheet } from "./EssaySheet";
import { FocusRing } from "./FocusRing";
import { createGuardRunner, runGuardFrame } from "./clock";
import type { GuardClock } from "./clock";

const HOLD_CONFIRM_MS = 800;

interface GuardAppProps {
  snapshot: PublicSnapshot | null;
  tamper: boolean;
  intentDrift?: boolean;
  dispatch: (command: ExtRequest) => Promise<CommandReply | null>;
}

function readGoalFromSearch(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const goal = new URLSearchParams(window.location.search).get("goal")?.trim();
    return goal ? goal.slice(0, 80) : null;
  } catch {
    return null;
  }
}

function readTargetSiteFromSearch(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const site = params.get("site")?.trim();
    if (site) return site.slice(0, 40);
    const from = params.get("from")?.trim();
    if (!from) return null;
    try {
      return new URL(from).hostname.slice(0, 40);
    } catch {
      return from.slice(0, 40);
    }
  } catch {
    return null;
  }
}

function formatReleaseUntil(untilMs: number, timeZone: string): string {
  const parts = zonedParts(untilMs, timeZone);
  return `${pad2(parts.hour)}:${pad2(parts.minute)}`;
}

export function GuardApp({ snapshot, tamper, intentDrift = false, dispatch }: GuardAppProps) {
  const [text, setText] = useState("");
  const [clock, setClock] = useState<GuardClock | null>(null);
  const [freeLeft, setFreeLeft] = useState<number | null>(null);
  const [confirmingPass, setConfirmingPass] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [error, setError] = useState("");
  const holdTimerRef = useRef<number | null>(null);
  const holdStartedAtRef = useRef<number | null>(null);
  const locale = resolveLocale(snapshot?.settings.locale);
  const core = copyFor(locale);
  const t = extensionCopyFor(locale).guard;

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = t.documentTitle;
  }, [locale, t.documentTitle]);

  useEffect(() => {
    if (!snapshot) return;
    const theme = resolveGuardTheme(
      tamper,
      snapshot.settings.themeMode,
      snapshot.nowMs,
      snapshot.focus.timeZone,
    );
    document.documentElement.dataset.theme = theme;
    try {
      globalThis.localStorage?.setItem("aegis.theme", snapshot.settings.themeMode);
    } catch {
      // Ignore storage access errors in restricted test environments.
    }
  }, [snapshot, tamper]);

  const phaseKind = snapshot?.focus.phase.kind;
  const seededElapsed = snapshot?.focus.phase.kind === "cooldown" ? snapshot.focus.phase.elapsedMs : 0;

  useEffect(() => {
    if (phaseKind !== "cooldown") return;
    let runner = createGuardRunner(ACTIVE_FOCUS_COOLDOWN_MS, performance.now(), seededElapsed);
    let frame = 0;
    let lastSent = runner.clock.elapsedMs;
    let catchupTimer: number | null = null;
    const syncRemaining = () => {
      if (document.visibilityState !== "visible" || !document.hasFocus()) return;
      void dispatch({
        type: "guard-tick",
        deltaMs: 500,
        tabVisible: true,
        windowFocused: true,
      });
    };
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
      if (runner.clock.elapsedMs < runner.clock.requiredMs) {
        frame = requestAnimationFrame(loop);
      } else if (catchupTimer === null) {
        // If wall-clock clamping left the service worker slightly short of 60s, finish syncing it.
        catchupTimer = window.setInterval(syncRemaining, 500);
      }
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
      if (catchupTimer !== null) window.clearInterval(catchupTimer);
      document.removeEventListener("visibilitychange", markAway);
      window.removeEventListener("blur", markAway);
    };
    // Restart only when the cooldown phase itself begins.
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

  const stopHold = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    holdStartedAtRef.current = null;
    setHoldProgress(0);
  }, []);

  useEffect(() => stopHold, [stopHold]);

  async function runCommand(command: ExtRequest) {
    const reply = await dispatch(command);
    if (!reply) return reply;
    setError(reply.ok ? "" : reply.error || t.fallbackError);
    return reply;
  }

  function startHoldConfirm() {
    if (holdTimerRef.current !== null) return;
    const startMs = Date.now();
    holdStartedAtRef.current = startMs;
    setHoldProgress(5);
    holdTimerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startMs;
      const pct = Math.min(100, Math.round((elapsed / HOLD_CONFIRM_MS) * 100));
      setHoldProgress(pct);
      if (elapsed >= HOLD_CONFIRM_MS) {
        stopHold();
        void runCommand({ type: "guard-confirm" });
      }
    }, 40);
  }

  if (!snapshot) return <main className="guard" />;

  const releaseUntil = snapshot.focus.lock.releaseUntilMs;
  const inTempRelease =
    releaseUntil !== null &&
    releaseUntil > snapshot.nowMs &&
    snapshot.focus.phase.kind === "idle";

  if (inTempRelease && releaseUntil !== null) {
    const untilLabel = formatReleaseUntil(releaseUntil, snapshot.focus.timeZone);
    return (
      <main className="guard">
        <article className="sheet">
          <div className="result-card">
            <p className="sage result-title">{t.releasedTitle}</p>
            <p className="lede">
              {t.releasedBodyPrefix} <span className="mono">{untilLabel}</span> {t.releasedBodySuffix}
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                if (history.length > 1) history.back();
                else window.close();
              }}
            >
              {t.closePage}
            </button>
          </div>
        </article>
      </main>
    );
  }

  const parts = zonedParts(snapshot.nowMs, snapshot.focus.timeZone);
  const night = isNightProtection(parts);
  const clockLabel = `${pad2(parts.hour)}:${pad2(parts.minute)}`;
  const remainingLock =
    snapshot.focus.lock.lockUntilMs === null
      ? 0
      : Math.max(0, snapshot.focus.lock.lockUntilMs - snapshot.nowMs);
  const targetSite = readTargetSiteFromSearch();
  const locked = isFocusLocked(snapshot.focus.lock, snapshot.nowMs);
  const driftGoal = readGoalFromSearch() ?? (snapshot.intentGoal || "");
  const meta = [clockLabel];
  if (intentDrift) meta.push(t.driftBadge);
  else if (tamper) meta.push(core.unlock.tamperBadge);
  else if (night) meta.push(core.unlock.nightBadge);
  if (targetSite) meta.push(t.targetSiteLabel(targetSite));
  if (remainingLock > 0) meta.push(t.remainingFocus(formatHms(remainingLock)));
  const phase = snapshot.focus.phase;
  const tier = phase.kind === "writing" ? phase.essayTier : 50;
  const title = intentDrift
    ? driftGoal
      ? t.driftGoalLabel(driftGoal)
      : t.driftTitle
    : night
      ? core.unlock.midnightTitle(clockLabel)
      : t.nowIs(clockLabel);
  const lede = intentDrift
    ? t.driftBody
    : night
      ? core.unlock.midnightEssay
      : core.unlock.dayEssay(tier);
  const pass = emergencyPassAvailability({
    tier: snapshot.focus.tier,
    passesRemaining: snapshot.focus.lock.passesRemaining,
    proPlusSyncEnabled: snapshot.focus.proPlusSyncEnabled,
    offline: snapshot.focus.offline,
  });
  const passBlocked = tamper || snapshot.focus.extensionsTamper;
  const passEnabled = !passBlocked && pass.available;
  const cooldownDone = phase.kind === "confirm";
  const cooldownRemainingMs =
    phase.kind === "cooldown" && clock !== null
      ? Math.max(clock.elapsedMs >= clock.requiredMs ? 1000 : 0, clock.requiredMs - clock.elapsedMs)
      : 0;
  const passesAfterConfirm = Math.max(0, snapshot.focus.lock.passesRemaining - 1);

  if (intentDrift) {
    const closeOrBack = () => {
      window.close();
      if (history.length > 1) history.back();
    };
    const showUnlockGate = locked && phase.kind !== "idle";
    return (
      <main className="guard">
        <article className="sheet">
          <p className="micro mono">{meta.join(" · ")}</p>
          <h1>{title}</h1>
          <p className="lede">{lede}</p>
          {error ? (
            <p className="error-bar" role="alert">
              {error}
            </p>
          ) : null}
          <div className="actions">
            <button type="button" className="btn-primary drift-primary" onClick={closeOrBack}>
              {t.driftCloseBtn}
            </button>
          </div>
          {!locked ? (
            <div className="drift-actions">
              {targetSite ? (
                <button
                  type="button"
                  className="btn-line"
                  onClick={() => {
                    void runCommand({ type: "intent-action", action: "allow", host: targetSite }).then((res) => {
                      if (res?.ok && history.length > 1) history.back();
                    });
                  }}
                >
                  {t.driftAllowHostBtn}
                </button>
              ) : null}
              <button
                type="button"
                className="btn-line"
                onClick={() => {
                  void runCommand({ type: "intent-action", action: "end", host: targetSite ?? "" });
                }}
              >
                {t.driftEndBtn}
              </button>
            </div>
          ) : !showUnlockGate ? (
            <div className="drift-lock-box">
              <p className="hint">{t.driftLockedHint}</p>
              <button
                type="button"
                className="btn-line"
                onClick={() => void runCommand({ type: "guard-open", tamper: false })}
              >
                {t.driftRequestUnlockBtn}
              </button>
            </div>
          ) : (
            <>
              {phase.kind === "writing" ? (
                <EssaySheet
                  tier={phase.essayTier}
                  locale={locale}
                  text={text}
                  onText={setText}
                  onReturn={() => void runCommand({ type: "guard-return" })}
                  onCooldown={() => void runCommand({ type: "guard-submit", text })}
                />
              ) : null}
              {phase.kind === "free_countdown" ? (
                <FocusRing
                  totalMs={FREE_COUNTDOWN_MS}
                  remainingMs={freeLeft ?? FREE_COUNTDOWN_MS - phase.elapsedMs}
                  paused={false}
                  locale={locale}
                />
              ) : null}
              {phase.kind === "cooldown" && !cooldownDone && clock ? (
                <FocusRing
                  totalMs={clock.requiredMs}
                  remainingMs={cooldownRemainingMs}
                  paused={clock.paused}
                  locale={locale}
                />
              ) : null}
              {cooldownDone ? (
                <div className="actions confirm-split">
                  <button type="button" className="btn-primary" onClick={() => void runCommand({ type: "guard-return" })}>
                    {core.unlock.backToFocus}
                  </button>
                  <button
                    type="button"
                    className="hold-unlock"
                    aria-label={core.unlock.confirmRelease}
                    onPointerDown={() => startHoldConfirm()}
                    onPointerUp={() => stopHold()}
                    onPointerLeave={() => stopHold()}
                    onPointerCancel={() => stopHold()}
                  >
                    <span aria-hidden="true" className="hold-unlock-fill" style={{ width: `${holdProgress}%` }} />
                    <span className="hold-unlock-label">
                      <span>{core.unlock.confirmRelease}</span>
                    </span>
                  </button>
                </div>
              ) : null}
              <div className="pass">
                {confirmingPass ? (
                  <div className="confirm-bar pass-confirm">
                    <p className="confirm-copy">{t.passConfirmText(passesAfterConfirm)}</p>
                    <div className="confirm-actions">
                      <button type="button" className="btn-line" onClick={() => setConfirmingPass(false)}>
                        {t.passCancel}
                      </button>
                      <button
                        type="button"
                        className="btn-ochre"
                        onClick={() => {
                          setConfirmingPass(false);
                          void runCommand({ type: "guard-pass" });
                        }}
                      >
                        {t.passConfirmBtn}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!passEnabled}
                    onClick={() => {
                      if (!passEnabled) return;
                      setConfirmingPass(true);
                    }}
                  >
                    {core.unlock.emergencyPass(snapshot.focus.lock.passesRemaining)}
                  </button>
                )}
              </div>
            </>
          )}
        </article>
      </main>
    );
  }

  return (
    <main className="guard">
      <article className="sheet">
        <p className="micro mono">{meta.join(" · ")}</p>
        <h1>{title}</h1>
        <p className="lede">{lede}</p>
        {error ? (
          <p className="error-bar" role="alert">
            {error}
          </p>
        ) : null}
        {phase.kind === "writing" ? (
          <EssaySheet
            tier={phase.essayTier}
            locale={locale}
            text={text}
            onText={setText}
            onReturn={() => void runCommand({ type: "guard-return" })}
            onCooldown={() => void runCommand({ type: "guard-submit", text })}
          />
        ) : null}
        {phase.kind === "free_countdown" ? (
          <FocusRing
            totalMs={FREE_COUNTDOWN_MS}
            remainingMs={freeLeft ?? FREE_COUNTDOWN_MS - phase.elapsedMs}
            paused={false}
            locale={locale}
          />
        ) : null}
        {phase.kind === "cooldown" && !cooldownDone && clock ? (
          <FocusRing
            totalMs={clock.requiredMs}
            remainingMs={cooldownRemainingMs}
            paused={clock.paused}
            locale={locale}
          />
        ) : null}
        {cooldownDone ? (
          <div className="actions confirm-split">
            <button type="button" className="btn-primary" onClick={() => void runCommand({ type: "guard-return" })}>
              {core.unlock.backToFocus}
            </button>
            <button
              type="button"
              className="hold-unlock"
              aria-label={core.unlock.confirmRelease}
              aria-describedby="hold-unlock-hint"
              onPointerDown={() => startHoldConfirm()}
              onPointerUp={() => stopHold()}
              onPointerLeave={() => stopHold()}
              onPointerCancel={() => stopHold()}
              onKeyDown={(event) => {
                if ((event.key === " " || event.key === "Enter") && !event.repeat) {
                  event.preventDefault();
                  startHoldConfirm();
                }
              }}
              onKeyUp={(event) => {
                if (event.key === " " || event.key === "Enter") {
                  event.preventDefault();
                  stopHold();
                }
              }}
              onBlur={() => stopHold()}
            >
              <span
                aria-hidden="true"
                className="hold-unlock-fill"
                style={{ width: `${holdProgress}%` }}
              />
              <span className="hold-unlock-label">
                <span>{core.unlock.confirmRelease}</span>
                <span id="hold-unlock-hint" className="hold-unlock-hint">
                  · {t.holdHint}
                </span>
              </span>
            </button>
          </div>
        ) : null}
        {phase.kind === "idle" ? <p className="lede">{t.idleNotice}</p> : null}
        <div className="pass">
          {confirmingPass ? (
            <div className="confirm-bar pass-confirm">
              <p className="confirm-copy">{t.passConfirmText(passesAfterConfirm)}</p>
              <div className="confirm-actions">
                <button type="button" className="btn-line" onClick={() => setConfirmingPass(false)}>
                  {t.passCancel}
                </button>
                <button
                  type="button"
                  className="btn-ochre"
                  onClick={() => {
                    setConfirmingPass(false);
                    void runCommand({ type: "guard-pass" });
                  }}
                >
                  {t.passConfirmBtn}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              disabled={!passEnabled}
              onClick={() => {
                if (!passEnabled) return;
                setConfirmingPass(true);
              }}
            >
              {core.unlock.emergencyPass(snapshot.focus.lock.passesRemaining)}
            </button>
          )}
          {passBlocked ? <p className="hint ochre">{t.tamperPassHint}</p> : null}
          {!passBlocked && !pass.available && pass.reason === "offline_synced" ? (
            <p className="hint">{core.unlock.offlinePassDisabled}</p>
          ) : null}
        </div>
      </article>
    </main>
  );
}