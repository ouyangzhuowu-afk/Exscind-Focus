import { useEffect, useRef, useState, type ReactNode } from "react";
import type { LicenseRegion, LicenseUnbindErrorCode } from "@aegis/core";
import type { ModalsCopy } from "../copy/landing";
import { apiBase, submitUnbind } from "../lib/unbind";
import { ModalShell } from "./ModalShell";

interface UnbindDrawerProps {
  readonly open: boolean;
  readonly copy: ModalsCopy;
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

  const message = statusMessage(status, copy);

  return (
    <ModalShell
      open={open}
      titleId="unbind-title"
      title={copy.unbind.title}
      closeLabel={copy.unbind.close}
      backdropLabel={copy.unbind.backdrop}
      onClose={onClose}
    >
      <p className="mt-3 text-[13px] leading-6 text-slate-600">{copy.unbind.policy}</p>
      {offline ? <p className="mt-2 text-[13px] leading-6 text-amber-700">{copy.unbind.offlineNote}</p> : null}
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
            deviceId: deviceId.trim(),
            region: formRegion,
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
            className="h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 font-mono text-[13px] text-[#111318] outline-none focus:border-teal-500 focus:bg-white"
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
            className="h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 text-[13px] text-[#111318] outline-none focus:border-teal-500 focus:bg-white"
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
            className="h-10 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 font-mono text-[13px] text-[#111318] outline-none focus:border-teal-500 focus:bg-white"
          />
        </Field>
        <button
          type="submit"
          disabled={pending}
          className="btn-tactile h-11 w-full rounded-full bg-[#111318] text-[14px] font-medium text-white hover:bg-[#272B36] disabled:opacity-60"
        >
          {copy.unbind.submit}
        </button>
      </form>
      {message !== null ? (
        <p className="mt-3 text-[13px] leading-6 text-slate-600" role="status">
          {message}
        </p>
      ) : null}
    </ModalShell>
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
      <span className="mb-1 block text-[12px] font-medium text-slate-600">{label}</span>
      {children}
    </label>
  );
}

function statusMessage(status: Status, copy: ModalsCopy): string | null {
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
