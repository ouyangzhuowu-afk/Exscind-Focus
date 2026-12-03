import { ChevronRight } from "lucide-react";
import type { CopyLocale } from "@aegis/core";
import { Footer } from "../components/Footer";
import { InstallAction, installCtaLabel } from "../components/InstallAction";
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
        <section className="bg-white">
          <div className="mx-auto w-full max-w-[1160px] px-5 py-12 sm:px-8 sm:py-16">
            <nav aria-label={isEn ? "Breadcrumb" : "面包屑导航"} className="mb-6 flex flex-wrap items-center gap-2 font-mono text-[12px] text-slate-500">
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
              {page.compareKey !== "hub" ? (
                <>
                  <a
                    href={hubHref}
                    onClick={(event) => {
                      event.preventDefault();
                      onNavigate(hubHref);
                    }}
                    className="transition-colors hover:text-[#111318]"
                  >
                    {isEn ? "Compare" : "方案对比"}
                  </a>
                  <span aria-hidden="true">/</span>
                </>
              ) : null}
              <span className="font-medium text-[#111318]">{page.compareKey === "hub" ? (isEn ? "Compare" : "方案对比") : page.compareKey}</span>
            </nav>

            <p className="font-mono text-[12px] font-medium text-teal-700">{page.eyebrow}</p>
            <h1 className="hero-title mt-3 max-w-[840px] text-[#111318]">{page.h1}</h1>
            <p className="mt-5 max-w-[840px] rounded-2xl border border-slate-200/80 bg-[#F7F8FA] p-5 text-[15px] leading-[1.75] text-slate-700">
              {page.answerFirst}
            </p>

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
                className="inline-flex h-11 items-center justify-center rounded-full border border-slate-200 bg-white px-5 text-[13.5px] font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-[#111318]"
              >
                {isEn ? "Try Interactive Demo" : "体验首页交互对比"}
              </a>
            </div>
          </div>
        </section>

        <section className="bg-[#F7F8FA]">
          <div className="mx-auto w-full max-w-[1160px] px-5 py-16 sm:px-8">
            <h2 className="text-[24px] font-semibold tracking-[-0.02em] text-[#111318] sm:text-[28px]">
              {isEn ? "Side-by-side comparison" : "核心能力逐项对照"}
            </h2>
            <div className="lifted-card mt-6 overflow-x-auto rounded-[20px]">
              <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-[#FAFBFD] font-mono text-[12px] uppercase tracking-[0.06em] text-slate-500">
                    <th className="px-5 py-3.5">{page.colDimension}</th>
                    <th className="px-5 py-3.5 text-teal-700">{page.colExscind}</th>
                    <th className="px-5 py-3.5 text-slate-600">{page.colAlternative}</th>
                  </tr>
                </thead>
                <tbody>
                  {page.rows.map((row) => (
                    <tr key={row.dimension} className="border-t border-slate-100">
                      <td className="px-5 py-4 font-semibold text-[#111318]">{row.dimension}</td>
                      <td className="px-5 py-4 text-slate-800">{row.exscind}</td>
                      <td className="px-5 py-4 text-slate-500">{row.alternative}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <article className="rounded-[22px] border border-teal-200/80 bg-white p-6 shadow-xs">
                <h3 className="text-[16px] font-semibold text-teal-800">
                  {isEn ? "Choose Exscind Focus when..." : "更适合选 Exscind Focus 剔刃的场景"}
                </h3>
                <ul className="mt-3 space-y-2.5 text-[14px] leading-[1.7] text-slate-700">
                  {page.bestForExscind.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </article>

              <article className="rounded-[22px] border border-slate-200/80 bg-white p-6 shadow-xs">
                <h3 className="text-[16px] font-semibold text-[#111318]">
                  {isEn ? "Choose the alternative when..." : "更适合用其他方案的场景"}
                </h3>
                <ul className="mt-3 space-y-2.5 text-[14px] leading-[1.7] text-slate-600">
                  {page.bestForAlternative.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>

        <section className="bg-white">
          <div className="mx-auto w-full max-w-[1160px] px-5 py-16 sm:px-8">
            <h2 className="text-[24px] font-semibold tracking-[-0.02em] text-[#111318] sm:text-[28px]">
              {isEn ? "Frequently asked questions" : "选型常见问题"}
            </h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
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
              <span className="font-mono text-[12px] text-slate-500">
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
