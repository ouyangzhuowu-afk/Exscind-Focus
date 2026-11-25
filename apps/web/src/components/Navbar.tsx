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
    <header className="obsidian-glass-nav sticky top-0 z-40">
      {beta ? (
        <p
          data-testid="public-beta"
          className="border-b border-white/[0.06] bg-emerald-500/[0.08] px-5 py-1.5 text-center font-mono text-[11.5px] leading-4 text-emerald-300"
        >
          {copy.beta.label}
        </p>
      ) : null}
      <div className="mx-auto flex h-16 w-full max-w-[1140px] items-center justify-between gap-2 px-4 sm:gap-4 sm:px-5">
        <a href="#sandbox" className="flex shrink-0 items-center gap-2 text-white">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/30 bg-emerald-500/15 text-emerald-300 shadow-[0_0_20px_-4px_rgba(52,211,153,0.45)]">
            <BladeMark />
          </span>
          <span className="font-mono text-[12px] font-semibold tracking-[0.14em] text-white">
            EXSCIND
          </span>
          <span className="hidden font-mono text-[12px] text-zinc-400 sm:inline">剔刃</span>
        </a>

        <nav className="hidden min-w-0 items-center gap-7 md:flex" aria-label={copy.nav.sandbox}>
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="shrink-0 text-[13.5px] font-medium text-zinc-400 transition-colors hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <div
            role="group"
            aria-label={copy.nav.langGroup}
            className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] p-0.5 font-mono text-[11.5px]"
          >
            <button
              type="button"
              aria-pressed={locale === "zh-CN"}
              onClick={() => onLocale("zh-CN")}
              className={cx(
                "rounded-full px-2.5 py-1 transition-all",
                locale === "zh-CN"
                  ? "bg-white text-zinc-950 font-semibold shadow-sm"
                  : "text-zinc-400 hover:text-white",
              )}
            >
              中
            </button>
            <button
              type="button"
              aria-pressed={locale === "en-US"}
              onClick={() => onLocale("en-US")}
              className={cx(
                "rounded-full px-2.5 py-1 transition-all",
                locale === "en-US"
                  ? "bg-white text-zinc-950 font-semibold shadow-sm"
                  : "text-zinc-400 hover:text-white",
              )}
            >
              EN
            </button>
          </div>
          <InstallAction
            label={copy.nav.install}
            onOpen={onOpenInstall}
            className="inline-flex h-9 items-center rounded-lg border border-emerald-400/40 bg-emerald-400 px-3 text-[12.5px] font-semibold text-zinc-950 shadow-[0_0_24px_-6px_rgba(52,211,153,0.65)] transition-all hover:bg-emerald-300 active:scale-[0.985] sm:px-4 sm:text-[13px]"
          />
        </div>
      </div>
    </header>
  );
}
