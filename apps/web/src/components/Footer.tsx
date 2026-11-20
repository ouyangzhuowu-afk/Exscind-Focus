import { REPO_URL, type LandingCopy } from "../copy/landing";
import { BladeMark } from "./BladeMark";

interface FooterProps {
  readonly copy: LandingCopy;
  readonly onUnbind: () => void;
}

export function Footer({ copy, onUnbind }: FooterProps) {
  return (
    <footer className="border-t border-border bg-canvas">
      <div className="mx-auto flex w-full max-w-[1120px] flex-wrap items-center gap-x-6 gap-y-3 px-5 py-6">
        <p className="flex items-center gap-2 text-ink">
          <BladeMark />
          <span className="font-mono text-[12px] tracking-[0.14em]">EXSCIND</span>
          <span className="font-mono text-[12px] text-muted">剔刃</span>
        </p>
        <a href="#privacy" className="text-[13px] text-muted">
          {copy.footer.privacy}
        </a>
        <button type="button" onClick={onUnbind} className="text-[13px] text-muted">
          {copy.footer.unbind}
        </button>
        <a href={REPO_URL} className="text-[13px] text-muted">
          {copy.footer.github}
        </a>
        <a href={`${REPO_URL}/issues`} className="text-[13px] text-muted">
          {copy.footer.contact}
        </a>
      </div>
    </footer>
  );
}
