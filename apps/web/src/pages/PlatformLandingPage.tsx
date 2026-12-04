import { ArrowRight, ChevronRight } from "lucide-react";
import type { CopyLocale } from "@aegis/core";
import { DenoiseSandbox } from "../components/DenoiseSandbox";
import { Footer } from "../components/Footer";
import {
  InstallAction,
  SecondaryBrowserAction,
  installCtaLabel,
} from "../components/InstallAction";
import { Navbar } from "../components/Navbar";
import { PlatformSplitPreview } from "../components/PlatformSplitPreview";
import type { LandingCopy } from "../copy/landing";
import type { PlatformSeoPageCopy } from "../copy/enSeoPages";
import type { ClientDevice } from "../lib/device";

export interface PlatformLandingPageProps {
  readonly page: PlatformSeoPageCopy;
  readonly copy: LandingCopy;
  readonly device: ClientDevice;
  readonly onLocale: (locale: CopyLocale) => void;
  readonly onOpenInstall: () => void;
  readonly onOpenFeedback: () => void;
  readonly onUnbind: () => void;
  readonly onRedeem: () => void;
  readonly onNavigate: (pathname: string) => void;
  readonly showUnbind: boolean;
}

export function PlatformLandingPage({
  page,
  copy,
  device,
  onLocale,
  onOpenInstall,
  onOpenFeedback,
  onUnbind,
  onRedeem,
  onNavigate,
  showUnbind,
}: PlatformLandingPageProps) {
  const ctaLabel = installCtaLabel(copy, device, false);
  const isEn = page.locale === "en-US";
  const homeHref = isEn ? "/en/" : "/";

  return (
    <div
      translate="no"
      data-theme="light"
      className="notranslate min-h-screen overflow-x-clip bg-paper text-ink"
    >
      <Navbar
        copy={copy}
        locale={page.locale}
        device={device}
        onLocale={onLocale}
        onOpenInstall={onOpenInstall}
        onOpenFeedback={onOpenFeedback}
        minimal
        onGoHome={() => onNavigate(homeHref)}
      />

      <main>
        <section className="bg-paper">
          <div className="ink-container pb-16 pt-10 sm:pt-14">
            <nav
              aria-label={isEn ? "Breadcrumb" : "面包屑导航"}
              className="mb-6 flex items-center gap-2 font-mono text-xs text-muted"
            >
              <a
                href={homeHref}
                onClick={(event) => {
                  event.preventDefault();
                  onNavigate(homeHref);
                }}
                className="no-underline transition-colors hover:text-ink"
              >
                {isEn ? "Home" : "首页"}
              </a>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-ink">{page.platform}</span>
            </nav>

            <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <h1 className="ink-display text-ink">
                  {page.h1Lead} {page.h1Accent}
                </h1>
                <p className="ink-well mt-5 p-5 text-sm leading-relaxed text-ink-2">
                  {page.answerFirst}
                </p>
              </div>

              <div className="lg:col-span-5">
                <p className="text-base leading-relaxed text-ink-2">{page.subtitle}</p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <InstallAction
                    label={ctaLabel}
                    device={device}
                    onOpen={onOpenInstall}
                    className="ink-btn ink-btn--primary no-underline"
                  />
                  <SecondaryBrowserAction
                    locale={page.locale}
                    device={device}
                    className="ink-btn no-underline"
                  />
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
                  <span>{page.badge}</span>
                  <a
                    href={homeHref}
                    onClick={(event) => {
                      event.preventDefault();
                      onNavigate(homeHref);
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-ink underline decoration-rule underline-offset-4 hover:decoration-accent"
                  >
                    <span>{isEn ? "Explore Focus Lock" : "了解全部 10 站与专注锁"}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-12 sm:mt-14">
              {page.sandboxSite ? (
                <DenoiseSandbox copy={copy} locale={page.locale} initialSite={page.sandboxSite} />
              ) : (
                <PlatformSplitPreview page={page} />
              )}
            </div>
          </div>
        </section>

        <section className="border-t border-rule bg-paper-2">
          <div className="ink-container py-16 sm:py-20">
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">{page.tableHeading}</h2>
            <p className="mt-2 font-mono text-xs text-muted">{page.tableEyebrow}</p>

            <div className="ink-frame mt-8 overflow-x-auto bg-paper">
              <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-ink bg-paper-2 text-xs font-semibold text-muted">
                    <th className="px-5 py-3.5">{page.colZone}</th>
                    <th className="px-5 py-3.5 text-danger">{page.colDisappears}</th>
                    <th className="px-5 py-3.5 text-accent">{page.colStays}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {page.surfaces.map((row) => (
                    <tr key={row.zone}>
                      <td className="px-5 py-4 font-bold text-ink">{row.zone}</td>
                      <td className="px-5 py-4 text-muted">{row.disappears}</td>
                      <td className="px-5 py-4 text-ink">{row.stays}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="border-t border-rule bg-paper">
          <div className="ink-container py-16 sm:py-20">
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">{page.faqHeading}</h2>
            <p className="mt-2 font-mono text-xs text-muted">{page.faqEyebrow}</p>

            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {page.faqs.map((item) => (
                <article key={item.question} className="ink-well p-6">
                  <h3 className="text-base font-bold text-ink">{item.question}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-2">{item.answer}</p>
                </article>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-rule pt-6">
              <span className="font-mono text-xs text-muted">{page.relatedLabel}:</span>
              {page.related.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigate(item.href);
                  }}
                  className="inline-flex items-center gap-1 rounded-control border border-rule bg-paper-2 px-3.5 py-1.5 text-sm font-semibold text-ink no-underline transition-colors hover:border-ink active:translate-y-px"
                >
                  <span>{item.label}</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer
        copy={copy}
        locale={page.locale}
        device={device}
        onUnbind={onUnbind}
        onRedeem={onRedeem}
        onFeedback={onOpenFeedback}
        onNavigate={onNavigate}
        showUnbind={showUnbind}
      />
    </div>
  );
}
