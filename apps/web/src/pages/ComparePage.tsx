import { ChevronRight } from "lucide-react";
import type { CopyLocale } from "@aegis/core";
import { Footer } from "../components/Footer";
import {
  InstallAction,
  SecondaryBrowserAction,
  installCtaLabel,
} from "../components/InstallAction";
import { Navbar } from "../components/Navbar";
import type { ComparePageCopy } from "../copy/comparePages";
import type { LandingCopy } from "../copy/landing";
import type { ClientDevice } from "../lib/device";

export interface ComparePageProps {
  readonly page: ComparePageCopy;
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

export function ComparePage({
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
}: ComparePageProps) {
  const isEn = page.locale === "en-US";
  const homeHref = isEn ? "/en/" : "/";
  const hubHref = isEn ? "/en/compare/" : "/compare/";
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

      <main>
        <section className="bg-paper">
          <div className="ink-container py-12 sm:py-16">
            <nav
              aria-label={isEn ? "Breadcrumb" : "面包屑导航"}
              className="mb-6 flex flex-wrap items-center gap-2 font-mono text-xs text-muted"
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
              {page.compareKey !== "hub" ? (
                <>
                  <a
                    href={hubHref}
                    onClick={(event) => {
                      event.preventDefault();
                      onNavigate(hubHref);
                    }}
                    className="no-underline transition-colors hover:text-ink"
                  >
                    {isEn ? "Compare" : "方案对比"}
                  </a>
                  <span aria-hidden="true">/</span>
                </>
              ) : null}
              <span className="font-semibold text-ink">
                {page.compareKey === "hub" ? (isEn ? "Compare" : "方案对比") : page.compareKey}
              </span>
            </nav>

            <h1 className="ink-display max-w-[22ch] text-ink">{page.h1}</h1>
            <p className="ink-well mt-6 max-w-[78ch] p-5 text-base leading-relaxed text-ink-2">
              {page.answerFirst}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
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
              <a
                href={homeHref}
                onClick={(event) => {
                  event.preventDefault();
                  onNavigate(homeHref);
                }}
                className="text-sm font-semibold text-ink underline decoration-rule underline-offset-4 hover:decoration-accent"
              >
                {isEn ? "Try Interactive Demo" : "体验首页交互对比"}
              </a>
            </div>
          </div>
        </section>

        <section className="border-t border-rule bg-paper-2">
          <div className="ink-container py-16">
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">
              {isEn ? "Side-by-side comparison" : "核心能力逐项对照"}
            </h2>
            <div className="ink-frame mt-6 overflow-x-auto bg-paper">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-ink bg-paper-2 text-xs font-semibold text-muted">
                    <th className="px-5 py-3.5">{page.colDimension}</th>
                    <th className="px-5 py-3.5 text-accent">{page.colExscind}</th>
                    <th className="px-5 py-3.5 text-ink-2">{page.colAlternative}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {page.rows.map((row) => (
                    <tr key={row.dimension}>
                      <td className="px-5 py-4 font-bold text-ink">{row.dimension}</td>
                      <td className="px-5 py-4 text-ink">{row.exscind}</td>
                      <td className="px-5 py-4 text-muted">{row.alternative}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <article className="ink-frame bg-paper p-6">
                <h3 className="text-base font-bold text-accent">
                  {isEn ? "Choose Exscind Focus when..." : "更适合选 Exscind Focus 剔刃的场景"}
                </h3>
                <ul className="mt-4 divide-y divide-rule border-t border-rule text-sm leading-relaxed text-ink-2">
                  {page.bestForExscind.map((item) => (
                    <li key={item} className="py-2.5">
                      {item}
                    </li>
                  ))}
                </ul>
              </article>

              <article className="ink-frame bg-paper p-6">
                <h3 className="text-base font-bold text-ink">
                  {isEn ? "Choose the alternative when..." : "更适合用其他方案的场景"}
                </h3>
                <ul className="mt-4 divide-y divide-rule border-t border-rule text-sm leading-relaxed text-muted">
                  {page.bestForAlternative.map((item) => (
                    <li key={item} className="py-2.5">
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>

        <section className="border-t border-rule bg-paper">
          <div className="ink-container py-16">
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">
              {isEn ? "Frequently asked questions" : "选型常见问题"}
            </h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {page.faqs.map((item) => (
                <article key={item.question} className="ink-well p-6">
                  <h3 className="text-base font-bold text-ink">{item.question}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-2">{item.answer}</p>
                </article>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-rule pt-6">
              <span className="font-mono text-xs text-muted">
                {isEn ? "Related guides:" : "相关页面:"}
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
