import { ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import type { ModalsCopy } from "../copy/landing";
import type { ClientDevice } from "../lib/device";
import { chromeStoreUrl, edgeStoreUrl } from "../lib/release";
import { ModalShell } from "./ModalShell";

const OFFICIAL_SITE_URL = "https://exscind.app/";

interface InstallDrawerProps {
  readonly open: boolean;
  readonly copy: ModalsCopy;
  readonly device: ClientDevice;
  readonly onClose: () => void;
}

export function InstallDrawer({ open, copy, device, onClose }: InstallDrawerProps) {
  const [copiedSite, setCopiedSite] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const guide = copy.installGuide;

  useEffect(() => {
    if (open) return;
    setCopiedSite(false);
    setCopyFailed(false);
  }, [open]);

  useEffect(() => {
    if (!copiedSite) return;
    const timer = window.setTimeout(() => setCopiedSite(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copiedSite]);

  const copyWebsiteUrl = (): void => {
    const clipboard = navigator.clipboard;
    if (clipboard === undefined) {
      setCopiedSite(false);
      setCopyFailed(true);
      return;
    }
    void clipboard.writeText(OFFICIAL_SITE_URL).then(
      () => {
        setCopyFailed(false);
        setCopiedSite(true);
      },
      () => {
        setCopiedSite(false);
        setCopyFailed(true);
      },
    );
  };

  return (
    <ModalShell
      open={open}
      titleId="install-title"
      title={guide.title}
      closeLabel={guide.close}
      backdropLabel={guide.backdrop}
      onClose={onClose}
    >
      <p className="mt-3 text-[13.5px] leading-6 text-slate-600">{guide.lead}</p>

      {device === "mobile" ? (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
          <p className="text-[14px] font-semibold text-[#111318]">{guide.mobileTitle}</p>
          <p className="mt-1 text-[13px] leading-6 text-slate-600">{guide.mobileBody}</p>
          <button
            type="button"
            onClick={copyWebsiteUrl}
            className="btn-tactile mt-3 inline-flex h-9 items-center justify-center rounded-full bg-[#111318] px-4 text-[12.5px] font-medium text-white hover:bg-[#272B36]"
          >
            {copiedSite ? guide.copiedSiteUrl : guide.copySiteUrl}
          </button>
          {copyFailed ? (
            <p className="mt-2 text-[12.5px] text-amber-700" role="status">
              {guide.copyFailed}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-4 space-y-3">
        <div className="rounded-2xl border border-teal-200/80 bg-teal-50/40 p-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-2.5 py-0.5 font-mono text-[11.5px] font-medium text-teal-800 ring-1 ring-teal-200/80">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-500" aria-hidden="true" />
            <span>{guide.chromeStoreBadge}</span>
          </div>
          <p className="mt-3 text-[15px] font-semibold text-[#111318]">{guide.chromeStoreTitle}</p>
          <p className="mt-1 text-[13px] leading-6 text-slate-600">{guide.chromeStoreBody}</p>
          <a
            href={chromeStoreUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-tactile mt-4 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-[#111318] px-5 text-[13.5px] font-medium text-white hover:bg-[#272B36]"
          >
            <span>{guide.chromeStoreCta}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-[#F8FAFC] p-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-mono text-[11.5px] text-slate-700">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-500/80" aria-hidden="true" />
            <span>{guide.edgeStoreBadge}</span>
          </div>
          <p className="mt-3 text-[14.5px] font-semibold text-[#111318]">{guide.edgeStoreTitle}</p>
          <p className="mt-1 text-[13px] leading-6 text-slate-600">{guide.edgeStoreBody}</p>
          <a
            href={edgeStoreUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-tactile mt-4 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-slate-300 bg-white px-5 text-[13.5px] font-medium text-[#111318] hover:border-slate-400 hover:bg-slate-50"
          >
            <span>{guide.edgeStoreCta}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </ModalShell>
  );
}
