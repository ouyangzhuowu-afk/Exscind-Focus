import type { CopyLocale } from "@aegis/core";
import { SUPPORT_EMAIL, type LandingCopy } from "../copy/landing";
import type { ClientDevice } from "../lib/device";
import { chromeStoreUrl, edgeStoreUrl, isPublicBeta, supportEmail } from "../lib/release";
import { BladeMark } from "./BladeMark";
import { InstallAction } from "./InstallAction";
import { FadeUp } from "./MotionPrimitives";

interface FooterProps {
  readonly copy: LandingCopy;
  readonly locale?: CopyLocale;
  readonly device?: ClientDevice;
  readonly showClosingCta?: boolean;
  readonly onOpenInstall?: () => void;
  readonly onUnbind: () => void;
  readonly onRedeem?: () => void;
  readonly onFeedback?: () => void;
  readonly onNavigate?: (pathname: string) => void;
  readonly showUnbind?: boolean;
}

export function Footer({
  copy,
  locale = "zh-CN",
  device = "desktop",
  showClosingCta = false,
  onOpenInstall,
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

  const closingCtaLabel = isEn ? "Get Exscind Focus Free" : "免费获取 Exscind Focus";

  return (
    <div className="airy-dark-band">
      {showClosingCta && onOpenInstall ? (
        <section className="airy-closing-spotlight border-b border-white/[0.08]">
          <FadeUp className="mx-auto w-full max-w-[900px] px-5 py-24 text-center sm:px-8 sm:py-32">
            <h2 className="text-[32px] font-medium leading-[1.2] tracking-[-0.025em] text-white sm:text-[48px]">
              {isEn ? "Take back a calmer browser." : "还自己一个安静的浏览器。"}
            </h2>
            <div className="mt-9 flex justify-center">
              <InstallAction
                label={closingCtaLabel}
                device={device}
                onOpen={onOpenInstall}
                className="btn-tactile inline-flex h-[52px] items-center justify-center rounded-full bg-white px-8 text-[15px] font-medium text-[#09090D] shadow-[0_16px_40px_-10px_rgba(129,140,248,0.42),inset_0_1px_0_rgba(255,255,255,1)] hover:bg-neutral-100"
              />
            </div>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[13px] text-neutral-400">
              <a
                href={chromeStoreUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-white"
              >
                Chrome
              </a>
              <span aria-hidden="true" className="text-neutral-700">·</span>
              <a
                href={edgeStoreUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-white"
              >
                Edge
              </a>
              <span aria-hidden="true" className="text-neutral-700">·</span>
              <span>{isEn ? "10 Platforms" : "10 大平台"}</span>
              <span aria-hidden="true" className="text-neutral-700">·</span>
              <span>{isEn ? "100% Local Privacy" : "100% 本地隐私"}</span>
            </div>
          </FadeUp>
        </section>
      ) : null}

      <footer className="airy-dark-band">
        <div className="mx-auto w-full max-w-[1160px] px-5 py-11 sm:px-8">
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
                <span className="text-[14px] font-medium text-slate-400">剔刃</span>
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
                className="text-[13px] text-slate-400 transition-colors hover:text-white"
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
                className="text-[13px] text-slate-400 transition-colors hover:text-white"
              >
                {copy.footer.terms}
              </a>
              {showUnbind ? (
                <>
                  <button
                    type="button"
                    onClick={onUnbind}
                    className="text-[13px] text-slate-400 transition-colors hover:text-white"
                  >
                    {copy.footer.unbind}
                  </button>
                  {onRedeem ? (
                    <a
                      href={`${homeHref}#redeem`}
                      onClick={(event) => {
                        event.preventDefault();
                        onRedeem();
                      }}
                      className="text-[13px] text-slate-400 transition-colors hover:text-white"
                    >
                      {copy.footer.redeem}
                    </a>
                  ) : (
                    <a href={`${homeHref}#redeem`} className="text-[13px] text-slate-400 transition-colors hover:text-white">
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
                className="text-[13px] text-slate-400 transition-colors hover:text-white"
              >
                {copy.footer.changelog}
              </a>
              <a
                href={`mailto:${email}`}
                className="font-mono text-[12.5px] text-slate-400 transition-colors hover:text-white"
              >
                {email}
              </a>
              {onFeedback ? (
                <button
                  type="button"
                  onClick={onFeedback}
                  className="text-[13px] text-slate-400 transition-colors hover:text-white"
                >
                  {copy.footer.contact}
                </button>
              ) : (
                <a
                  href={`mailto:${email}`}
                  className="text-[13px] text-slate-400 transition-colors hover:text-white"
                >
                  {copy.footer.contact}
                </a>
              )}
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-white/[0.08] pt-5 text-[12.5px] text-slate-400">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="font-mono text-[11.5px] text-slate-500">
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
              <span className="font-mono text-[11.5px] text-slate-500">
                {isEn ? "Exscind Suite:" : "Exscind 产品线:"}
              </span>
              <a
                href={homeHref}
                onClick={(event) => {
                  if (!onNavigate) return;
                  event.preventDefault();
                  onNavigate(homeHref);
                }}
                className="text-slate-200 transition-colors hover:text-white"
              >
                {isEn ? "Focus" : "Focus 剔刃"}
              </a>
              <span aria-hidden="true" className="text-slate-600">·</span>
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
          <p className="mt-6 border-t border-white/[0.08] pt-5 text-[12.5px] leading-relaxed text-slate-400">
            {copy.footer.disclaimer}
          </p>
        </div>
      </footer>
    </div>
  );
}
