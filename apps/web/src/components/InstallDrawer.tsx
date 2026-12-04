import { ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import type { ModalsCopy } from "../copy/landing";
import type { ClientDevice } from "../lib/device";
import { chromeStoreUrl, edgeStoreUrl } from "../lib/release";
import { ChromeMark, EdgeMark } from "./BrowserIcons";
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
      <p className="mt-4 text-sm leading-relaxed text-ink-2">{guide.lead}</p>

      {device === "mobile" ? (
        <div className="ink-well mt-4 p-4">
          <p className="text-sm font-bold text-ink">{guide.mobileTitle}</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-2">{guide.mobileBody}</p>
          <button
            type="button"
            onClick={copyWebsiteUrl}
            className="ink-btn ink-btn--primary ink-btn--sm mt-3"
          >
            {copiedSite ? guide.copiedSiteUrl : guide.copySiteUrl}
          </button>
          {copyFailed ? (
            <p className="mt-2 text-xs text-danger" role="status">
              {guide.copyFailed}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-4 space-y-3">
        <div className="ink-well p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-ink">
              <ChromeMark size={18} className="text-ink" />
              <span>{guide.chromeStoreTitle}</span>
            </span>
            <span className="ink-tag ink-tag--in">{guide.chromeStoreBadge}</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">{guide.chromeStoreBody}</p>
          <a
            href={chromeStoreUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="ink-btn ink-btn--primary mt-4 w-full no-underline"
          >
            <ChromeMark size={16} />
            <span>{guide.chromeStoreCta}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="ink-well p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-ink">
              <EdgeMark size={18} className="text-ink" />
              <span>{guide.edgeStoreTitle}</span>
            </span>
            <span className="ink-tag">{guide.edgeStoreBadge}</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">{guide.edgeStoreBody}</p>
          <a
            href={edgeStoreUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="ink-btn mt-4 w-full no-underline"
          >
            <EdgeMark size={16} />
            <span>{guide.edgeStoreCta}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </ModalShell>
  );
}
