import { ChevronRight } from "lucide-react";
import type { CopyLocale } from "@aegis/core";
import { Footer } from "../components/Footer";
import { InstallAction, installCtaLabel } from "../components/InstallAction";
import { Navbar } from "../components/Navbar";
import type { DocsPageCopy } from "../copy/docsPages";
import type { LandingCopy } from "../copy/landing";
import type { ClientDevice } from "../lib/device";

export interface DocsHubPageProps {
  readonly page: DocsPageCopy;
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

export function DocsHubPage({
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
}: DocsHubPageProps) {
  const isEn = page.locale === "en-US";
  const homeHref = isEn ? "/en/" : "/";
  const ctaLabel = installCtaLabel(copy, device, false);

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

      <main className="border-b border-white/[0.08] bg-[#050506]">
        <div className="mx-auto w-full max-w-[1120px] border-x border-white/[0.08] px-5 py-12 sm:px-8 sm:py-16">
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
            <span className="text-zinc-200">
              {page.docsKind === "docs" ? (isEn ? "Docs" : "使用手册") : isEn ? "Changelog" : "更新日志"}
            </span>
          </nav>

          <p className="font-mono text-[12px] text-zinc-400">
            {page.eyebrow} · {page.updatedAt}
          </p>
          <h1 className="hero-title mt-3 max-w-[820px] text-white">{page.h1}</h1>
          <p className="mt-4 max-w-[780px] text-[16px] leading-[1.7] text-zinc-300">{page.lead}</p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <InstallAction
              label={ctaLabel}
              device={device}
              onOpen={onOpenInstall}
              className="btn-tactile inline-flex h-10 items-center justify-center rounded-full bg-white px-5 text-[13px] font-medium text-black hover:bg-zinc-200"
            />
            <div className="flex flex-wrap gap-2">
              {page.sections.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="rounded-full border border-white/10 bg-[#0B0B0E] px-3 py-1 font-mono text-[12px] text-zinc-300 transition-colors hover:border-white/30 hover:text-white"
                >
                  {section.heading}
                </a>
              ))}
            </div>
          </div>

          <div className="mt-10 space-y-5">
            {page.sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="rounded-xl border border-white/[0.08] bg-[#0B0B0E] p-6 sm:p-7"
              >
                <h2 className="text-[19px] font-medium text-white">{section.heading}</h2>
                <div className="mt-3 space-y-3 text-[14.5px] leading-[1.75] text-zinc-300">
                  {section.body.map((para) => (
                    <p key={para}>{para}</p>
                  ))}
                </div>
                {section.bullets ? (
                  <ul className="mt-4 space-y-2 border-t border-white/[0.06] pt-4 text-[14px] leading-[1.7] text-zinc-300">
                    {section.bullets.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-white/[0.08] pt-6">
            <span className="font-mono text-[12px] text-zinc-400">
              {isEn ? "Related:" : "继续了解:"}
            </span>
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
