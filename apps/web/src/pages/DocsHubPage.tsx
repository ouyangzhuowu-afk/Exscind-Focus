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

      <main className="bg-white">
        <div className="mx-auto w-full max-w-[1160px] px-5 py-12 sm:px-8 sm:py-16">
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
            <span className="font-medium text-[#111318]">
              {page.docsKind === "docs" ? (isEn ? "Docs" : "使用手册") : isEn ? "Changelog" : "更新日志"}
            </span>
          </nav>

          <p className="font-mono text-[12px] font-medium text-teal-700">
            {page.eyebrow} · {page.updatedAt}
          </p>
          <h1 className="hero-title mt-3 max-w-[840px] text-[#111318]">{page.h1}</h1>
          <p className="mt-4 max-w-[780px] text-[16px] leading-[1.75] text-slate-600">{page.lead}</p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <InstallAction
              label={ctaLabel}
              device={device}
              onOpen={onOpenInstall}
              className="btn-tactile inline-flex h-10 items-center justify-center rounded-full bg-[#111318] px-5 text-[13px] font-medium text-white hover:bg-[#272B36]"
            />
            <div className="flex flex-wrap gap-2">
              {page.sections.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="rounded-full border border-slate-200 bg-[#F8FAFC] px-3 py-1 font-mono text-[12px] text-slate-700 transition-colors hover:border-slate-300 hover:bg-white hover:text-[#111318]"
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
                className="rounded-[22px] border border-slate-200/80 bg-[#F8FAFC] p-6 sm:p-7"
              >
                <h2 className="text-[19px] font-semibold text-[#111318]">{section.heading}</h2>
                <div className="mt-3 space-y-3 text-[14.5px] leading-[1.75] text-slate-700">
                  {section.body.map((para) => (
                    <p key={para}>{para}</p>
                  ))}
                </div>
                {section.bullets ? (
                  <ul className="mt-4 space-y-2 border-t border-slate-200/80 pt-4 text-[14px] leading-[1.7] text-slate-700">
                    {section.bullets.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-slate-200/80 pt-6">
            <span className="font-mono text-[12px] text-slate-500">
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
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[13px] font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-[#111318]"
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
