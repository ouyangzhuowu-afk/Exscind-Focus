import { useEffect, useState } from "react";
import type { LandingCopy } from "../copy/landing";
import { detectClientDevice } from "../lib/device";
import {
  APP_VERSION_TAG,
  betaBackupUrl,
  betaSha256,
  betaZipUrl,
  edgeStoreUrl,
  installUrl,
  isDownloadAddress,
  opensInstallGuide,
} from "../lib/release";
import { ModalShell } from "./ModalShell";

const CHROME_EXTENSIONS = "chrome://extensions";
const EDGE_EXTENSIONS = "edge://extensions";
const OFFICIAL_SITE_URL = "https://exscind.pages.dev/";

interface InstallDrawerProps {
  readonly open: boolean;
  readonly copy: LandingCopy;
  readonly contextNote?: string | null;
  readonly onClose: () => void;
}

type CopyTarget = "chrome" | "edge" | "sha" | "site";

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
    if (detectClientDevice() === "edge") {
      return (
        <a
          href={edgeStoreUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
        >
          {label}
        </a>
      );
    }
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

export function InstallDrawer({ open, copy, contextNote = null, onClose }: InstallDrawerProps) {
  const [copied, setCopied] = useState<CopyTarget | null>(null);
  const [copyFailed, setCopyFailed] = useState(false);
  const [started, setStarted] = useState(false);
  const guide = copy.installGuide;
  const zipUrl = betaZipUrl();
  const backupUrl = betaBackupUrl();
  const sha = betaSha256();
  const zipReady = isDownloadAddress(zipUrl);
  const backupReady = isDownloadAddress(backupUrl);
  const device = detectClientDevice();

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

  const browsers =
    device === "edge"
      ? [
          {
            key: "edge" as const,
            address: EDGE_EXTENSIONS,
            label: copied === "edge" ? guide.copied : guide.copyEdge,
            recommended: true,
          },
          {
            key: "chrome" as const,
            address: CHROME_EXTENSIONS,
            label: copied === "chrome" ? guide.copied : guide.copyChrome,
            recommended: false,
          },
        ]
      : [
          {
            key: "chrome" as const,
            address: CHROME_EXTENSIONS,
            label: copied === "chrome" ? guide.copied : guide.copyChrome,
            recommended: device === "chrome",
          },
          {
            key: "edge" as const,
            address: EDGE_EXTENSIONS,
            label: copied === "edge" ? guide.copied : guide.copyEdge,
            recommended: false,
          },
        ];

  return (
    <ModalShell
      open={open}
      titleId="install-title"
      title={guide.title}
      closeLabel={guide.close}
      backdropLabel={guide.backdrop}
      onClose={onClose}
    >
      {contextNote ? (
        <p className="mt-3 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-emerald-300">
          {contextNote}
        </p>
      ) : null}

      {device === "mobile" ? (
        <div className="mt-3 rounded-lg border border-white/15 bg-[#050506] p-3.5">
          <p className="text-[13px] font-medium text-white">{guide.mobileTitle}</p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-zinc-400">{guide.mobileBody}</p>
          <button
            type="button"
            onClick={() => copyText("site", OFFICIAL_SITE_URL)}
            className="mt-2.5 inline-flex h-8 items-center rounded-full border border-white/20 bg-white/[0.06] px-3.5 text-[12px] font-medium text-white hover:border-white/40"
          >
            {copied === "site" ? guide.copiedSiteUrl : guide.copySiteUrl}
          </button>
        </div>
      ) : null}

      <p className="mt-3 text-[13px] leading-6 text-zinc-400">{guide.lead}</p>

      <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] p-4">
        <span className="inline-flex rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-emerald-300">
          {guide.edgeStoreBadge}
        </span>
        <p className="mt-2 text-[14px] font-medium text-white">{guide.edgeStoreTitle}</p>
        <p className="mt-1 text-[12.5px] leading-relaxed text-zinc-300">{guide.edgeStoreBody}</p>
        <a
          href={edgeStoreUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-tactile mt-3 inline-flex h-10 w-full items-center justify-center rounded-full bg-white px-4 text-center text-[13px] font-medium text-black hover:bg-zinc-200"
        >
          {guide.edgeStoreCta}
        </a>
      </div>

      <p className="mt-5 border-t border-white/[0.08] pt-4 font-mono text-[11px] uppercase tracking-[0.08em] text-zinc-400">
        {guide.manualSectionLabel}
      </p>

      <ol className="mt-3 space-y-4">
        {guide.steps.map((step) => (
          <li key={step.index} className="flex gap-3">
            <span className="font-mono text-[12px] tabular-nums text-sage">{step.index}</span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[14px] font-medium text-white">{step.title}</p>
                <StepDiagram stepIndex={step.index} />
              </div>
              <p className="mt-1 text-[13px] leading-6 text-zinc-400">{step.body}</p>
              {step.index === "02" ? (
                <div className="mt-2 space-y-2 rounded-lg border border-white/[0.08] bg-[#050506] p-2.5">
                  {browsers.map((row) => (
                    <CopyRow
                      key={row.key}
                      address={row.address}
                      label={row.label}
                      copied={copied === row.key}
                      badge={row.recommended ? guide.currentBrowser : null}
                      onCopy={() => copyText(row.key, row.address)}
                    />
                  ))}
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
            download={`exscind-${APP_VERSION_TAG}.zip`}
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
                ? "mt-3 inline-flex text-[13px] text-zinc-400 underline"
                : "mt-3 inline-flex text-[13px] text-ochre underline"
            }
          >
            {guide.backup}
          </a>
        ) : (
          <p className={zipReady ? "mt-3 text-[13px] text-zinc-400" : "mt-3 text-[13px] text-ochre"}>
            {guide.backup}
          </p>
        )}
        {sha !== null ? (
          <div className="mt-3 flex items-center gap-2 rounded-md border border-white/[0.08] bg-[#050506] px-2.5 py-1.5">
            <span className="shrink-0 text-[12px] text-zinc-400">{guide.shaLabel}</span>
            <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[12px] tabular-nums text-zinc-200">
              {sha}
            </code>
            <button
              type="button"
              onClick={() => copyText("sha", sha)}
              className={copied === "sha" ? "shrink-0 text-[12px] text-sage" : "shrink-0 text-[12px] text-zinc-200"}
            >
              {copied === "sha" ? guide.copied : guide.copySha}
            </button>
          </div>
        ) : null}
      </div>
    </ModalShell>
  );
}

function CopyRow({
  address,
  label,
  copied,
  badge,
  onCopy,
}: {
  readonly address: string;
  readonly label: string;
  readonly copied: boolean;
  readonly badge: string | null;
  readonly onCopy: () => void;
}) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-2">
        <p className="break-all font-mono text-[12px] text-zinc-200">{address}</p>
        {badge ? (
          <span className="shrink-0 rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
            {badge}
          </span>
        ) : null}
      </div>
      <button
        type="button"
        onClick={onCopy}
        className={copied ? "shrink-0 text-left text-[12px] text-sage" : "shrink-0 text-left text-[12px] text-zinc-200 hover:text-white"}
      >
        {label}
      </button>
    </div>
  );
}

function StepDiagram({ stepIndex }: { readonly stepIndex: string }) {
  if (stepIndex === "01") {
    return (
      <svg viewBox="0 0 64 24" className="h-5 w-14 shrink-0 text-zinc-500" fill="none" aria-hidden="true">
        <rect x="2" y="4" width="22" height="16" rx="2" stroke="currentColor" strokeWidth="1.2" />
        <path d="M13 8v6m-2.5-2L13 14.5l2.5-2.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M29 12h6m-2-2 2 2-2 2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M40 7h7l2 2h12v11H40V7Z" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
      </svg>
    );
  }
  if (stepIndex === "02") {
    return (
      <svg viewBox="0 0 64 24" className="h-5 w-14 shrink-0 text-zinc-400" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="56" height="16" rx="3" stroke="currentColor" strokeWidth="1.1" />
        <rect x="9" y="9" width="18" height="6" rx="1.5" fill="rgba(255,255,255,0.12)" />
        <rect x="37" y="7.5" width="18" height="9" rx="4.5" fill="rgba(95,163,135,0.35)" stroke="#5FA387" strokeWidth="1" />
        <circle cx="50.5" cy="12" r="2.8" fill="#ffffff" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 24" className="h-5 w-14 shrink-0 text-zinc-400" fill="none" aria-hidden="true">
      <rect x="6" y="4" width="52" height="16" rx="3" stroke="currentColor" strokeWidth="1.1" />
      <rect x="12" y="8" width="8" height="8" rx="2" stroke="#5FA387" strokeWidth="1.2" />
      <path d="M25 10h16M25 14h10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="50" cy="12" r="2.5" fill="#5FA387" />
    </svg>
  );
}
