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
      data-theme="dark"
      className="notranslate min-h-screen overflow-x-hidden bg-[#050506] text-[#F4F4F5] selection:bg-white/20 selection:text-white"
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
        <section className="relative border-b border-white/[0.08] bg-[#050506]">
          <div className="mx-auto w-full max-w-[1120px] border-x border-white/[0.08] px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
            <nav aria-label={isEn ? "Breadcrumb" : "面包屑导航"} className="mb-6 flex items-center gap-2 font-mono text-[12px] text-zinc-400">
              <a
                href={homeHref}
                onClick={(event) => {
                  event.preventDefault();
                  onNavigate(homeHref);
                }}
                className="transition-colors hover:text-white"
              >
                {isEn ? "Home" : "首页"}
              </a>
              <span aria-hidden="true">/</span>
              <span className="text-zinc-200">{page.platform}</span>
            </nav>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={chromeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-[12px] text-emerald-300 transition-colors hover:border-emerald-400/60 hover:text-emerald-200"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                <span>{copy.hero.chromeLiveBadge}</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href={edgeStoreUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 font-mono text-[12px] text-zinc-200 transition-colors hover:border-white/35 hover:text-white"
              >
                <span>{copy.hero.edgeLiveBadge}</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
              <span className="font-mono text-[12px] text-zinc-400">{page.eyebrow}</span>
            </div>

            <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <h1 className="hero-title text-white">
                  <span>{page.h1Lead} </span>
                  <span className="font-editorial italic font-normal text-white">
                    {page.h1Accent}
                  </span>
                </h1>
                <p className="mt-5 rounded-xl border border-white/[0.08] bg-[#0B0B0E] p-4 text-[14.5px] leading-[1.7] text-zinc-300">
                  {page.answerFirst}
                </p>
              </div>

              <div className="lg:col-span-5">
                <p className="text-[16px] leading-[1.7] text-zinc-400">{page.subtitle}</p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <InstallAction
                    label={ctaLabel}
                    device={device}
                    onOpen={onOpenInstall}
                    className="btn-tactile inline-flex h-11 items-center justify-center rounded-full bg-white px-6 text-[13.5px] font-medium text-black hover:bg-zinc-200"
                  />
                  <a
                    href={homeHref}
                    onClick={(event) => {
                      event.preventDefault();
                      onNavigate(homeHref);
                    }}
                    className="btn-tactile inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-white/15 bg-[#0A0A0C] px-5 text-[13.5px] font-medium text-zinc-200 hover:border-white/35 hover:text-white"
                  >
                    <span>{isEn ? "Explore Focus Lock" : "了解全部 10 站与专注锁"}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
                <p className="mt-3 text-[12.5px] text-zinc-400">{page.badge}</p>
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

        <section className="border-b border-white/[0.08] bg-[#050506]">
          <div className="mx-auto w-full max-w-[1120px] border-x border-white/[0.08] px-5 py-16 sm:px-8">
            <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-zinc-400">
              {page.tableEyebrow}
            </p>
            <h2 className="mt-2 text-[28px] font-medium tracking-[-0.02em] text-white sm:text-[32px]">
              {page.tableHeading}
            </h2>

            <div className="mt-8 overflow-x-auto rounded-xl border border-white/[0.08] bg-[#0B0B0E]">
              <table className="w-full min-w-[600px] border-collapse text-left text-[14px]">
                <thead>
                  <tr className="border-b border-white/[0.08] font-mono text-[12px] uppercase tracking-[0.06em] text-zinc-400">
                    <th className="px-5 py-3.5">{page.colZone}</th>
                    <th className="px-5 py-3.5 text-amber-300/90">{page.colDisappears}</th>
                    <th className="px-5 py-3.5 text-emerald-300/90">{page.colStays}</th>
                  </tr>
                </thead>
                <tbody>
                  {page.surfaces.map((row) => (
                    <tr key={row.zone} className="border-t border-white/[0.06]">
                      <td className="px-5 py-4 font-medium text-white">{row.zone}</td>
                      <td className="px-5 py-4 text-zinc-400">{row.disappears}</td>
                      <td className="px-5 py-4 text-zinc-200">{row.stays}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="border-b border-white/[0.08] bg-[#050506]">
          <div className="mx-auto w-full max-w-[1120px] border-x border-white/[0.08] px-5 py-16 sm:px-8">
            <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-zinc-400">
              {page.faqEyebrow}
            </p>
            <h2 className="mt-2 text-[28px] font-medium tracking-[-0.02em] text-white sm:text-[32px]">
              {page.faqHeading}
            </h2>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {page.faqs.map((item) => (
                <article
                  key={item.question}
                  className="rounded-xl border border-white/[0.08] bg-[#0B0B0E] p-6"
                >
                  <h3 className="text-[16px] font-medium text-white">{item.question}</h3>
                  <p className="mt-2.5 text-[14px] leading-[1.7] text-zinc-400">{item.answer}</p>
                </article>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-white/[0.08] pt-6">
              <span className="font-mono text-[12px] text-zinc-400">{page.relatedLabel}:</span>
              {page.related.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigate(item.href);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-[#0B0B0E] px-3.5 py-1.5 text-[13px] text-zinc-200 transition-colors hover:border-white/30 hover:text-white"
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
        onUnbind={onUnbind}
        onRedeem={onRedeem}
        onFeedback={onOpenFeedback}
        onNavigate={onNavigate}
        showUnbind={showUnbind}
      />
    </div>
  );
}
