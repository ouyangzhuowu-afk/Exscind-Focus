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
    { href: "#method", label: copy.nav.method },
    { href: "#privacy", label: copy.nav.privacy },
    { href: "#pricing", label: copy.nav.pricing },
  ] as const;

  return (
    <header className={cx("sticky top-0 z-30 border-b border-border bg-canvas", beta ? "" : "h-16")}>
      {beta ? (
        <p
          data-testid="public-beta"
          className="border-b border-border px-5 py-1.5 text-center font-mono text-[12px] leading-4 text-sage"
        >
          {copy.beta.label}
        </p>
      ) : null}
      <div className="mx-auto flex h-16 w-full max-w-[1120px] items-center gap-4 px-5">
        <a href="#sandbox" className="flex shrink-0 items-center gap-2 text-ink">
          <BladeMark />
          <span className="font-mono text-[12px] font-medium tracking-[0.14em]">EXSCIND</span>
          <span className="font-mono text-[12px] text-muted">剔刃</span>
        </a>
        <nav className="flex min-w-0 flex-1 items-center gap-4 overflow-x-auto" aria-label={copy.nav.sandbox}>
          {links.map((link) => (
            <a key={link.href} href={link.href} className="shrink-0 text-[13px] text-muted">
              {link.label}
            </a>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-3">
          <div
            role="group"
            aria-label={copy.nav.langGroup}
            className="flex items-center gap-1 font-mono text-[12px]"
          >
            <button
              type="button"
              aria-pressed={locale === "zh-CN"}
              onClick={() => onLocale("zh-CN")}
              className={cx(
                "px-1",
                locale === "zh-CN" ? "text-ink" : "text-muted",
              )}
            >
              中
            </button>
            <span className="text-muted" aria-hidden="true">
              /
            </span>
            <button
              type="button"
              aria-pressed={locale === "en-US"}
              onClick={() => onLocale("en-US")}
              className={cx(
                "px-1",
                locale === "en-US" ? "text-ink" : "text-muted",
              )}
            >
              EN
            </button>
          </div>
          <InstallAction
            label={copy.nav.install}
            onOpen={onOpenInstall}
            className="inline-flex h-8 items-center rounded-full bg-sage px-3.5 text-[13px] text-white"
          />
        </div>
      </div>
    </header>
  );
}
