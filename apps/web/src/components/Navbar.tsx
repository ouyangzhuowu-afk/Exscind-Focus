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
    <header className="editorial-nav sticky top-0 z-40">
      {beta ? (
        <p
          data-testid="public-beta"
          className="border-b border-[#141413]/[0.08] bg-[#ECE9E0] px-5 py-1.5 text-center font-mono text-[11px] leading-4 text-[#5C5A54]"
        >
          {copy.beta.label}
        </p>
      ) : null}
      <div className="mx-auto flex h-16 w-full max-w-[1160px] items-center justify-between gap-2 px-5 sm:gap-4 sm:px-8">
        <a href="#sandbox" className="flex shrink-0 items-center gap-2.5 text-[#141413]">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-[5px] bg-[#141413] text-[#F6F4EE]">
            <BladeMark />
          </span>
          <span className="font-mono text-[12px] font-medium tracking-[0.18em] text-[#141413]">
            EXSCIND
          </span>
          <span className="font-editorial hidden text-[15px] text-[#5C5A54] sm:inline">剔刃</span>
        </a>

        <nav className="hidden min-w-0 items-center gap-8 md:flex" aria-label={copy.nav.sandbox}>
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="shrink-0 text-[13px] text-[#5C5A54] transition-colors hover:text-[#141413]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <div
            role="group"
            aria-label={copy.nav.langGroup}
            className="inline-flex items-center rounded-[6px] border border-[#141413]/15 bg-[#FCFBF8] p-0.5 font-mono text-[11px]"
          >
            <button
              type="button"
              aria-pressed={locale === "zh-CN"}
              onClick={() => onLocale("zh-CN")}
              className={cx(
                "rounded-[4px] px-2 py-1 transition-colors",
                locale === "zh-CN"
                  ? "bg-[#141413] font-medium text-[#F6F4EE]"
                  : "text-[#5C5A54] hover:text-[#141413]",
              )}
            >
              中
            </button>
            <button
              type="button"
              aria-pressed={locale === "en-US"}
              onClick={() => onLocale("en-US")}
              className={cx(
                "rounded-[4px] px-2 py-1 transition-colors",
                locale === "en-US"
                  ? "bg-[#141413] font-medium text-[#F6F4EE]"
                  : "text-[#5C5A54] hover:text-[#141413]",
              )}
            >
              EN
            </button>
          </div>
          <InstallAction
            label={copy.nav.install}
            onOpen={onOpenInstall}
            className="btn-tactile inline-flex h-8 items-center rounded-[6px] bg-[#141413] px-3.5 text-[12.5px] font-medium text-[#F6F4EE] hover:bg-[#2B2B29]"
          />
        </div>
      </div>
    </header>
  );
}
