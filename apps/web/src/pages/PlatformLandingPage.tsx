import { ArrowRight, ArrowUpRight, ChevronRight } from "lucide-react";
import type { CopyLocale } from "@aegis/core";
import { DenoiseSandbox } from "../components/DenoiseSandbox";
import { Footer } from "../components/Footer";
import { InstallAction, installCtaLabel } from "../components/InstallAction";
import { Navbar } from "../components/Navbar";
import { PlatformSplitPreview } from "../components/PlatformSplitPreview";
import type { LandingCopy } from "../copy/landing";
import type { PlatformSeoPageCopy } from "../copy/enSeoPages";
import type { ClientDevice } from "../lib/device";
import { chromeStoreUrl, edgeStoreUrl } from "../lib/release";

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
  const chromeUrl = chromeStoreUrl();

  return (
    <div
      translate="no"
      data-theme="light"
      className="notranslate min-h-screen overflow-x-clip bg-white text-[#111318] selection:bg-teal-100 selection:text-teal-950"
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
        <section className="relative bg-white">
          <div className="mx-auto w-full max-w-[1160px] px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
            <nav aria-label={isEn ? "Breadcrumb" : "面包屑导航"} className="mb-6 flex items-center gap-2 font-mono text-[12px] text-slate-500">
              <a
                href={homeHref}
                onClick={(event) => {
                  event.preventDefault();
                  onNavigate(homeHref);
                }}
                className="transition-colors hover:text-[#111318]"
              >
                {isEn ? "Home" : "首页"}
              </a>
              <span aria-hidden="true">/</span>
              <span className="font-medium text-[#111318]">{page.platform}</span>
            </nav>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={chromeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 font-mono text-[12px] font-medium text-teal-800 ring-1 ring-teal-200/80 transition-colors hover:bg-teal-100/80"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-teal-500" aria-hidden="true" />
                <span>{copy.hero.chromeLiveBadge}</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href={edgeStoreUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-[12px] text-slate-700 transition-colors hover:border-slate-300 hover:text-[#111318]"
              >
                <span>{copy.hero.edgeLiveBadge}</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
              <span className="font-mono text-[12px] text-slate-500">{page.eyebrow}</span>
            </div>

            <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <h1 className="hero-title text-[#111318]">
                  <span>{page.h1Lead} </span>
                  <span className="font-editorial italic font-normal text-teal-700">
                    {page.h1Accent}
                  </span>
                </h1>
                <p className="mt-5 rounded-2xl border border-slate-200/80 bg-[#F7F8FA] p-5 text-[14.5px] leading-[1.75] text-slate-700">
                  {page.answerFirst}
                </p>
              </div>

              <div className="lg:col-span-5">
                <p className="text-[16px] leading-[1.75] text-slate-600">{page.subtitle}</p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <InstallAction
                    label={ctaLabel}
                    device={device}
                    onOpen={onOpenInstall}
                    className="btn-tactile inline-flex h-11 items-center justify-center rounded-full bg-[#111318] px-6 text-[13.5px] font-medium text-white hover:bg-[#272B36]"
                  />
                  <a
                    href={homeHref}
                    onClick={(event) => {
                      event.preventDefault();
                      onNavigate(homeHref);
                    }}
                    className="btn-tactile inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-5 text-[13.5px] font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-[#111318]"
                  >
                    <span>{isEn ? "Explore Focus Lock" : "了解全部 10 站与专注锁"}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
                <p className="mt-3 text-[12.5px] text-slate-500">{page.badge}</p>
              </div>
            </div>

            <div className="mt-12 sm:mt-14">
              {page.sandboxSite ? (
                <DenoiseSandbox copy={copy} locale={page.locale} initialSite={page.sandboxSite} />
              ) : (
                <div className="stage-horizon rounded-[26px] p-4 sm:p-7">
                  <PlatformSplitPreview page={page} />
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="bg-[#F7F8FA]">
          <div className="mx-auto w-full max-w-[1160px] px-5 py-16 sm:px-8 sm:py-20">
            <p className="font-mono text-[12px] font-medium uppercase tracking-[0.1em] text-teal-700">
              {page.tableEyebrow}
            </p>
            <h2 className="mt-2 text-[26px] font-semibold tracking-[-0.02em] text-[#111318] sm:text-[32px]">
              {page.tableHeading}
            </h2>

            <div className="lifted-card mt-8 overflow-x-auto rounded-[20px]">
              <table className="w-full min-w-[600px] border-collapse text-left text-[14px]">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-[#FAFBFD] font-mono text-[12px] uppercase tracking-[0.06em] text-slate-500">
                    <th className="px-5 py-3.5">{page.colZone}</th>
                    <th className="px-5 py-3.5 text-amber-700">{page.colDisappears}</th>
                    <th className="px-5 py-3.5 text-teal-700">{page.colStays}</th>
                  </tr>
                </thead>
                <tbody>
                  {page.surfaces.map((row) => (
                    <tr key={row.zone} className="border-t border-slate-100">
                      <td className="px-5 py-4 font-semibold text-[#111318]">{row.zone}</td>
                      <td className="px-5 py-4 text-slate-500">{row.disappears}</td>
                      <td className="px-5 py-4 text-slate-700">{row.stays}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="bg-white">
          <div className="mx-auto w-full max-w-[1160px] px-5 py-16 sm:px-8 sm:py-20">
            <p className="font-mono text-[12px] font-medium uppercase tracking-[0.1em] text-teal-700">
              {page.faqEyebrow}
            </p>
            <h2 className="mt-2 text-[26px] font-semibold tracking-[-0.02em] text-[#111318] sm:text-[32px]">
              {page.faqHeading}
            </h2>

            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {page.faqs.map((item) => (
                <article
                  key={item.question}
                  className="rounded-[22px] border border-slate-200/80 bg-[#F8FAFC] p-6"
                >
                  <h3 className="text-[16px] font-semibold text-[#111318]">{item.question}</h3>
                  <p className="mt-2.5 text-[14px] leading-[1.75] text-slate-600">{item.answer}</p>
                </article>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-slate-200/80 pt-6">
              <span className="font-mono text-[12px] text-slate-500">{page.relatedLabel}:</span>
              {page.related.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigate(item.href);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[13px] font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-[#111318]"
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
