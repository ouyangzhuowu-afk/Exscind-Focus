import { useEffect, useRef, useState } from "react";
import type { CopyLocale } from "@aegis/core";
import { ChevronDown, ExternalLink, Menu, X } from "lucide-react";
import type { LandingCopy } from "../copy/landing";
import { cx } from "../lib/cx";
import type { ClientDevice } from "../lib/device";
import { chromeStoreUrl, edgeStoreUrl } from "../lib/release";
import { BladeMark } from "./BladeMark";
import { ChromeMark, EdgeMark } from "./BrowserIcons";
import { InstallAction, SecondaryBrowserAction, installCtaLabel } from "./InstallAction";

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
    <header
      translate="no"
      className="notranslate sticky top-0 z-40 border-b border-ink bg-paper"
    >
      <div className="ink-container flex h-16 items-center justify-between gap-4">
        {/* Edge-aligned wordmark + Suite switcher */}
        <div ref={suiteRef} className="relative flex min-w-0 shrink-0 items-center gap-2">
          <a
            href={homeHref}
            aria-label={isEn ? "Exscind Focus home" : "Exscind Focus 剔刃首页"}
            onClick={(event) => {
              setSuiteOpen(false);
              if (!onGoHome) return;
              event.preventDefault();
              onGoHome();
            }}
            className="flex shrink-0 items-center gap-2 text-ink no-underline transition-colors hover:text-accent"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-control bg-ink text-paper">
              <BladeMark size={14} className="text-paper" />
            </span>
            <span className="text-[15px] font-bold text-ink">Exscind</span>
          </a>
          <span className="text-sm text-rule" aria-hidden="true">/</span>
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={suiteOpen}
            aria-controls="exscind-suite-menu"
            aria-label={isEn ? "Switch Exscind product" : "切换 Exscind 产品系列"}
            onClick={() => setSuiteOpen((prev) => !prev)}
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-control px-2 py-1 text-sm font-semibold text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink"
          >
            <span>Focus</span>
            {!isEn ? (
              <span className="hidden text-sm font-normal text-muted sm:inline">剔刃</span>
            ) : null}
            <ChevronDown
              className={cx(
                "h-3.5 w-3.5 text-muted transition-transform motion-reduce:transition-none",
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
              className="ink-popover absolute left-0 top-[calc(100%+12px)] z-50 w-[min(21rem,calc(100vw-2rem))] p-2"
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
                className="block rounded-control bg-paper-2 px-3 py-2.5 text-left no-underline transition-colors hover:bg-paper-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-ink">Exscind Focus</span>
                  <span className="ink-tag ink-tag--in">{isEn ? "Current" : "当前"}</span>
                </div>
                <p className="mt-1 text-xs leading-snug text-muted">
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
                className="mt-1 block rounded-control px-3 py-2.5 text-left no-underline transition-colors hover:bg-paper-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-ink">
                    Exscind: LineSheet &amp; Catalog
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted">
                    <span>exscind.tech</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-1 text-xs leading-snug text-muted">
                  {isEn
                    ? "Shopify wholesale PDF catalogs, line sheets & live price lists"
                    : "Shopify 批发 PDF 画册、订货单与实时价目表"}
                </p>
              </a>
            </div>
          ) : null}
        </div>

        {/* Clean single-weight nav links */}
        {!minimal ? (
          <nav
            key={locale}
            translate="no"
            className="notranslate hidden min-w-0 items-center gap-6 lg:flex"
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
                    "notranslate shrink-0 whitespace-nowrap text-sm font-semibold transition-colors",
                    active
                      ? "text-ink underline decoration-accent underline-offset-8"
                      : "text-muted no-underline hover:text-ink hover:underline hover:decoration-accent hover:underline-offset-8",
                  )}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>
        ) : null}

        {/* Right controls: language switcher + quieter secondary install action */}
        <div className="flex shrink-0 items-center gap-2.5">
          <div
            role="group"
            aria-label={copy.nav.langGroup}
            className="inline-flex shrink-0 items-center rounded-control border border-rule bg-paper-2 p-0.5 text-xs"
          >
            <button
              type="button"
              aria-pressed={locale === "zh-CN"}
              onClick={() => onLocale("zh-CN")}
              className={cx(
                "rounded-[8px] px-2.5 py-1 font-semibold transition-colors",
                locale === "zh-CN" ? "bg-paper text-ink" : "text-muted hover:text-ink",
              )}
            >
              中
            </button>
            <button
              type="button"
              aria-pressed={locale === "en-US"}
              onClick={() => onLocale("en-US")}
              className={cx(
                "rounded-[8px] px-2.5 py-1 font-semibold transition-colors",
                locale === "en-US" ? "bg-paper text-ink" : "text-muted hover:text-ink",
              )}
            >
              EN
            </button>
          </div>
          <div className={cx("shrink-0 items-center gap-1.5", minimal ? "inline-flex" : "hidden sm:inline-flex")}>
            <InstallAction
              label={installLabel}
              device={device}
              onOpen={onOpenInstall}
              className="ink-btn ink-btn--sm shrink-0 no-underline"
            />
            {device !== "mobile" ? (
              <a
                href={device === "edge" ? chromeStoreUrl() : edgeStoreUrl()}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={
                  device === "edge"
                    ? isEn
                      ? "Install from Chrome Web Store"
                      : "前往 Chrome 商店安装"
                    : isEn
                      ? "Install from Microsoft Edge Add-ons"
                      : "前往 Microsoft Edge 商店安装"
                }
                title={
                  device === "edge"
                    ? "Chrome Web Store"
                    : "Microsoft Edge Add-ons"
                }
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-rule bg-paper-2 text-ink no-underline transition-colors hover:border-ink hover:bg-paper-3 active:translate-y-px"
              >
                {device === "edge" ? <ChromeMark size={16} /> : <EdgeMark size={16} />}
              </a>
            ) : null}
          </div>
          {!minimal ? (
            <button
              type="button"
              aria-label={menuOpen ? copy.nav.menuClose : copy.nav.menuOpen}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-rule bg-paper-2 text-ink lg:hidden"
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
          className="notranslate border-t border-rule bg-paper px-4 py-4 lg:hidden"
        >
          <div className="grid grid-cols-2 gap-2">
            {links.map((link) => (
              <a
                key={`${locale}:${link.href}`}
                href={link.href}
                translate="no"
                onClick={() => {
                  setActiveId(link.id);
                  setMenuOpen(false);
                }}
                className="notranslate rounded-control px-3 py-2 text-sm font-semibold text-ink-2 no-underline hover:bg-paper-2 hover:text-ink"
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
                className="rounded-control px-3 py-2 text-left text-sm font-semibold text-ink-2 hover:bg-paper-2 hover:text-ink"
              >
                {copy.nav.feedback}
              </button>
            ) : null}
            <a
              href="https://exscind.tech/"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="col-span-2 inline-flex items-center justify-between gap-2 rounded-control border border-rule bg-paper-2 px-3 py-2.5 text-sm text-ink no-underline"
            >
              <span className="truncate font-semibold">Exscind: LineSheet &amp; Catalog</span>
              <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted">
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
              className="ink-btn ink-btn--primary col-span-2 mt-1 w-full no-underline sm:hidden"
            />
            <SecondaryBrowserAction
              locale={locale}
              device={device}
              className="ink-btn col-span-2 w-full no-underline sm:hidden"
            />
          </div>
        </nav>
      ) : null}
    </header>
  );
}
