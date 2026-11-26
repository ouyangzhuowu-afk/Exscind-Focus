import type { CopyLocale } from "@aegis/core";
import type { LandingCopy } from "../copy/landing";
import { cx } from "../lib/cx";
import { BladeMark } from "./BladeMark";
import { InstallAction } from "./InstallDrawer";

interface NavbarProps {
  readonly copy: LandingCopy;
  readonly locale: CopyLocale;
  readonly onLocale: (locale: CopyLocale) => void;
  readonly onOpenInstall: () => void;
}

export function Navbar({ copy, locale, onLocale, onOpenInstall }: NavbarProps) {
  const links = [
    { href: "#sandbox", label: copy.nav.sandbox },
    { href: "#features", label: locale === "zh-CN" ? "核心架构" : "Architecture" },
    { href: "#method", label: copy.nav.method },
    { href: "#guide", label: copy.footer.guide },
    { href: "#privacy", label: copy.nav.privacy },
    { href: "#pricing", label: copy.nav.pricing },
  ] as const;

  return (
    <header className="geist-nav sticky top-0 z-40">
      <div className="mx-auto flex h-14 w-full max-w-[1120px] items-center justify-between gap-2 border-x border-white/[0.08] px-5 sm:gap-4 sm:px-7">
        <a href="/" className="flex shrink-0 items-center gap-2.5 text-white transition-opacity hover:opacity-85">
          <BladeMark size={20} className="text-white" />
          <span className="font-mono text-[11.5px] font-semibold tracking-[0.18em] text-white">
            EXSCIND
          </span>
          <span className="font-editorial hidden text-[14px] italic text-zinc-400 sm:inline">
            剔刃
          </span>
        </a>

        <nav className="hidden min-w-0 items-center gap-7 md:flex" aria-label={copy.nav.sandbox}>
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="shrink-0 text-[13px] text-zinc-400 transition-colors hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <div
            role="group"
            aria-label={copy.nav.langGroup}
            className="inline-flex items-center rounded-full border border-white/10 bg-[#0B0B0D] p-0.5 font-mono text-[11px]"
          >
            <button
              type="button"
              aria-pressed={locale === "zh-CN"}
              onClick={() => onLocale("zh-CN")}
              className={cx(
                "rounded-full px-2.5 py-0.5 transition-colors",
                locale === "zh-CN"
                  ? "bg-white font-semibold text-black"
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
                "rounded-full px-2.5 py-0.5 transition-colors",
                locale === "en-US"
                  ? "bg-white font-semibold text-black"
                  : "text-zinc-400 hover:text-white",
              )}
            >
              EN
            </button>
          </div>
          <InstallAction
            label={copy.nav.install}
            onOpen={onOpenInstall}
            className="btn-tactile inline-flex h-8 items-center rounded-full bg-white px-4 text-[12.5px] font-medium text-black hover:bg-zinc-200"
          />
        </div>
      </div>
    </header>
  );
}
