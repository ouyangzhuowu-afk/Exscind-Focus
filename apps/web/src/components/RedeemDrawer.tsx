import { useEffect, useRef, useState } from "react";
import type { LandingCopy } from "../copy/landing";
import {
  isValidMianbaoduoOrderId,
  submitMianbaoduoRedeem,
  type RedeemErrorCode,
} from "../lib/redeem";
import { apiBase } from "../lib/unbind";
import { ModalShell } from "./ModalShell";

interface RedeemDrawerProps {
  readonly open: boolean;
  readonly copy: LandingCopy;
  readonly initialOrderId?: string;
  readonly onClose: () => void;
}

type Status =
  | { kind: "idle" }
  | { kind: "invalid" }
  | { kind: "offline" }
  | { kind: "ok"; licenseKey: string; idempotent: boolean }
  | { kind: "rejected"; errorCode: RedeemErrorCode }
  | { kind: "unavailable" };

export function RedeemDrawer({
  open,
  copy,
  initialOrderId = "",
  onClose,
}: RedeemDrawerProps) {
  const [orderId, setOrderId] = useState(initialOrderId);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [pending, setPending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const live = useRef(true);
  const autoRedeemed = useRef<string | null>(null);
  const base = apiBase();

  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
    };
  }, []);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const runRedeem = (rawOrderId: string) => {
    const trimmed = rawOrderId.trim();
    if (!isValidMianbaoduoOrderId(trimmed)) {
      setStatus({ kind: "invalid" });
      return;
    }
    setPending(true);
    setCopied(false);
    setCopyFailed(false);
    void submitMianbaoduoRedeem(trimmed, base).then((outcome) => {
      if (!live.current) return;
      setPending(false);
      switch (outcome.kind) {
        case "offline":
          setStatus({ kind: "offline" });
          return;
        case "ok":
          setStatus({
            kind: "ok",
            licenseKey: outcome.licenseKey,
            idempotent: outcome.idempotent,
          });
          return;
        case "rejected":
          setStatus({ kind: "rejected", errorCode: outcome.errorCode });
          return;
        case "unavailable":
          setStatus({ kind: "unavailable" });
          return;
        default: {
          const unexpected: never = outcome;
          throw new Error(`Unknown redeem outcome: ${String(unexpected)}`);
        }
      }
    });
  };

  useEffect(() => {
    if (!open) return;
    const trimmed = initialOrderId.trim();
    if (trimmed.length === 0 || base === null) return;
    if (!isValidMianbaoduoOrderId(trimmed)) return;
    if (autoRedeemed.current === trimmed) return;
    autoRedeemed.current = trimmed;
    setOrderId(trimmed);
    runRedeem(trimmed);
  });

  const handleCopy = (key: string) => {
    const clipboard = navigator.clipboard;
    if (clipboard === undefined) {
      setCopyFailed(true);
      return;
    }
    void clipboard.writeText(key).then(
      () => {
        setCopyFailed(false);
        setCopied(true);
      },
      () => {
        setCopyFailed(true);
      },
    );
  };

  const errorText = errorMessage(status, copy);

  return (
    <ModalShell
      open={open}
      titleId="redeem-title"
      title={copy.redeem.title}
      closeLabel={copy.redeem.close}
      backdropLabel={copy.redeem.backdrop}
      onClose={onClose}
    >
      <p className="mt-3 text-[13px] leading-6 text-zinc-400">{copy.redeem.lead}</p>
      {base === null ? (
        <p className="mt-2 text-[13px] leading-6 text-ochre">{copy.redeem.offlineNote}</p>
      ) : null}

      <form
        className="mt-5 space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          runRedeem(orderId);
        }}
      >
        <label className="block">
          <span className="mb-1 block text-[12px] text-zinc-400">
            {copy.redeem.orderIdLabel}
          </span>
          <input
            name="orderId"
            value={orderId}
            placeholder={copy.redeem.orderIdPlaceholder}
            autoComplete="off"
            onChange={(event) => setOrderId(event.target.value)}
            className="h-10 w-full rounded-md border border-white/15 bg-[#050506] px-3 font-mono text-[13px] text-zinc-100 outline-none focus:border-white/35"
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="btn-tactile h-11 w-full rounded-full bg-white text-[14px] font-medium text-black hover:bg-zinc-200 disabled:opacity-60"
        >
          {pending ? copy.redeem.submitting : copy.redeem.submit}
        </button>
      </form>

      {status.kind === "ok" ? (
        <div
          data-testid="redeem-success"
          className="mt-5 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] p-4"
        >
          <p className="text-[12.5px] font-medium text-emerald-300">
            {status.idempotent ? copy.redeem.idempotentHeading : copy.redeem.successHeading}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/15 bg-[#050506] px-3 py-2.5">
            <code
              data-testid="redeemed-license-key"
              className="select-all font-mono text-[14px] font-medium text-white"
            >
              {status.licenseKey}
            </code>
            <button
              type="button"
              onClick={() => handleCopy(status.licenseKey)}
              className="btn-tactile rounded-full border border-white/20 bg-white/[0.08] px-3 py-1 text-[12px] font-medium text-white hover:border-white/40"
            >
              {copied ? copy.redeem.copied : copy.redeem.copyKey}
            </button>
          </div>
          {copyFailed ? (
            <p className="mt-2 text-[12px] text-zinc-400">{copy.redeem.copyFailed}</p>
          ) : null}
          <ol className="mt-3 space-y-1 text-[12.5px] leading-6 text-zinc-300">
            {copy.redeem.activateSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      ) : null}

      {errorText !== null ? (
        <p className="mt-3 text-[13px] leading-6 text-zinc-400" role="status">
          {errorText}
        </p>
      ) : null}
    </ModalShell>
  );
}

function errorMessage(status: Status, copy: LandingCopy): string | null {
  switch (status.kind) {
    case "idle":
    case "ok":
      return null;
    case "invalid":
      return copy.redeem.invalidOrderId;
    case "offline":
      return copy.redeem.offlineResult;
    case "unavailable":
      return copy.redeem.unavailable;
    case "rejected":
      return copy.redeem.rejected[status.errorCode];
    default: {
      const unexpected: never = status;
      throw new Error(`Unknown redeem status: ${String(unexpected)}`);
    }
  }
}
