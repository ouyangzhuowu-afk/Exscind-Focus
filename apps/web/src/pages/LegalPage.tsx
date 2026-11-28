import type { CopyLocale } from "@aegis/core";
import { SUPPORT_EMAIL, type LandingCopy, type ModalsCopy } from "../copy/landing";
import type { ClientDevice } from "../lib/device";
import { supportEmail } from "../lib/release";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";

export interface LegalPageProps {
  readonly kind: "privacy" | "terms";
  readonly copy: LandingCopy;
  readonly modals: ModalsCopy;
  readonly locale: CopyLocale;
  readonly device: ClientDevice;
  readonly onLocale: (locale: CopyLocale) => void;
  readonly onOpenInstall: () => void;
  readonly onOpenFeedback: () => void;
  readonly onUnbind: () => void;
  readonly onRedeem: () => void;
  readonly onNavigate: (pathname: string) => void;
  readonly showUnbind: boolean;
}

export function LegalPage({
  kind,
  copy,
  modals,
  locale,
  device,
  onLocale,
  onOpenInstall,
  onOpenFeedback,
  onUnbind,
  onRedeem,
  onNavigate,
  showUnbind,
}: LegalPageProps) {
  const email = supportEmail() ?? SUPPORT_EMAIL;
  const homeHref = locale === "en-US" ? "/en/" : "/";
  const isPrivacy = kind === "privacy";
  const heading = isPrivacy ? modals.legal.privacyHeading : modals.terms.title;
  const lead = isPrivacy ? modals.legal.privacyLead : null;
  const updated = isPrivacy ? modals.legal.privacyUpdated : modals.terms.updated;
  const sections = isPrivacy ? modals.legal.privacySections : modals.terms.sections;

  return (
    <div
      translate="no"
      data-theme="dark"
      className="notranslate min-h-screen overflow-x-hidden bg-[#050506] text-[#F4F4F5] selection:bg-white/20 selection:text-white"
    >
      <Navbar
        copy={copy}
        locale={locale}
        device={device}
        onLocale={onLocale}
        onOpenInstall={onOpenInstall}
        onOpenFeedback={onOpenFeedback}
        minimal
        onGoHome={() => onNavigate(homeHref)}
      />

      <main className="border-b border-white/[0.08] bg-[#050506]">
        <div className="mx-auto w-full max-w-[1120px] border-x border-white/[0.08] px-5 py-16 sm:px-8 sm:py-20">
          <a
            href={homeHref}
            onClick={(event) => {
              event.preventDefault();
              onNavigate(homeHref);
            }}
            className="text-[13px] font-medium text-zinc-400 transition-colors hover:text-white"
          >
            {modals.legal.backHome}
          </a>

          <h1 className="hero-title mt-6 text-white">{heading}</h1>
          <p className="mt-3 font-mono text-[12.5px] text-zinc-400">{updated}</p>
          {lead ? (
            <p className="mt-4 max-w-[720px] text-[16px] leading-[1.7] text-zinc-300">{lead}</p>
          ) : null}

          {isPrivacy ? (
            <section className="mt-10">
              <h2 className="text-[20px] font-medium text-white">{copy.privacy.allowed} / {copy.privacy.forbidden}</h2>
              <div className="mt-4 grid gap-px overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-2">
                <div className="bg-[#0B0B0E] p-6">
                  <h3 className="text-[14px] font-medium text-emerald-300">{copy.privacy.allowed}</h3>
                  <ul className="mt-3 space-y-2 text-[14px] leading-6 text-zinc-300">
                    {copy.privacy.allowedRows.map((row) => (
                      <li key={row}>{row}</li>
                    ))}
                  </ul>
                </div>
                <div className="bg-[#0B0B0E] p-6">
                  <h3 className="text-[14px] font-medium text-zinc-200">{copy.privacy.forbidden}</h3>
                  <ul className="mt-3 space-y-2 text-[14px] leading-6 text-zinc-400">
                    {copy.privacy.forbiddenRows.map((row) => (
                      <li key={row}>{row}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          ) : null}

          <div className="mt-10 space-y-4">
            {sections.map((section) => (
              <section
                key={section.heading}
                className="rounded-xl border border-white/[0.08] bg-[#0B0B0E] p-6"
              >
                <h2 className="text-[16px] font-medium text-white">{section.heading}</h2>
                <p className="mt-2 text-[14.5px] leading-[1.75] text-zinc-300">{section.body}</p>
              </section>
            ))}
          </div>

          <div className="mt-8 rounded-xl border border-white/[0.08] bg-[#0B0B0E] px-6 py-4 text-[14px] text-zinc-300">
            <span>{modals.terms.supportLabel}</span>
            <a href={`mailto:${email}`} className="font-mono text-white underline hover:text-zinc-200">
              {email}
            </a>
          </div>
        </div>
      </main>

      <Footer
        copy={copy}
        locale={locale}
        onUnbind={onUnbind}
        onRedeem={onRedeem}
        onFeedback={onOpenFeedback}
        onNavigate={onNavigate}
        showUnbind={showUnbind}
      />
    </div>
  );
}
