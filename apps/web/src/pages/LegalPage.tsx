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
      data-theme="light"
      className="notranslate min-h-screen overflow-x-clip bg-white text-[#111318] selection:bg-teal-100 selection:text-teal-950"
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

      <main className="bg-white">
        <div className="mx-auto w-full max-w-[1160px] px-5 py-16 sm:px-8 sm:py-20">
          <a
            href={homeHref}
            onClick={(event) => {
              event.preventDefault();
              onNavigate(homeHref);
            }}
            className="text-[13px] font-medium text-slate-500 transition-colors hover:text-[#111318]"
          >
            {modals.legal.backHome}
          </a>

          <h1 className="hero-title mt-6 text-[#111318]">{heading}</h1>
          <p className="mt-3 font-mono text-[12.5px] text-slate-500">{updated}</p>
          {lead ? (
            <p className="mt-4 max-w-[720px] text-[16px] leading-[1.75] text-slate-600">{lead}</p>
          ) : null}

          {isPrivacy ? (
            <section className="mt-10">
              <h2 className="text-[20px] font-semibold text-[#111318]">
                {copy.privacy.allowed} / {copy.privacy.forbidden}
              </h2>
              <div className="mt-4 grid gap-5 md:grid-cols-2">
                <div className="rounded-[22px] border border-teal-200/80 bg-teal-50/35 p-6">
                  <h3 className="text-[14.5px] font-semibold text-teal-800">{copy.privacy.allowed}</h3>
                  <ul className="mt-3 space-y-2 text-[14px] leading-6 text-slate-700">
                    {copy.privacy.allowedRows.map((row) => (
                      <li key={row}>{row}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-[22px] border border-slate-200/90 bg-[#F8FAFC] p-6">
                  <h3 className="text-[14.5px] font-semibold text-[#111318]">{copy.privacy.forbidden}</h3>
                  <ul className="mt-3 space-y-2 text-[14px] leading-6 text-slate-600">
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
                className="rounded-[22px] border border-slate-200/80 bg-[#F8FAFC] p-6"
              >
                <h2 className="text-[16px] font-semibold text-[#111318]">{section.heading}</h2>
                <p className="mt-2 text-[14.5px] leading-[1.75] text-slate-700">{section.body}</p>
              </section>
            ))}
          </div>

          <div className="mt-8 rounded-[20px] border border-slate-200/80 bg-[#F8FAFC] px-6 py-4 text-[14px] text-slate-700">
            <span>{modals.terms.supportLabel}</span>
            <a href={`mailto:${email}`} className="font-mono font-medium text-teal-700 underline hover:text-teal-900">
              {email}
            </a>
          </div>
        </div>
      </main>

      <Footer
        copy={copy}
        locale={locale}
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
