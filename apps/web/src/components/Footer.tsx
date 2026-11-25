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
    <footer className="border-t border-white/[0.06] bg-[#07080A]">
      <div className="mx-auto flex w-full max-w-[1140px] flex-wrap items-center justify-between gap-4 px-5 py-10">
        <p className="flex items-center gap-2.5 text-white">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-emerald-400/25 bg-emerald-500/15 text-emerald-300">
            <BladeMark />
          </span>
          <span className="font-mono text-[12px] font-semibold tracking-[0.14em]">EXSCIND</span>
          <span className="font-mono text-[12px] text-zinc-400">剔刃</span>
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <a href="#privacy" className="text-[13px] text-zinc-400 transition-colors hover:text-white">
            {copy.footer.privacy}
          </a>
          {showUnbind ? (
            <button
              type="button"
              onClick={onUnbind}
              className="text-[13px] text-zinc-400 transition-colors hover:text-white"
            >
              {copy.footer.unbind}
            </button>
          ) : null}
          <a href={REPO_URL} className="text-[13px] text-zinc-400 transition-colors hover:text-white">
            {copy.footer.github}
          </a>
          <a
            href={`${REPO_URL}/issues`}
            className="text-[13px] text-zinc-400 transition-colors hover:text-white"
          >
            {copy.footer.contact}
          </a>
        </div>
      </div>
    </footer>
  );
}
