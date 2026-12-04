import { ChevronRight } from "lucide-react";
import type { CopyLocale } from "@aegis/core";
import { Footer } from "../components/Footer";
import {
  InstallAction,
  SecondaryBrowserAction,
  installCtaLabel,
} from "../components/InstallAction";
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

      <main className="bg-paper">
        <div className="ink-container py-12 sm:py-16">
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
            <span className="font-semibold text-ink">
              {page.docsKind === "docs" ? (isEn ? "Docs" : "使用手册") : isEn ? "Changelog" : "更新日志"}
            </span>
          </nav>

          <h1 className="ink-display max-w-[22ch] text-ink">{page.h1}</h1>
          <p className="mt-3 font-mono text-xs text-muted">
            {page.eyebrow} · {page.updatedAt}
          </p>
          <p className="mt-4 max-w-[68ch] text-base leading-relaxed text-ink-2">{page.lead}</p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <InstallAction
              label={ctaLabel}
              device={device}
              onOpen={onOpenInstall}
              className="ink-btn ink-btn--primary ink-btn--sm no-underline"
            />
            <SecondaryBrowserAction
              locale={page.locale}
              device={device}
              className="ink-btn ink-btn--sm no-underline"
            />
          </div>

          <div className="mt-6 flex flex-wrap gap-2 border-t border-rule pt-5">
            {page.sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="rounded-control border border-rule bg-paper-2 px-3 py-1.5 font-mono text-xs text-ink-2 no-underline transition-colors hover:border-ink hover:text-ink"
              >
                {section.heading}
              </a>
            ))}
          </div>

          <div className="mt-10 space-y-5">
            {page.sections.map((section) => (
              <section key={section.id} id={section.id} className="ink-well p-6 sm:p-7">
                <h2 className="text-xl font-bold text-ink">{section.heading}</h2>
                <div className="mt-3 space-y-3 text-sm leading-relaxed text-ink-2">
                  {section.body.map((para) => (
                    <p key={para}>{para}</p>
                  ))}
                </div>
                {section.bullets ? (
                  <ul className="mt-4 divide-y divide-rule border-t border-rule text-sm leading-relaxed text-ink-2">
                    {section.bullets.map((item) => (
                      <li key={item} className="py-2.5">
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-rule pt-6">
            <span className="font-mono text-xs text-muted">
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
                className="inline-flex items-center gap-1 rounded-control border border-rule bg-paper-2 px-3.5 py-1.5 text-sm font-semibold text-ink no-underline transition-colors hover:border-ink active:translate-y-px"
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
