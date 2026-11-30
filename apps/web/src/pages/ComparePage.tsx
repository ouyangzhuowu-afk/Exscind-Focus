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
        <section className="border-b border-white/[0.08] bg-[#050506]">
          <div className="mx-auto w-full max-w-[1120px] border-x border-white/[0.08] px-5 py-12 sm:px-8 sm:py-16">
            <nav aria-label={isEn ? "Breadcrumb" : "面包屑导航"} className="mb-6 flex flex-wrap items-center gap-2 font-mono text-[12px] text-zinc-400">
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
              {page.compareKey !== "hub" ? (
                <>
                  <a
                    href={hubHref}
                    onClick={(event) => {
                      event.preventDefault();
                      onNavigate(hubHref);
                    }}
                    className="transition-colors hover:text-white"
                  >
                    {isEn ? "Compare" : "方案对比"}
                  </a>
                  <span aria-hidden="true">/</span>
                </>
              ) : null}
              <span className="text-zinc-200">{page.compareKey === "hub" ? (isEn ? "Compare" : "方案对比") : page.compareKey}</span>
            </nav>

            <p className="font-mono text-[12px] text-zinc-400">{page.eyebrow}</p>
            <h1 className="hero-title mt-3 max-w-[820px] text-white">{page.h1}</h1>
            <p className="mt-5 max-w-[820px] rounded-xl border border-white/[0.08] bg-[#0B0B0E] p-5 text-[15px] leading-[1.75] text-zinc-200">
              {page.answerFirst}
            </p>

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
                className="inline-flex h-11 items-center justify-center rounded-full border border-white/15 bg-[#0A0A0C] px-5 text-[13.5px] font-medium text-zinc-200 transition-colors hover:border-white/35 hover:text-white"
              >
                {isEn ? "Try Interactive Demo" : "体验首页交互对比"}
              </a>
            </div>
          </div>
        </section>

        <section className="border-b border-white/[0.08] bg-[#050506]">
          <div className="mx-auto w-full max-w-[1120px] border-x border-white/[0.08] px-5 py-14 sm:px-8">
            <h2 className="text-[24px] font-medium tracking-[-0.02em] text-white sm:text-[28px]">
              {isEn ? "Side-by-side comparison" : "核心能力逐项对照"}
            </h2>
            <div className="mt-6 overflow-x-auto rounded-xl border border-white/[0.08] bg-[#0B0B0E]">
              <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
                <thead>
                  <tr className="border-b border-white/[0.08] font-mono text-[12px] uppercase tracking-[0.06em] text-zinc-400">
                    <th className="px-5 py-3.5">{page.colDimension}</th>
                    <th className="px-5 py-3.5 text-emerald-300/90">{page.colExscind}</th>
                    <th className="px-5 py-3.5 text-zinc-300">{page.colAlternative}</th>
                  </tr>
                </thead>
                <tbody>
                  {page.rows.map((row) => (
                    <tr key={row.dimension} className="border-t border-white/[0.06]">
                      <td className="px-5 py-4 font-medium text-white">{row.dimension}</td>
                      <td className="px-5 py-4 text-zinc-200">{row.exscind}</td>
                      <td className="px-5 py-4 text-zinc-400">{row.alternative}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <article className="rounded-xl border border-emerald-500/20 bg-[#0B0B0E] p-6">
                <h3 className="text-[16px] font-medium text-emerald-300">
                  {isEn ? "Choose Exscind Focus when..." : "更适合选 Exscind Focus 剔刃的场景"}
                </h3>
                <ul className="mt-3 space-y-2.5 text-[14px] leading-[1.7] text-zinc-300">
                  {page.bestForExscind.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </article>

              <article className="rounded-xl border border-white/[0.08] bg-[#0B0B0E] p-6">
                <h3 className="text-[16px] font-medium text-zinc-200">
                  {isEn ? "Choose the alternative when..." : "更适合用其他方案的场景"}
                </h3>
                <ul className="mt-3 space-y-2.5 text-[14px] leading-[1.7] text-zinc-400">
                  {page.bestForAlternative.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>

        <section className="border-b border-white/[0.08] bg-[#050506]">
          <div className="mx-auto w-full max-w-[1120px] border-x border-white/[0.08] px-5 py-14 sm:px-8">
            <h2 className="text-[24px] font-medium tracking-[-0.02em] text-white sm:text-[28px]">
              {isEn ? "Frequently asked questions" : "选型常见问题"}
            </h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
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
              <span className="font-mono text-[12px] text-zinc-400">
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
