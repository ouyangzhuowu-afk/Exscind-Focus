import { useEffect, useState } from "react";
import type { CopyLocale } from "@aegis/core";
import { Menu, X } from "lucide-react";
import type { LandingCopy } from "../copy/landing";
import { cx } from "../lib/cx";
import { BladeMark } from "./BladeMark";
import { InstallAction } from "./InstallDrawer";

interface NavbarProps {
  readonly copy: LandingCopy;
  readonly locale: CopyLocale;
  readonly onLocale: (locale: CopyLocale) => void;
  readonly onOpenInstall: () => void;
  readonly onOpenFeedback?: () => void;
}

const SECTION_IDS = ["sandbox", "features", "method", "guide", "privacy", "pricing"] as const;

export function Navbar({
  copy,
  locale,
  onLocale,
  onOpenInstall,
  onOpenFeedback,
}: NavbarProps) {
  const [activeId, setActiveId] = useState<string>("sandbox");
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { id: "sandbox", href: "#sandbox", label: copy.nav.sandbox },
    { id: "features", href: "#features", label: copy.nav.architecture },
    { id: "method", href: "#method", label: copy.nav.method },
    { id: "guide", href: "#guide", label: copy.nav.guide },
    { id: "privacy", href: "#privacy", label: copy.nav.privacy },
    { id: "pricing", href: "#pricing", label: copy.nav.pricing },
  ] as const;

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const top = visible[0];
        if (top?.target?.id) setActiveId(top.target.id);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.25, 0.5] },
    );
    for (const id of SECTION_IDS) {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <header translate="no" className="geist-nav notranslate sticky top-0 z-40">
      <div className="mx-auto flex h-14 w-full max-w-[1120px] items-center justify-between gap-2 border-x border-white/[0.08] px-5 sm:gap-4 sm:px-7">
        <a href="/" className="flex shrink-0 items-center gap-2.5 text-white transition-opacity hover:opacity-85">
          <BladeMark size={20} className="text-white" />
          <span className="font-mono text-[11.5px] font-semibold tracking-[0.18em] text-white">
            EXSCIND
          </span>
          {locale === "zh-CN" ? (
            <span className="font-editorial hidden text-[14px] italic text-zinc-400 sm:inline">
              剔刃
            </span>
          ) : null}
        </a>

        <nav
          key={locale}
          translate="no"
          className="notranslate hidden min-w-0 items-center gap-5 lg:flex"
          aria-label={copy.nav.sandbox}
        >
          {links.map((link) => {
            const active = activeId === link.id;
            return (
              <a
                key={`${locale}:${link.href}`}
                href={link.href}
                translate="no"
                aria-current={active ? "true" : undefined}
                onClick={() => setActiveId(link.id)}
                className={cx(
                  "notranslate shrink-0 text-[13px] transition-colors",
                  active ? "font-medium text-white" : "text-zinc-400 hover:text-white",
                )}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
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
          <button
            type="button"
            aria-label={menuOpen ? copy.nav.menuClose : copy.nav.menuOpen}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#0B0B0D] text-zinc-300 hover:border-white/35 hover:text-white lg:hidden"
          >
            {menuOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav
          key={`mobile-${locale}`}
          translate="no"
          aria-label={copy.nav.menuOpen}
          className="notranslate border-t border-white/[0.08] bg-[#070709] px-5 py-3 lg:hidden"
        >
          <div className="grid grid-cols-2 gap-1.5">
            {links.map((link) => (
              <a
                key={`${locale}:${link.href}`}
                href={link.href}
                translate="no"
                onClick={() => {
                  setActiveId(link.id);
                  setMenuOpen(false);
                }}
                className="notranslate rounded-md px-2.5 py-2 text-[13px] text-zinc-300 hover:bg-white/[0.06] hover:text-white"
              >
                {link.label}
              </a>
            ))}
            {onOpenFeedback ? (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenFeedback();
                }}
                className="rounded-md px-2.5 py-2 text-left text-[13px] text-zinc-300 hover:bg-white/[0.06] hover:text-white"
              >
                {copy.nav.feedback}
              </button>
            ) : null}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
