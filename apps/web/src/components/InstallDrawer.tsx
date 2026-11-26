import { useEffect, useState } from "react";
import type { LandingCopy } from "../copy/landing";
import { betaBackupUrl, betaSha256, betaZipUrl, installUrl, isDownloadAddress, opensInstallGuide } from "../lib/release";

const CHROME_EXTENSIONS = "chrome://extensions";
const EDGE_EXTENSIONS = "edge://extensions";

interface InstallDrawerProps {
  readonly open: boolean;
  readonly copy: LandingCopy;
  readonly onClose: () => void;
}

type CopyTarget = "chrome" | "edge" | "sha";

export function InstallAction({
  label,
  className,
  onOpen,
}: {
  readonly label: string;
  readonly className: string;
  readonly onOpen: () => void;
}) {
  if (opensInstallGuide()) {
    return (
      <button type="button" className={className} onClick={onOpen}>
        {label}
      </button>
    );
  }
  return (
    <a href={installUrl()} className={className}>
      {label}
    </a>
  );
}

export function InstallDrawer({ open, copy, onClose }: InstallDrawerProps) {
  const [copied, setCopied] = useState<CopyTarget | null>(null);
  const [copyFailed, setCopyFailed] = useState(false);
  const [started, setStarted] = useState(false);
  const guide = copy.installGuide;
  const zipUrl = betaZipUrl();
  const backupUrl = betaBackupUrl();
  const sha = betaSha256();
  const zipReady = isDownloadAddress(zipUrl);
  const backupReady = isDownloadAddress(backupUrl);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (open) return;
    setCopied(null);
    setCopyFailed(false);
    setStarted(false);
  }, [open]);

  useEffect(() => {
    if (copied === null) return;
    const timer = window.setTimeout(() => setCopied(null), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  if (!open) return null;

  const copyText = (target: CopyTarget, value: string): void => {
    const clipboard = navigator.clipboard;
    if (clipboard === undefined) {
      setCopied(null);
      setCopyFailed(true);
      return;
    }
    void clipboard.writeText(value).then(
      () => {
        setCopyFailed(false);
        setCopied(target);
      },
      () => {
        setCopied(null);
        setCopyFailed(true);
      },
    );
  };

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label={guide.backdrop}
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="install-title"
        className="geist-surface relative max-h-[100dvh] w-full overflow-y-auto rounded-t-[12px] border border-white/15 bg-[#0B0B0E] p-6 text-ink sm:m-4 sm:max-h-[calc(100dvh-2rem)] sm:max-w-[520px] sm:rounded-[12px]"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="install-title" className="text-[18px] text-ink" style={{ letterSpacing: "-0.025em" }}>
            {guide.title}
          </h2>
          <button type="button" onClick={onClose} className="shrink-0 text-[13px] text-muted hover:text-ink">
            {guide.close}
          </button>
        </div>
        <p className="mt-3 text-[13px] leading-6 text-muted">{guide.lead}</p>
        <ol className="mt-5 space-y-4">
          {guide.steps.map((step) => (
            <li key={step.index} className="flex gap-3">
              <span className="font-mono text-[12px] tabular-nums text-sage">{step.index}</span>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] text-ink">{step.title}</p>
                <p className="mt-1 text-[13px] leading-6 text-muted">{step.body}</p>
                {step.index === "02" ? (
                  <div className="mt-2 space-y-2">
                    <CopyRow
                      address={CHROME_EXTENSIONS}
                      label={copied === "chrome" ? guide.copied : guide.copyChrome}
                      copied={copied === "chrome"}
                      onCopy={() => copyText("chrome", CHROME_EXTENSIONS)}
                    />
                    <CopyRow
                      address={EDGE_EXTENSIONS}
                      label={copied === "edge" ? guide.copied : guide.copyEdge}
                      copied={copied === "edge"}
                      onCopy={() => copyText("edge", EDGE_EXTENSIONS)}
                    />
                    {copyFailed ? <p className="text-[13px] leading-6 text-ochre">{guide.copyFailed}</p> : null}
                  </div>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-5">
          {zipReady ? (
            <a
              href={zipUrl}
              download="exscind-v1.4.0.zip"
              className="btn-tactile inline-flex h-11 w-full items-center justify-center rounded-full bg-white px-4 text-center text-[14px] font-medium text-black hover:bg-zinc-200"
              onClick={() => setStarted(true)}
            >
              {guide.download}
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex h-11 w-full items-center justify-center rounded-full bg-white/15 px-4 text-center text-[14px] font-medium text-zinc-400 disabled:opacity-60"
            >
              {guide.download}
            </button>
          )}
          {started && zipReady ? (
            <p className="mt-2 text-[13px] leading-6 text-sage" role="status">
              {guide.downloadHint}
            </p>
          ) : null}
          {zipReady ? null : <p className="mt-2 text-[13px] leading-6 text-ochre">{guide.unavailable}</p>}
          {backupReady ? (
            <a
              href={backupUrl}
              className={
                zipReady
                  ? "mt-3 inline-flex text-[13px] text-muted underline"
                  : "mt-3 inline-flex text-[13px] text-ochre underline"
              }
            >
              {guide.backup}
            </a>
          ) : (
            <p className={zipReady ? "mt-3 text-[13px] text-muted" : "mt-3 text-[13px] text-ochre"}>{guide.backup}</p>
          )}
          {sha !== null ? (
            <div className="mt-3 flex items-center gap-2">
              <span className="shrink-0 text-[12px] text-muted">{guide.shaLabel}</span>
              <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[12px] tabular-nums text-ink">
                {sha}
              </code>
              <button
                type="button"
                onClick={() => copyText("sha", sha)}
                className={copied === "sha" ? "shrink-0 text-[12px] text-sage" : "shrink-0 text-[12px] text-ink"}
              >
                {copied === "sha" ? guide.copied : guide.copySha}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function CopyRow({
  address,
  label,
  copied,
  onCopy,
}: {
  readonly address: string;
  readonly label: string;
  readonly copied: boolean;
  readonly onCopy: () => void;
}) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
      <p className="break-all font-mono text-[12px] text-ink">{address}</p>
      <button
        type="button"
        onClick={onCopy}
        className={copied ? "shrink-0 text-left text-[12px] text-sage" : "shrink-0 text-left text-[12px] text-ink"}
      >
        {label}
      </button>
    </div>
  );
}
