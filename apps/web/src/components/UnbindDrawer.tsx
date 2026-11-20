import { useEffect, useRef, useState, type ReactNode } from "react";
import type { LicenseRegion, LicenseUnbindErrorCode } from "@aegis/core";
import type { LandingCopy } from "../copy/landing";
import { apiBase, submitUnbind } from "../lib/unbind";

interface UnbindDrawerProps {
  readonly open: boolean;
  readonly copy: LandingCopy;
  readonly region: LicenseRegion;
  readonly onClose: () => void;
}

type Status =
  | { kind: "idle" }
  | { kind: "incomplete" }
  | { kind: "offline" }
  | { kind: "ok"; remaining: number }
  | { kind: "unavailable" }
  | { kind: "rejected"; errorCode: LicenseUnbindErrorCode };

export function UnbindDrawer({ open, copy, region, onClose }: UnbindDrawerProps) {
  const [licenseKey, setLicenseKey] = useState("");
  const [deviceId, setDeviceId] = useState("");
  const [formRegion, setFormRegion] = useState<LicenseRegion>(region);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [pending, setPending] = useState(false);
  const live = useRef(true);
  const offline = apiBase() === null;

  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const message = statusMessage(status, copy);

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label={copy.unbind.backdrop}
        className="absolute inset-0 bg-[#0E1012]/40"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="unbind-title"
        className="relative m-4 w-full max-w-[480px] rounded-[10px] border border-border bg-surface p-5"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="unbind-title" className="text-[18px] text-ink" style={{ letterSpacing: "-0.025em" }}>
            {copy.unbind.title}
          </h2>
          <button type="button" onClick={onClose} className="text-[13px] text-muted">
            {copy.unbind.close}
          </button>
        </div>
        <p className="mt-3 text-[13px] leading-6 text-muted">{copy.unbind.policy}</p>
        {offline ? <p className="mt-2 text-[13px] leading-6 text-ochre">{copy.unbind.offlineNote}</p> : null}
        <form
          className="mt-5 space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (licenseKey.trim().length === 0 || deviceId.trim().length === 0) {
              setStatus({ kind: "incomplete" });
              return;
            }
            const body = {
              licenseKey: licenseKey.trim(),
              region: formRegion,
              deviceId: deviceId.trim(),
            };
            setPending(true);
            void submitUnbind(body, apiBase()).then((outcome) => {
              if (!live.current) return;
              setPending(false);
              switch (outcome.kind) {
                case "offline":
                  setStatus({ kind: "offline" });
                  return;
                case "ok":
                  setStatus({ kind: "ok", remaining: outcome.unbindsRemaining });
                  return;
                case "unavailable":
                  setStatus({ kind: "unavailable" });
                  return;
                case "rejected":
                  setStatus({ kind: "rejected", errorCode: outcome.errorCode });
                  return;
                default: {
                  const unexpected: never = outcome;
                  throw new Error(`Unknown unbind outcome: ${String(unexpected)}`);
                }
              }
            });
          }}
        >
          <Field label={copy.unbind.licenseKey}>
            <input
              name="licenseKey"
              value={licenseKey}
              autoComplete="off"
              onChange={(event) => setLicenseKey(event.target.value)}
              className="h-9 w-full rounded-[6px] border border-border bg-canvas px-3 font-mono text-[13px] text-ink outline-none"
            />
          </Field>
          <Field label={copy.unbind.region}>
            <select
              name="region"
              value={formRegion}
              onChange={(event) => {
                const value = event.target.value;
                if (value === "cn" || value === "global") setFormRegion(value);
              }}
              className="h-9 w-full rounded-[6px] border border-border bg-canvas px-3 text-[13px] text-ink outline-none"
            >
              <option value="cn">{copy.unbind.cn}</option>
              <option value="global">{copy.unbind.global}</option>
            </select>
          </Field>
          <Field label={copy.unbind.deviceId}>
            <input
              name="deviceId"
              value={deviceId}
              autoComplete="off"
              onChange={(event) => setDeviceId(event.target.value)}
              className="h-9 w-full rounded-[6px] border border-border bg-canvas px-3 font-mono text-[13px] text-ink outline-none"
            />
          </Field>
          <button
            type="submit"
            disabled={pending}
            className="h-11 w-full rounded-[8px] bg-sage text-[14px] text-white disabled:opacity-60"
          >
            {copy.unbind.submit}
          </button>
        </form>
        {message !== null ? (
          <p className="mt-3 text-[13px] leading-6 text-muted" role="status">
            {message}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  readonly label: string;
  readonly children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[12px] text-muted">{label}</span>
      {children}
    </label>
  );
}

function statusMessage(status: Status, copy: LandingCopy): string | null {
  switch (status.kind) {
    case "idle":
      return null;
    case "incomplete":
      return copy.unbind.incomplete;
    case "offline":
      return copy.unbind.offlineResult;
    case "ok":
      return copy.unbind.ok(status.remaining);
    case "unavailable":
      return copy.unbind.unavailable;
    case "rejected":
      return copy.unbind.rejected[status.errorCode];
    default: {
      const unexpected: never = status;
      throw new Error(`Unknown status: ${String(unexpected)}`);
    }
  }
}
