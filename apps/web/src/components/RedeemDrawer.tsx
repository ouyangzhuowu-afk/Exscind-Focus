import { useEffect, useRef, useState } from "react";
import type { CopyLocale } from "@aegis/core";
import type { ModalsCopy } from "../copy/landing";
import { readRecentZpayOrder } from "../lib/checkout";
import { cx } from "../lib/cx";
import {
  isValidCreemCheckoutId,
  isValidZpayOrderId,
  submitCreemRedeem,
  submitZpayRedeem,
  type RedeemErrorCode,
} from "../lib/redeem";
import { apiBase } from "../lib/unbind";
import { ModalShell } from "./ModalShell";

export type RedeemChannel = "zpay" | "creem";

interface RedeemDrawerProps {
  readonly open: boolean;
  readonly copy: ModalsCopy;
  readonly locale?: CopyLocale;
  readonly initialOrderId?: string;
  readonly initialCheckoutId?: string;
  readonly defaultChannel?: RedeemChannel;
  readonly onClose: () => void;
}

type Status =
  | { kind: "idle" }
  | { kind: "invalid" }
  | { kind: "offline" }
  | { kind: "ok"; licenseKey: string; idempotent: boolean; channel: RedeemChannel }
  | { kind: "rejected"; errorCode: RedeemErrorCode }
  | { kind: "unavailable" };

export function RedeemDrawer({
  open,
  copy,
  locale = "zh-CN",
  initialOrderId = "",
  initialCheckoutId = "",
  defaultChannel = "zpay",
  onClose,
}: RedeemDrawerProps) {
  const allowZpay = locale === "zh-CN";
  const [channel, setChannel] = useState<RedeemChannel>(
    !allowZpay
      ? "creem"
      : initialCheckoutId.trim().length > 0
        ? "creem"
        : initialOrderId.trim().length > 0
          ? "zpay"
          : defaultChannel,
  );
  const [orderId, setOrderId] = useState(initialOrderId);
  const [checkoutId, setCheckoutId] = useState(initialCheckoutId);
  const [recentOrder] = useState(() => (allowZpay ? readRecentZpayOrder() : null));
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [pending, setPending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const live = useRef(true);
  const autoRedeemed = useRef<string | null>(null);
  const base = apiBase();

  useEffect(() => {
    if (!allowZpay) setChannel("creem");
  }, [allowZpay]);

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

  const runRedeem = (targetChannel: RedeemChannel, rawValue: string) => {
    const trimmed = rawValue.trim();
    const valid =
      targetChannel === "zpay"
        ? isValidZpayOrderId(trimmed)
        : isValidCreemCheckoutId(trimmed);
    if (!valid) {
      setStatus({ kind: "invalid" });
      return;
    }
    setPending(true);
    setCopied(false);
    setCopyFailed(false);
    const req =
      targetChannel === "zpay"
        ? submitZpayRedeem(trimmed, base)
        : submitCreemRedeem(trimmed, base);
    void req.then((outcome) => {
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
            channel: targetChannel,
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
    if (!open || base === null) return;
    const trimmedOrder = initialOrderId.trim();
    if (allowZpay && trimmedOrder.length > 0 && isValidZpayOrderId(trimmedOrder)) {
      if (autoRedeemed.current === `zpay:${trimmedOrder}`) return;
      autoRedeemed.current = `zpay:${trimmedOrder}`;
      setChannel("zpay");
      setOrderId(trimmedOrder);
      runRedeem("zpay", trimmedOrder);
      return;
    }
    const trimmedCheckout = initialCheckoutId.trim();
    if (trimmedCheckout.length > 0 && isValidCreemCheckoutId(trimmedCheckout)) {
      if (autoRedeemed.current === `creem:${trimmedCheckout}`) return;
      autoRedeemed.current = `creem:${trimmedCheckout}`;
      setChannel("creem");
      setCheckoutId(trimmedCheckout);
      runRedeem("creem", trimmedCheckout);
    }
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

  const activeChannel: RedeemChannel = allowZpay ? channel : "creem";
  const errorText = errorMessage(status, activeChannel, copy);

  return (
    <ModalShell
      open={open}
      titleId="redeem-title"
      title={copy.redeem.title}
      closeLabel={copy.redeem.close}
      backdropLabel={copy.redeem.backdrop}
      onClose={onClose}
    >
      {allowZpay ? (
        <div
          role="tablist"
          aria-label={copy.redeem.title}
          className="mt-4 inline-flex rounded-control border border-rule bg-paper-2 p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeChannel === "zpay"}
            tabIndex={activeChannel === "zpay" ? 0 : -1}
            onClick={() => {
              setChannel("zpay");
              setStatus({ kind: "idle" });
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                e.preventDefault();
                setChannel("creem");
                setStatus({ kind: "idle" });
              }
            }}
            className={cx(
              "rounded-[8px] px-3 py-1 text-xs font-semibold transition-colors",
              activeChannel === "zpay" ? "bg-paper text-ink" : "text-muted hover:text-ink",
            )}
          >
            {copy.redeem.zpayTab}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeChannel === "creem"}
            tabIndex={activeChannel === "creem" ? 0 : -1}
            onClick={() => {
              setChannel("creem");
              setStatus({ kind: "idle" });
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                e.preventDefault();
                setChannel("zpay");
                setStatus({ kind: "idle" });
              }
            }}
            className={cx(
              "rounded-[8px] px-3 py-1 text-xs font-semibold transition-colors",
              activeChannel === "creem" ? "bg-paper text-ink" : "text-muted hover:text-ink",
            )}
          >
            {copy.redeem.creemTab}
          </button>
        </div>
      ) : null}

      <p className="mt-3 text-sm leading-relaxed text-ink-2">
        {activeChannel === "zpay" ? copy.redeem.lead : copy.redeem.creemLead}
      </p>
      {base === null ? (
        <p className="mt-2 text-sm leading-relaxed text-danger">{copy.redeem.offlineNote}</p>
      ) : null}

      {activeChannel === "zpay" && recentOrder !== null && orderId.trim().length === 0 ? (
        <button
          type="button"
          onClick={() => {
            setOrderId(recentOrder.orderId);
            runRedeem("zpay", recentOrder.orderId);
          }}
          className="mt-3 w-full rounded-control border border-rule bg-accent-soft px-3.5 py-2.5 text-left text-xs font-semibold text-accent-soft-ink transition-colors hover:border-ink active:translate-y-px"
        >
          找到本机最近订单（¥{recentOrder.money} · {recentOrder.orderId.slice(-8)}），点击一键查询激活码
        </button>
      ) : null}

      <form
        className="mt-5 space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          runRedeem(activeChannel, activeChannel === "zpay" ? orderId : checkoutId);
        }}
      >
        {activeChannel === "zpay" ? (
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-muted">
              {copy.redeem.orderIdLabel}
            </span>
            <input
              name="orderId"
              value={orderId}
              placeholder={copy.redeem.orderIdPlaceholder}
              autoComplete="off"
              onChange={(event) => setOrderId(event.target.value)}
              className="h-10 w-full rounded-control border border-rule bg-paper-2 px-3 font-mono text-sm text-ink outline-none placeholder:text-muted focus:border-accent focus:bg-paper"
            />
          </label>
        ) : (
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-muted">
              {copy.redeem.checkoutIdLabel}
            </span>
            <input
              name="checkoutId"
              value={checkoutId}
              placeholder={copy.redeem.checkoutIdPlaceholder}
              autoComplete="off"
              onChange={(event) => setCheckoutId(event.target.value)}
              className="h-10 w-full rounded-control border border-rule bg-paper-2 px-3 font-mono text-sm text-ink outline-none placeholder:text-muted focus:border-accent focus:bg-paper"
            />
          </label>
        )}
        <button
          type="submit"
          disabled={pending}
          className="ink-btn ink-btn--primary w-full disabled:opacity-60"
        >
          {pending
            ? copy.redeem.submitting
            : activeChannel === "zpay"
              ? copy.redeem.submit
              : copy.redeem.creemSubmit}
        </button>
      </form>

      {status.kind === "ok" ? (
        <div
          data-testid="redeem-success"
          className="ink-well mt-5 p-4"
        >
          <p className="text-xs font-bold text-accent">
            {status.idempotent ? copy.redeem.idempotentHeading : copy.redeem.successHeading}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-control border border-rule bg-paper px-3 py-2.5">
            <code
              data-testid="redeemed-license-key"
              className="select-all font-mono text-sm font-semibold text-ink"
            >
              {status.licenseKey}
            </code>
            <button
              type="button"
              onClick={() => handleCopy(status.licenseKey)}
              className="ink-btn ink-btn--sm"
            >
              {copied ? copy.redeem.copied : copy.redeem.copyKey}
            </button>
          </div>
          {copyFailed ? (
            <p className="mt-2 text-xs text-muted">{copy.redeem.copyFailed}</p>
          ) : null}
          <ol className="mt-3 space-y-1 text-xs leading-relaxed text-ink-2">
            {(status.channel === "zpay"
              ? copy.redeem.activateSteps
              : copy.redeem.creemActivateSteps
            ).map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      ) : null}

      {errorText !== null ? (
        <p className="mt-3 text-sm leading-relaxed text-ink-2" role="status">
          {errorText}
        </p>
      ) : null}
    </ModalShell>
  );
}

function errorMessage(status: Status, channel: RedeemChannel, copy: ModalsCopy): string | null {
  switch (status.kind) {
    case "idle":
    case "ok":
      return null;
    case "invalid":
      return channel === "zpay" ? copy.redeem.invalidOrderId : copy.redeem.invalidCheckoutId;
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
