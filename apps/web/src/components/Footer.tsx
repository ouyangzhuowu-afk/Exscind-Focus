import type { CopyLocale } from "@aegis/core";
import { REPO_URL, SUPPORT_EMAIL, type LandingCopy } from "../copy/landing";
import { isPublicBeta, supportEmail } from "../lib/release";
import { BladeMark } from "./BladeMark";

interface FooterProps {
  readonly copy: LandingCopy;
  readonly locale?: CopyLocale;
  readonly onUnbind: () => void;
  readonly onRedeem?: () => void;
  readonly onFeedback?: () => void;
  readonly onNavigate?: (pathname: string) => void;
  readonly showUnbind?: boolean;
}

export function Footer({
  copy,
  locale = "zh-CN",
  onUnbind,
  onRedeem,
  onFeedback,
  onNavigate,
  showUnbind = !isPublicBeta(),
}: FooterProps) {
  const email = supportEmail() ?? SUPPORT_EMAIL;
  const homeHref = locale === "en-US" ? "/en/" : "/";
  const privacyHref = locale === "en-US" ? "/en/privacy" : "/privacy";
  const termsHref = locale === "en-US" ? "/en/terms" : "/terms";

  return (
    <footer className="bg-[#050506]">
      <div className="mx-auto w-full max-w-[1120px] border-x border-white/[0.08] px-5 py-10 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <a
            href={homeHref}
            onClick={(event) => {
              if (!onNavigate) return;
              event.preventDefault();
              onNavigate(homeHref);
            }}
            className="flex items-center gap-2.5 text-white transition-opacity hover:opacity-85"
          >
            <BladeMark size={18} className="text-white" />
            <span className="font-mono text-[12px] font-semibold tracking-[0.14em]">EXSCIND</span>
            {locale === "zh-CN" ? (
              <span className="text-[14px] font-medium text-zinc-400">剔刃</span>
            ) : null}
          </a>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a
              href={privacyHref}
              onClick={(event) => {
                if (!onNavigate) return;
                event.preventDefault();
                onNavigate(privacyHref);
              }}
              className="text-[13px] text-zinc-400 transition-colors hover:text-white"
            >
              {copy.footer.privacy}
            </a>
            <a
              href={termsHref}
              onClick={(event) => {
                if (!onNavigate) return;
                event.preventDefault();
                onNavigate(termsHref);
              }}
              className="text-[13px] text-zinc-400 transition-colors hover:text-white"
            >
              {copy.footer.terms}
            </a>
            {showUnbind ? (
              <>
                <button
                  type="button"
                  onClick={onUnbind}
                  className="text-[13px] text-zinc-400 transition-colors hover:text-white"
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
                    className="text-[13px] text-zinc-400 transition-colors hover:text-white"
                  >
                    {copy.footer.redeem}
                  </a>
                ) : (
                  <a href="/#redeem" className="text-[13px] text-zinc-400 transition-colors hover:text-white">
                    {copy.footer.redeem}
                  </a>
                )}
              </>
            ) : null}
            <a href={REPO_URL} className="text-[13px] text-zinc-400 transition-colors hover:text-white">
              {copy.footer.github}
            </a>
            <a
              href={`mailto:${email}`}
              className="font-mono text-[12.5px] text-zinc-400 transition-colors hover:text-white"
            >
              {email}
            </a>
            {onFeedback ? (
              <button
                type="button"
                onClick={onFeedback}
                className="text-[13px] text-zinc-400 transition-colors hover:text-white"
              >
                {copy.footer.contact}
              </button>
            ) : (
              <a
                href={`${REPO_URL}/issues`}
                className="text-[13px] text-zinc-400 transition-colors hover:text-white"
              >
                {copy.footer.contact}
              </a>
            )}
          </div>
        </div>
        {locale === "en-US" ? (
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.06] pt-4 text-[12.5px] text-zinc-400">
            <span className="font-mono text-[11.5px] text-zinc-500">Guides:</span>
            {(
              [
                ["/en/youtube/", "YouTube Focus Mode"],
                ["/en/x/", "X Clean Feed"],
                ["/en/reddit/", "Reddit Calm Mode"],
              ] as const
            ).map(([href, text]) => (
              <a
                key={href}
                href={href}
                onClick={(event) => {
                  if (!onNavigate) return;
                  event.preventDefault();
                  onNavigate(href);
                }}
                className="transition-colors hover:text-white"
              >
                {text}
              </a>
            ))}
          </div>
        ) : null}
        <p className="mt-6 border-t border-white/[0.06] pt-5 text-[12.5px] leading-relaxed text-zinc-400">
          {copy.footer.disclaimer}
        </p>
      </div>
    </footer>
  );
}
