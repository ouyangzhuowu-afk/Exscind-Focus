import type { CopyLocale } from "@aegis/core";
import type { LandingCopy } from "../copy/landing";
import { cx } from "../lib/cx";
import { BladeMark } from "./BladeMark";
import { InstallAction } from "./InstallDrawer";

interface NavbarProps {
  readonly copy: LandingCopy;
  readonly locale: CopyLocale;
  readonly onLocale: (locale: CopyLocale) => void;
  readonly beta: boolean;
  readonly onOpenInstall: () => void;
}

export function Navbar({ copy, locale, onLocale, beta, onOpenInstall }: NavbarProps) {
  const links = [
    { href: "#sandbox", label: copy.nav.sandbox },
    { href: "#features", label: locale === "zh-CN" ? "核心架构" : "Architecture" },
    { href: "#method", label: copy.nav.method },
    { href: "#privacy", label: copy.nav.privacy },
    { href: "#pricing", label: copy.nav.pricing },
  ] as const;

  return (
    <header className="aegis-glass-nav sticky top-0 z-40">
      {beta ? (
        <p
          data-testid="public-beta"
          className="border-b border-border bg-sage-soft px-5 py-1.5 text-center font-mono text-[12px] leading-4 text-sage"
        >
          {copy.beta.label}
        </p>
      ) : null}
      <div className="mx-auto flex h-16 w-full max-w-[1120px] items-center justify-between gap-4 px-5">
        <a href="#sandbox" className="flex shrink-0 items-center gap-2.5 text-ink">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-sage text-white shadow-aegis-xs">
            <BladeMark />
          </span>
          <span className="font-mono text-[12px] font-semibold tracking-[0.14em]">EXSCIND</span>
          <span className="font-mono text-[12px] text-muted">剔刃</span>
        </a>

        <nav className="hidden min-w-0 items-center gap-6 md:flex" aria-label={copy.nav.sandbox}>
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="shrink-0 text-[13.5px] font-medium text-muted transition-colors hover:text-ink"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <div
            role="group"
            aria-label={copy.nav.langGroup}
            className="inline-flex items-center rounded-full border border-border bg-card p-0.5 font-mono text-[12px] shadow-aegis-xs"
          >
            <button
              type="button"
              aria-pressed={locale === "zh-CN"}
              onClick={() => onLocale("zh-CN")}
              className={cx(
                "rounded-full px-2.5 py-1 transition-colors",
                locale === "zh-CN" ? "bg-ink text-canvas" : "text-muted hover:text-ink",
              )}
            >
              中
            </button>
            <button
              type="button"
              aria-pressed={locale === "en-US"}
              onClick={() => onLocale("en-US")}
              className={cx(
                "rounded-full px-2.5 py-1 transition-colors",
                locale === "en-US" ? "bg-ink text-canvas" : "text-muted hover:text-ink",
              )}
            >
              EN
            </button>
          </div>
          <InstallAction
            label={copy.nav.install}
            onOpen={onOpenInstall}
            className="inline-flex h-9 items-center rounded-lg bg-sage px-4 text-[13px] font-medium text-white shadow-aegis-xs transition-all hover:bg-[#335f50] active:scale-[0.985]"
          />
        </div>
      </div>
    </header>
  );
}
