import type { CopyLocale } from "@aegis/core";
import { SUPPORT_EMAIL, type LandingCopy } from "../copy/landing";
import type { ClientDevice } from "../lib/device";
import { chromeStoreUrl, edgeStoreUrl, isPublicBeta, supportEmail } from "../lib/release";
import { BladeMark } from "./BladeMark";
import { ChromeMark, EdgeMark } from "./BrowserIcons";
import { InstallAction } from "./InstallAction";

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
    <div className="ink-band-dark">
      {/* Close on the download beside one last real capture — draw fbb6ce */}
      {showClosingCta && onOpenInstall ? (
        <section className="border-b border-[var(--color-ink-band-rule)] py-20 sm:py-24">
          <div className="ink-container grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <h2 className="text-3xl font-bold leading-tight text-paper sm:text-5xl">
                {isEn ? "Take back a calmer browser." : "还自己一个安静的浏览器。"}
              </h2>
              <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-[var(--color-ink-band-muted)]">
                {isEn
                  ? "Install once in Chrome or Edge. Home feeds disappear before frame one while your search and subscriptions stay ready."
                  : "在 Chrome 或 Edge 安装一次，打开常用网站时首页推荐流零闪屏收起，搜索框和关注收藏随时可用。"}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <InstallAction
                  label={closingCtaLabel}
                  device={device}
                  onOpen={onOpenInstall}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control bg-paper px-6 py-3 text-base font-semibold text-ink no-underline transition-colors hover:bg-paper-3 active:translate-y-px"
                />
                <a
                  href={device === "edge" ? chromeStoreUrl() : edgeStoreUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-control border border-[var(--color-ink-band-rule)] px-5 py-3 text-base font-semibold text-paper no-underline transition-colors hover:border-paper active:translate-y-px"
                >
                  {device === "edge" ? <ChromeMark size={17} /> : <EdgeMark size={17} />}
                  <span>
                    {device === "edge"
                      ? isEn
                        ? "Chrome Web Store"
                        : "Chrome 商店安装"
                      : isEn
                        ? "Edge Add-ons"
                        : "Edge 商店安装"}
                  </span>
                </a>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-6">
              <div className="overflow-hidden rounded-card border border-[var(--color-ink-band-rule)]">
                <img
                  src={isEn ? "/demos/youtube-after.webp" : "/demos/bilibili-after.webp"}
                  alt={
                    isEn
                      ? "Real Chrome capture of YouTube watch page with Exscind Focus enabled"
                      : "真实 Chrome 运行 Exscind Focus 净化后的 B 站首页实拍"
                  }
                  width={1600}
                  height={925}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[1600/925] w-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Quiet Ink Colophon Footer — sentence case, untracked, no tracked uppercase */}
      <footer>
        <div className="ink-container py-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <a
              href={homeHref}
              onClick={(event) => {
                if (!onNavigate) return;
                event.preventDefault();
                onNavigate(homeHref);
              }}
              className="flex items-center gap-2.5 text-paper no-underline transition-opacity hover:opacity-80"
            >
              <BladeMark size={18} className="text-paper" />
              <span className="text-base font-bold text-paper">Exscind Focus</span>
              {locale === "zh-CN" ? (
                <span className="text-sm font-normal text-[var(--color-ink-band-muted)]">剔刃</span>
              ) : null}
            </a>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[var(--color-ink-band-muted)]">
              <a
                href={privacyHref}
                onClick={(event) => {
                  if (!onNavigate) return;
                  event.preventDefault();
                  onNavigate(privacyHref);
                }}
                className="font-normal no-underline hover:text-paper"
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
                className="font-normal no-underline hover:text-paper"
              >
                {copy.footer.terms}
              </a>
              {showUnbind ? (
                <>
                  <button
                    type="button"
                    onClick={onUnbind}
                    className="font-normal hover:text-paper"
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
                      className="font-normal no-underline hover:text-paper"
                    >
                      {copy.footer.redeem}
                    </a>
                  ) : (
                    <a
                      href={`${homeHref}#redeem`}
                      className="font-normal no-underline hover:text-paper"
                    >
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
                className="font-normal no-underline hover:text-paper"
              >
                {copy.footer.changelog}
              </a>
              <a
                href={`mailto:${email}`}
                className="font-normal no-underline hover:text-paper"
              >
                {email}
              </a>
              {onFeedback ? (
                <button
                  type="button"
                  onClick={onFeedback}
                  className="font-normal hover:text-paper"
                >
                  {copy.footer.contact}
                </button>
              ) : (
                <a
                  href={`mailto:${email}`}
                  className="font-normal no-underline hover:text-paper"
                >
                  {copy.footer.contact}
                </a>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-[var(--color-ink-band-rule)] pt-5 text-sm text-[var(--color-ink-band-muted)]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="text-xs text-[var(--color-ink-band-muted)]">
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
                  className="font-normal no-underline hover:text-paper"
                >
                  {text}
                </a>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-xs text-[var(--color-ink-band-muted)]">
                {isEn ? "Exscind Suite:" : "Exscind 产品线:"}
              </span>
              <a
                href={homeHref}
                onClick={(event) => {
                  if (!onNavigate) return;
                  event.preventDefault();
                  onNavigate(homeHref);
                }}
                className="font-normal text-paper no-underline hover:underline"
              >
                {isEn ? "Focus" : "Focus 剔刃"}
              </a>
              <a
                href="https://exscind.tech/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-normal no-underline hover:text-paper"
              >
                LineSheet &amp; Catalog (exscind.tech)
              </a>
            </div>
          </div>

          <p className="mt-6 border-t border-[var(--color-ink-band-rule)] pt-5 text-xs leading-relaxed text-[var(--color-ink-band-muted)]">
            {copy.footer.disclaimer}
          </p>
        </div>
      </footer>
    </div>
  );
}
