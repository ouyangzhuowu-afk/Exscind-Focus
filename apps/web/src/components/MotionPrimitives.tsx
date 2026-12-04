import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import type { CopyLocale, SiteId } from "@aegis/core";
import { cx } from "../lib/cx";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function FadeUp({
  children,
  delay = 0,
  className,
}: {
  readonly children: ReactNode;
  readonly delay?: number;
  readonly className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(
    () => typeof IntersectionObserver === "undefined" || prefersReducedMotion(),
  );

  useEffect(() => {
    if (visible || typeof IntersectionObserver === "undefined") return;
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div
      ref={ref}
      data-visible={visible ? "true" : "false"}
      style={delay > 0 ? { transitionDelay: `${delay}s` } : undefined}
      className={cx("reveal-up", className)}
    >
      {children}
    </div>
  );
}

/**
 * Tactile card surface with a cursor-following radial sheen.
 * Updates local CSS custom properties directly on the card element (no React re-render).
 */
export function SpotlightCard({
  children,
  className,
  "data-testid": testId,
}: {
  readonly children: ReactNode;
  readonly className?: string;
  readonly "data-testid"?: string;
}) {
  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--mx", `${Math.round(event.clientX - rect.left)}px`);
    event.currentTarget.style.setProperty("--my", `${Math.round(event.clientY - rect.top)}px`);
  };

  return (
    <article
      data-testid={testId}
      onPointerMove={handlePointerMove}
      className={cx("craft-card", className)}
    >
      {children}
    </article>
  );
}

export function SiteLogo({
  site,
  locale = "zh-CN",
  className = "h-3.5 w-3.5",
}: {
  readonly site: SiteId;
  readonly locale?: CopyLocale;
  readonly className?: string;
}) {
  switch (site) {
    case "bilibili":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M7.5 4.5 10 7m6.5-2.5L14 7M5 7h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M9 12v2m6-2v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" stroke="currentColor" strokeWidth="1.8" />
          <path d="m10 9.2 5 2.8-5 2.8V9.2Z" fill="currentColor" />
        </svg>
      );
    case "zhihu":
      return locale === "en-US" ? (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3.5" y="4" width="17" height="16" rx="4" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M8.5 8.5h7l-6.8 7h7"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M5 6h6M4 11h8M8 6v5c0 3.5-1.5 6-4 7.5M8.5 13.5l3 3M14 6.5h6v11h-6v-11Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "x":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4.5 4.5h3.8l4.2 5.7 5-5.7H20l-6.2 7.1L20.2 19.5h-3.8l-4.5-6.1-5.3 6.1H4.1l6.5-7.4-6.1-7.6Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "xiaohongshu":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3.5" y="4.5" width="17" height="15" rx="4" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M8.5 9.5v5M12 8.5v7M15.5 9.5v5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case "douyin":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M14 5v10.2a3.8 3.8 0 1 1-3.2-3.75"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M14 5c.6 2.3 2.3 3.9 4.8 4.2"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case "reddit":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="13.5" r="7" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="M12 6.5 13.5 3.5l3.5.8M9.5 13h.01M14.5 13h.01M9.5 16c1.4 1 3.6 1 5 0"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return null;
  }
}
