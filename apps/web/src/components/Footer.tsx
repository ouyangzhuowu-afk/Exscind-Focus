import type { CopyLocale } from "@aegis/core";
import { REPO_URL, type LandingCopy } from "../copy/landing";
import { APP_VERSION_TAG, isPublicBeta, supportEmail } from "../lib/release";
import { BladeMark } from "./BladeMark";

interface FooterProps {
  readonly copy: LandingCopy;
  readonly locale?: CopyLocale;
  readonly onUnbind: () => void;
  readonly onRedeem?: () => void;
  readonly onFeedback?: () => void;
  readonly onOpenTerms?: () => void;
  readonly showUnbind?: boolean;
}

export function Footer({
  copy,
  locale = "zh-CN",
  onUnbind,
  onRedeem,
  onFeedback,
  onOpenTerms,
  showUnbind = !isPublicBeta(),
}: FooterProps) {
  const email = supportEmail();

  return (
    <footer className="bg-[#050506]">
      <div className="mx-auto w-full max-w-[1120px] border-x border-white/[0.08] px-5 py-10 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <a href="/" className="flex items-center gap-2.5 text-white transition-opacity hover:opacity-85">
            <BladeMark size={18} className="text-white" />
            <span className="font-mono text-[12px] font-semibold tracking-[0.14em]">EXSCIND</span>
            {locale === "zh-CN" ? (
              <span className="font-editorial text-[14px] italic text-zinc-500">剔刃</span>
            ) : null}
            <span className="rounded border border-white/10 bg-white/[0.03] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
              {APP_VERSION_TAG}
            </span>
          </a>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href="#guide" className="text-[13px] text-zinc-500 transition-colors hover:text-white">
              {copy.footer.guide}
            </a>
            <a href="#privacy" className="text-[13px] text-zinc-500 transition-colors hover:text-white">
              {copy.footer.privacy}
            </a>
            {onOpenTerms ? (
              <a
                href="/terms"
                onClick={(event) => {
                  event.preventDefault();
                  onOpenTerms();
                }}
                className="text-[13px] text-zinc-500 transition-colors hover:text-white"
              >
                {copy.footer.terms}
              </a>
            ) : (
              <a href="/terms" className="text-[13px] text-zinc-500 transition-colors hover:text-white">
                {copy.footer.terms}
              </a>
            )}
            {showUnbind ? (
              <>
                <button
                  type="button"
                  onClick={onUnbind}
                  className="text-[13px] text-zinc-500 transition-colors hover:text-white"
                >
                  {copy.footer.unbind}
                </button>
                {onRedeem ? (
                  <a
                    href="/#redeem"
                    onClick={(event) => {
                      event.preventDefault();
                      onRedeem();
                    }}
                    className="text-[13px] text-zinc-500 transition-colors hover:text-white"
                  >
                    {copy.footer.redeem}
                  </a>
                ) : (
                  <a href="/#redeem" className="text-[13px] text-zinc-500 transition-colors hover:text-white">
                    {copy.footer.redeem}
                  </a>
                )}
              </>
            ) : null}
            <a href={REPO_URL} className="text-[13px] text-zinc-500 transition-colors hover:text-white">
              {copy.footer.github}
            </a>
            {email ? (
              <a
                href={`mailto:${email}`}
                className="font-mono text-[12.5px] text-zinc-500 transition-colors hover:text-white"
              >
                {email}
              </a>
            ) : null}
            {onFeedback ? (
              <button
                type="button"
                onClick={onFeedback}
                className="text-[13px] text-zinc-500 transition-colors hover:text-white"
              >
                {copy.footer.contact}
              </button>
            ) : (
              <a
                href={`${REPO_URL}/issues`}
                className="text-[13px] text-zinc-500 transition-colors hover:text-white"
              >
                {copy.footer.contact}
              </a>
            )}
          </div>
        </div>
        <p className="mt-6 border-t border-white/[0.06] pt-5 text-[12px] leading-relaxed text-zinc-500">
          {copy.footer.disclaimer}
        </p>
      </div>
    </footer>
  );
}
