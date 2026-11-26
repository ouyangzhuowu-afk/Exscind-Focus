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
    <footer className="bg-[#050506]">
      <div className="mx-auto flex w-full max-w-[1120px] flex-wrap items-center justify-between gap-4 border-x border-white/[0.08] px-5 py-10 sm:px-8">
        <p className="flex items-center gap-2.5 text-white">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-[5px] bg-white text-black">
            <BladeMark />
          </span>
          <span className="font-mono text-[12px] font-semibold tracking-[0.14em]">EXSCIND</span>
          <span className="font-editorial text-[14px] italic text-zinc-500">剔刃</span>
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <a href="#privacy" className="text-[13px] text-zinc-500 transition-colors hover:text-white">
            {copy.footer.privacy}
          </a>
          {showUnbind ? (
            <button
              type="button"
              onClick={onUnbind}
              className="text-[13px] text-zinc-500 transition-colors hover:text-white"
            >
              {copy.footer.unbind}
            </button>
          ) : null}
          <a href={REPO_URL} className="text-[13px] text-zinc-500 transition-colors hover:text-white">
            {copy.footer.github}
          </a>
          <a
            href={`${REPO_URL}/issues`}
            className="text-[13px] text-zinc-500 transition-colors hover:text-white"
          >
            {copy.footer.contact}
          </a>
        </div>
      </div>
    </footer>
  );
}
