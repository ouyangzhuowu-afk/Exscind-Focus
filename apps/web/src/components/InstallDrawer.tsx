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
      <p className="mt-3 text-[13.5px] leading-6 text-zinc-400">{guide.lead}</p>

      {device === "mobile" ? (
        <div className="mt-4 rounded-xl border border-white/[0.12] bg-[#050506] p-4">
          <p className="text-[14px] font-medium text-white">{guide.mobileTitle}</p>
          <p className="mt-1 text-[13px] leading-6 text-zinc-400">{guide.mobileBody}</p>
          <button
            type="button"
            onClick={copyWebsiteUrl}
            className="btn-tactile mt-3 inline-flex h-9 items-center justify-center rounded-full bg-white px-4 text-[12.5px] font-medium text-[#050506] hover:bg-zinc-200"
          >
            {copiedSite ? guide.copiedSiteUrl : guide.copySiteUrl}
          </button>
          {copyFailed ? (
            <p className="mt-2 text-[12.5px] text-ochre" role="status">
              {guide.copyFailed}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-4 overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.08]">
        <div className="bg-[#09090B] p-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/[0.08] px-2.5 py-0.5 font-mono text-[12px] text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
            <span>{guide.edgeStoreBadge}</span>
          </div>
          <p className="mt-3 text-[15px] font-medium text-white">{guide.edgeStoreTitle}</p>
          <p className="mt-1 text-[13px] leading-6 text-zinc-400">{guide.edgeStoreBody}</p>
          <a
            href={edgeStoreUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-tactile mt-4 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-white px-5 text-[13px] font-medium text-[#050506] hover:bg-zinc-200"
          >
            <span>{guide.edgeStoreCta}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-px bg-[#0B0B0E] p-5">
          {(() => {
            const chromeUrl = chromeStoreUrl();
            if (chromeUrl) {
              return (
                <>
                  <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/[0.08] px-2.5 py-0.5 font-mono text-[12px] text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                    <span>Chrome Web Store</span>
                  </div>
                  <p className="mt-3 text-[14px] font-medium text-white">{guide.chromeReviewTitle}</p>
                  <a
                    href={chromeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-tactile mt-4 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-5 text-[13px] font-medium text-white hover:border-white/40 hover:bg-white/[0.1]"
                  >
                    <span>Chrome Web Store</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </>
              );
            }
            return (
              <>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[12px] text-zinc-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400/90" aria-hidden="true" />
                  <span>{guide.chromeReviewBadge}</span>
                </div>
                <p className="mt-3 text-[14px] font-medium text-white">{guide.chromeReviewTitle}</p>
                <p className="mt-1 text-[13px] leading-6 text-zinc-400">{guide.chromeReviewBody}</p>
                <p className="mt-2 border-t border-white/[0.06] pt-2.5 text-[13px] leading-6 text-zinc-300">
                  {guide.chromeReviewTip}
                </p>
              </>
            );
          })()}
        </div>
      </div>
    </ModalShell>
  );
}
