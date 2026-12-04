import type { CopyLocale } from "@aegis/core";
import type { LandingCopy } from "../copy/landing";
import type { ClientDevice } from "../lib/device";
import { chromeStoreUrl, edgeStoreUrl } from "../lib/release";
import { DenoiseSandbox } from "./DenoiseSandbox";
import { InstallAction, installCtaLabel } from "./InstallAction";
import { PlatformShelf } from "./PlatformShelf";
import { RealWalkthroughs } from "./RealWalkthroughs";

interface HeroProps {
  readonly copy: LandingCopy;
  readonly locale: CopyLocale;
  readonly device: ClientDevice;
  readonly onOpenInstall: () => void;
}

export function Hero({ copy, locale, device, onOpenInstall }: HeroProps) {
  const isZh = locale === "zh-CN";
  const ctaLabel = installCtaLabel(copy, device, false);

  return (
    <>
      <section className="bg-paper">
        <div className="ink-container py-12 sm:py-16 lg:py-20">
          {/* Hallmark Stage Hero: left 5 columns copy & primary action, right 7 columns real Chrome capture */}
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="min-w-0 lg:col-span-5">
              <h1 className="ink-display text-ink">
                {isZh ? copy.hero.titleLead : `${copy.hero.titleLead} ${copy.hero.titleAccent}`}
              </h1>

              <p className="mt-5 max-w-[44ch] text-lg leading-relaxed text-ink-2">
                {copy.hero.subtitle}
              </p>

              <div id="install" className="mt-8 flex flex-wrap items-center gap-3">
                <InstallAction
                  label={ctaLabel}
                  device={device}
                  onOpen={onOpenInstall}
                  className="ink-btn ink-btn--primary no-underline"
                />
                <a
                  href="#walkthroughs"
                  className="ink-btn no-underline"
                >
                  {isZh ? "看实机录屏" : "Watch real clips"}
                </a>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-muted">
                {copy.hero.trustLine}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-rule pt-5 text-sm text-muted">
                <a
                  href={chromeStoreUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-ink underline decoration-rule underline-offset-4 hover:decoration-accent"
                >
                  Chrome Web Store
                </a>
                <a
                  href={edgeStoreUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-ink underline decoration-rule underline-offset-4 hover:decoration-accent"
                >
                  Microsoft Edge Add-ons
                </a>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-7">
              <DenoiseSandbox copy={copy} locale={locale} />
            </div>
          </div>
        </div>
      </section>

      <RealWalkthroughs locale={locale} />
      <PlatformShelf locale={locale} />
    </>
  );
}
