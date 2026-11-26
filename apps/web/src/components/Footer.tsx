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
    <footer className="bg-[#F6F4EE]">
      <div className="mx-auto flex w-full max-w-[1160px] flex-wrap items-center justify-between gap-4 px-5 py-12 sm:px-8">
        <p className="flex items-center gap-2.5 text-[#141413]">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] bg-[#141413] text-[#F6F4EE]">
            <BladeMark />
          </span>
          <span className="font-mono text-[12px] font-medium tracking-[0.16em]">EXSCIND</span>
          <span className="font-editorial text-[14px] text-[#5C5A54]">剔刃</span>
        </p>
        <div className="flex flex-wrap items-center gap-x-7 gap-y-2">
          <a href="#privacy" className="text-[13px] text-[#5C5A54] transition-colors hover:text-[#141413]">
            {copy.footer.privacy}
          </a>
          {showUnbind ? (
            <button
              type="button"
              onClick={onUnbind}
              className="text-[13px] text-[#5C5A54] transition-colors hover:text-[#141413]"
            >
              {copy.footer.unbind}
            </button>
          ) : null}
          <a href={REPO_URL} className="text-[13px] text-[#5C5A54] transition-colors hover:text-[#141413]">
            {copy.footer.github}
          </a>
          <a
            href={`${REPO_URL}/issues`}
            className="text-[13px] text-[#5C5A54] transition-colors hover:text-[#141413]"
          >
            {copy.footer.contact}
          </a>
        </div>
      </div>
    </footer>
  );
}
