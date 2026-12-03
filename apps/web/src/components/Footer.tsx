import type { CopyLocale } from "@aegis/core";
import { SUPPORT_EMAIL, type LandingCopy } from "../copy/landing";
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
  const isEn = locale === "en-US";
  const homeHref = isEn ? "/en/" : "/";
  const privacyHref = isEn ? "/en/privacy/" : "/privacy/";
  const termsHref = isEn ? "/en/terms/" : "/terms/";
  const changelogHref = isEn ? "/en/changelog/" : "/changelog/";
  const prefix = isEn ? "/en/" : "/";
  const footerGuideSpec = isEn
    ? "youtube:YouTube,x:X,reddit:Reddit,compare:Compare,docs:Docs"
    : "bilibili:B站,zhihu:知乎,xiaohongshu:小红书,douyin:抖音,compare:对比,docs:手册";
  const footerGuides = footerGuideSpec.split(",").map((pair) => {
    const [slug, label] = pair.split(":");
    return [`${prefix}${slug}/`, label] as const;
  });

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
            <span className="font-mono text-[12px] font-semibold tracking-[0.14em]">EXSCIND FOCUS</span>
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
            <a
              href={changelogHref}
              onClick={(event) => {
                if (!onNavigate) return;
                event.preventDefault();
                onNavigate(changelogHref);
              }}
              className="text-[13px] text-zinc-400 transition-colors hover:text-white"
            >
              {copy.footer.changelog}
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
                href={`mailto:${email}`}
                className="text-[13px] text-zinc-400 transition-colors hover:text-white"
              >
                {copy.footer.contact}
              </a>
            )}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-white/[0.06] pt-4 text-[12.5px] text-zinc-400">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="font-mono text-[11.5px] text-zinc-500">
              {isEn ? "Guides:" : "指南:"}
            </span>
            {footerGuides.map(([href, text]) => (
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
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="font-mono text-[11.5px] text-zinc-500">
              {isEn ? "Exscind Suite:" : "Exscind 产品线:"}
            </span>
            <a
              href={homeHref}
              onClick={(event) => {
                if (!onNavigate) return;
                event.preventDefault();
                onNavigate(homeHref);
              }}
              className="text-zinc-200 transition-colors hover:text-white"
            >
              {isEn ? "Focus" : "Focus 剔刃"}
            </a>
            <span aria-hidden="true" className="text-zinc-600">·</span>
            <a
              href="https://exscind.tech/"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-white"
            >
              LineSheet &amp; Catalog (exscind.tech) ↗
            </a>
          </div>
        </div>
        <p className="mt-6 border-t border-white/[0.06] pt-5 text-[12.5px] leading-relaxed text-zinc-400">
          {copy.footer.disclaimer}
        </p>
      </div>
    </footer>
  );
}
