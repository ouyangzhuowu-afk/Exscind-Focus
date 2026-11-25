import { REPO_URL, type LandingCopy } from "../copy/landing";
import { isPublicBeta } from "../lib/release";
import { BladeMark } from "./BladeMark";

interface FooterProps {
  readonly copy: LandingCopy;
  readonly onUnbind: () => void;
  readonly showUnbind?: boolean;
}

export function Footer({ copy, onUnbind, showUnbind = !isPublicBeta() }: FooterProps) {
  return (
    <footer className="border-t border-border bg-canvas">
      <div className="mx-auto flex w-full max-w-[1120px] flex-wrap items-center justify-between gap-4 px-5 py-8">
        <p className="flex items-center gap-2.5 text-ink">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-sage-soft text-sage">
            <BladeMark />
          </span>
          <span className="font-mono text-[12px] font-semibold tracking-[0.14em]">EXSCIND</span>
          <span className="font-mono text-[12px] text-muted">剔刃</span>
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <a href="#privacy" className="text-[13px] text-muted transition-colors hover:text-ink">
            {copy.footer.privacy}
          </a>
          {showUnbind ? (
            <button
              type="button"
              onClick={onUnbind}
              className="text-[13px] text-muted transition-colors hover:text-ink"
            >
              {copy.footer.unbind}
            </button>
          ) : null}
          <a href={REPO_URL} className="text-[13px] text-muted transition-colors hover:text-ink">
            {copy.footer.github}
          </a>
          <a
            href={`${REPO_URL}/issues`}
            className="text-[13px] text-muted transition-colors hover:text-ink"
          >
            {copy.footer.contact}
          </a>
        </div>
      </div>
    </footer>
  );
}
