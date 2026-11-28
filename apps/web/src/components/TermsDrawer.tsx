import { REPO_URL, type LandingCopy } from "../copy/landing";
import { supportEmail } from "../lib/release";
import { ModalShell } from "./ModalShell";

interface TermsDrawerProps {
  readonly open: boolean;
  readonly copy: LandingCopy;
  readonly onClose: () => void;
}

export function TermsDrawer({ open, copy, onClose }: TermsDrawerProps) {
  const email = supportEmail();
  const t = copy.terms;

  return (
    <ModalShell
      open={open}
      titleId="terms-title"
      title={t.title}
      closeLabel={t.close}
      backdropLabel={t.backdrop}
      onClose={onClose}
    >
      <p className="mt-2 font-mono text-[11.5px] text-zinc-400">{t.updated}</p>

      <div className="mt-5 space-y-4">
        {t.sections.map((section) => (
          <section key={section.heading} className="rounded-lg border border-white/[0.08] bg-[#050506] p-4">
            <h3 className="text-[13.5px] font-medium text-white">{section.heading}</h3>
            <p className="mt-1.5 text-[13px] leading-6 text-zinc-400">{section.body}</p>
          </section>
        ))}
      </div>

      <div className="mt-5 rounded-lg border border-white/[0.08] bg-[#050506] px-4 py-3 text-[12.5px] text-zinc-300">
        {email ? (
          <p>
            <span>{t.supportLabel}</span>
            <a href={`mailto:${email}`} className="font-mono text-white underline hover:text-zinc-200">
              {email}
            </a>
          </p>
        ) : (
          <p>
            {t.supportFallback}{" "}
            <a
              href={`${REPO_URL}/issues`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-white underline hover:text-zinc-200"
            >
              GitHub Issues
            </a>
          </p>
        )}
      </div>
    </ModalShell>
  );
}
