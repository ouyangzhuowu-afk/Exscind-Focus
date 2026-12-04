import { useEffect, useRef, useState } from "react";
import type { CopyLocale } from "@aegis/core";
import { ChevronDown, ExternalLink, Menu, X } from "lucide-react";
import type { LandingCopy } from "../copy/landing";
import { cx } from "../lib/cx";
import type { ClientDevice } from "../lib/device";
import { BladeMark } from "./BladeMark";
import { InstallAction, installCtaLabel } from "./InstallAction";

interface NavbarProps {
  readonly copy: LandingCopy;
  readonly locale: CopyLocale;
  readonly device: ClientDevice;
  readonly onLocale: (locale: CopyLocale) => void;
  readonly onOpenInstall: () => void;
  readonly onOpenFeedback?: () => void;
  readonly minimal?: boolean;
  readonly onGoHome?: () => void;
}

const SECTION_IDS = ["sandbox", "method", "privacy", "pricing", "faq"] as const;

export function Navbar({
  copy,
  locale,
  device,
  onLocale,
  onOpenInstall,
  onOpenFeedback,
  minimal = false,
  onGoHome,
}: NavbarProps) {
  const [activeId, setActiveId] = useState<string>("sandbox");
  const [menuOpen, setMenuOpen] = useState(false);
  const [suiteOpen, setSuiteOpen] = useState(false);
  const suiteRef = useRef<HTMLDivElement | null>(null);

  const links = [
    { id: "sandbox", href: "#sandbox", label: copy.nav.sandbox },
    { id: "method", href: "#method", label: copy.nav.method },
    { id: "privacy", href: "#privacy", label: copy.nav.privacy },
    { id: "pricing", href: "#pricing", label: copy.nav.pricing },
    { id: "faq", href: "#faq", label: copy.nav.faq },
  ] as const;

  useEffect(() => {
    if (minimal || typeof IntersectionObserver === "undefined") return;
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
  }, [minimal]);

  useEffect(() => {
    if (!suiteOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (suiteRef.current && target && !suiteRef.current.contains(target)) {
        setSuiteOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSuiteOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [suiteOpen]);

  const isEn = locale === "en-US";
  const homeHref = isEn ? "/en/" : "/";
  const installLabel = installCtaLabel(copy, device, true);

  return (
    <header translate="no" className="notranslate sticky top-0 z-40 px-4 pt-3.5 sm:px-6">
      <div className="sider-pill-nav mx-auto flex h-[54px] w-full max-w-[1220px] items-center justify-between gap-3 rounded-full px-4 sm:px-5">
        <div ref={suiteRef} className="relative flex min-w-0 shrink-0 items-center gap-1.5">
          <a
            href={homeHref}
            aria-label={isEn ? "Exscind Focus home" : "Exscind Focus 剔刃首页"}
            onClick={(event) => {
              setSuiteOpen(false);
              if (!onGoHome) return;
              event.preventDefault();
              onGoHome();
            }}
            className="flex shrink-0 items-center gap-2 text-[#111111] transition-opacity hover:opacity-75"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-white">
              <BladeMark size={14} className="text-white" />
            </span>
            <span className="text-[13px] font-semibold tracking-[0.06em] text-[#111111]">
              EXSCIND
            </span>
          </a>
          <span className="text-[13px] text-neutral-300" aria-hidden="true">/</span>
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={suiteOpen}
            aria-controls="exscind-suite-menu"
            aria-label={isEn ? "Switch Exscind product" : "切换 Exscind 产品系列"}
            onClick={() => setSuiteOpen((prev) => !prev)}
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-[13px] font-medium text-neutral-700 transition-colors hover:bg-black/[0.05] hover:text-[#111111]"
          >
            <span>Focus</span>
            {!isEn ? (
              <span className="hidden text-[13px] font-normal text-neutral-500 sm:inline">剔刃</span>
            ) : null}
            <ChevronDown
              className={cx(
                "h-3.5 w-3.5 text-neutral-400 transition-transform",
                suiteOpen && "rotate-180",
              )}
              aria-hidden="true"
            />
          </button>

          {suiteOpen ? (
            <div
              id="exscind-suite-menu"
              role="menu"
              aria-label={isEn ? "Exscind products" : "Exscind 产品系列"}
              className="lifted-card popover-enter absolute left-0 top-[calc(100%+12px)] z-50 w-[min(21rem,calc(100vw-2rem))] rounded-2xl bg-white p-1.5"
            >
              <a
                href={homeHref}
                role="menuitem"
                onClick={(event) => {
                  setSuiteOpen(false);
                  if (!onGoHome) return;
                  event.preventDefault();
                  onGoHome();
                }}
                className="block rounded-xl bg-[#F5F6F8] px-3.5 py-2.5 text-left transition-colors hover:bg-[#ECEEF2]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13.5px] font-medium text-[#111111]">Exscind Focus</span>
                  <span className="text-[11px] font-medium text-neutral-500">
                    {isEn ? "Current" : "当前"}
                  </span>
                </div>
                <p className="mt-1 text-[12px] leading-snug text-neutral-500">
                  {isEn
                    ? "Cut algorithmic recommendation feeds across 10 platforms"
                    : "十大平台去推荐算法、短视频防滑切与专注锁"}
                </p>
              </a>
              <a
                href="https://exscind.tech/"
                target="_blank"
                rel="noopener noreferrer"
                role="menuitem"
                onClick={() => setSuiteOpen(false)}
                className="mt-1 block rounded-xl px-3.5 py-2.5 text-left transition-colors hover:bg-[#F5F6F8]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13.5px] font-medium text-[#111111]">
                    Exscind: LineSheet &amp; Catalog
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-neutral-500">
                    <span>exscind.tech</span>
                    <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-1 text-[12px] leading-snug text-neutral-500">
                  {isEn
                    ? "Shopify wholesale PDF catalogs, line sheets & live price lists"
                    : "Shopify 批发 PDF 画册、订货单与实时价目表"}
                </p>
              </a>
            </div>
          ) : null}
        </div>

        {!minimal ? (
          <nav
            key={locale}
            translate="no"
            className="notranslate hidden min-w-0 items-center gap-1 lg:flex"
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
                    "notranslate relative shrink-0 rounded-full px-3 py-1.5 text-[13.5px] transition-colors",
                    active
                      ? "bg-black/[0.055] font-medium text-[#0F1115]"
                      : "text-neutral-500 hover:bg-black/[0.03] hover:text-[#0F1115]",
                  )}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>
        ) : null}

        <div className="flex shrink-0 items-center gap-2">
          <div
            role="group"
            aria-label={copy.nav.langGroup}
            className="inline-flex shrink-0 items-center rounded-full bg-black/[0.05] p-0.5 text-[12px]"
          >
            <button
              type="button"
              aria-pressed={locale === "zh-CN"}
              onClick={() => onLocale("zh-CN")}
              className={cx(
                "rounded-full px-2.5 py-0.5 transition-colors",
                locale === "zh-CN"
                  ? "bg-white font-medium text-[#111111]"
                  : "text-neutral-500 hover:text-[#111111]",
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
                  ? "bg-white font-medium text-[#111111]"
                  : "text-neutral-500 hover:text-[#111111]",
              )}
            >
              EN
            </button>
          </div>
          <InstallAction
            label={installLabel}
            device={device}
            onOpen={onOpenInstall}
            className={cx(
              "btn-obsidian h-9 shrink-0 items-center whitespace-nowrap rounded-full px-4 text-[13px] font-medium",
              minimal ? "inline-flex" : "hidden sm:inline-flex",
            )}
          />
          {!minimal ? (
            <button
              type="button"
              aria-label={menuOpen ? copy.nav.menuClose : copy.nav.menuOpen}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-neutral-700 hover:text-[#111111] lg:hidden"
            >
              {menuOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
            </button>
          ) : null}
        </div>
      </div>

      {!minimal && menuOpen ? (
        <nav
          key={`mobile-${locale}`}
          translate="no"
          aria-label={copy.nav.menuOpen}
          className="lifted-card notranslate mx-auto mt-2 max-w-[1220px] rounded-2xl bg-white p-3 lg:hidden"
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
                className="notranslate rounded-xl px-3 py-2 text-[13.5px] text-neutral-700 hover:bg-[#F5F6F8] hover:text-[#111111]"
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
                className="rounded-xl px-3 py-2 text-left text-[13.5px] text-neutral-700 hover:bg-[#F5F6F8] hover:text-[#111111]"
              >
                {copy.nav.feedback}
              </button>
            ) : null}
            <a
              href="https://exscind.tech/"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="col-span-2 inline-flex items-center justify-between gap-2 rounded-xl bg-[#F5F6F8] px-3 py-2.5 text-[12.5px] text-neutral-700 hover:text-[#111111]"
            >
              <span className="truncate font-medium">Exscind: LineSheet &amp; Catalog</span>
              <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-neutral-500">
                <span>exscind.tech</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </span>
            </a>
            <InstallAction
              label={installLabel}
              device={device}
              onOpen={() => {
                setMenuOpen(false);
                onOpenInstall();
              }}
              className="btn-obsidian col-span-2 mt-1 inline-flex h-10 w-full items-center justify-center rounded-full px-4 text-[13.5px] font-medium sm:hidden"
            />
          </div>
        </nav>
      ) : null}
    </header>
  );
}
