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
      className="notranslate min-h-screen overflow-x-clip bg-paper text-ink"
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

      <main className="bg-paper">
        <div className="ink-container py-14 sm:py-20">
          <a
            href={homeHref}
            onClick={(event) => {
              event.preventDefault();
              onNavigate(homeHref);
            }}
            className="text-sm font-semibold text-muted no-underline transition-colors hover:text-ink"
          >
            {modals.legal.backHome}
          </a>

          <h1 className="ink-display mt-6 text-ink">{heading}</h1>
          <p className="mt-3 font-mono text-xs text-muted">{updated}</p>
          {lead ? (
            <p className="mt-4 max-w-[68ch] text-base leading-relaxed text-ink-2">{lead}</p>
          ) : null}

          {isPrivacy ? (
            <section className="mt-10 border-t border-ink pt-8">
              <h2 className="text-xl font-bold text-ink">
                {copy.privacy.allowed} / {copy.privacy.forbidden}
              </h2>
              <div className="mt-5 grid gap-6 md:grid-cols-2">
                <div className="ink-well p-6">
                  <h3 className="text-sm font-bold text-accent">{copy.privacy.allowed}</h3>
                  <ul className="mt-4 divide-y divide-rule border-t border-rule text-sm leading-relaxed text-ink-2">
                    {copy.privacy.allowedRows.map((row) => (
                      <li key={row} className="py-2.5">
                        {row}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="ink-well p-6">
                  <h3 className="text-sm font-bold text-ink">{copy.privacy.forbidden}</h3>
                  <ul className="mt-4 divide-y divide-rule border-t border-rule text-sm leading-relaxed text-ink-2">
                    {copy.privacy.forbiddenRows.map((row) => (
                      <li key={row} className="py-2.5">
                        {row}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          ) : null}

          <div className="mt-10 space-y-4">
            {sections.map((section) => (
              <section key={section.heading} className="ink-well p-6">
                <h2 className="text-base font-bold text-ink">{section.heading}</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-2">{section.body}</p>
              </section>
            ))}
          </div>

          <div className="ink-well mt-8 px-6 py-4 text-sm text-ink-2">
            <span>{modals.terms.supportLabel}</span>
            <a
              href={`mailto:${email}`}
              className="font-mono font-semibold text-accent underline decoration-rule underline-offset-4 hover:decoration-accent"
            >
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
