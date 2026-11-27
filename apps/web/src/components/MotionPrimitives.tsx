import { useEffect, useRef, useState, type ReactNode } from "react";
import type { CopyLocale, SiteId } from "@aegis/core";
import { cx } from "../lib/cx";

export function BlueprintHeroCanvas({
  children,
  className,
}: {
  readonly children: ReactNode;
  readonly className?: string;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      onMouseMove={(e) => {
        const el = sectionRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const x = Math.round(e.clientX - rect.left);
        const y = Math.round(e.clientY - rect.top);
        const px = Math.round((((x / Math.max(1, rect.width)) - 0.5) * 16) * 10) / 10;
        if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(() => {
          el.style.setProperty("--mx", `${x}px`);
          el.style.setProperty("--my", `${y}px`);
          el.style.setProperty("--px", `${px}px`);
        });
      }}
      className={cx("relative overflow-hidden border-b border-white/[0.08] bg-[#050506]", className)}
    >
      <div className="geist-grid pointer-events-none absolute inset-0" />
      <svg
        aria-hidden="true"
        className="hero-blueprint-svg pointer-events-none absolute left-1/2 top-0 h-[420px] w-[1120px] opacity-40"
        viewBox="0 0 1120 420"
        fill="none"
      >
        <circle cx="560" cy="40" r="320" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
        <circle cx="560" cy="40" r="210" stroke="rgba(255,255,255,0.05)" strokeDasharray="3 6" strokeWidth="1" />
        <line x1="180" y1="0" x2="560" y2="290" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
        <line x1="940" y1="0" x2="560" y2="290" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
      </svg>
      <div aria-hidden="true" className="hero-spotlight pointer-events-none absolute inset-0" />
      {children}
    </section>
  );
}

export function SpecularCell({
  children,
  className,
}: {
  readonly children: ReactNode;
  readonly className?: string;
}) {
  return (
    <div
      onMouseMove={(e) => {
        const el = e.currentTarget;
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${Math.round(e.clientX - rect.left)}px`);
        el.style.setProperty("--my", `${Math.round(e.clientY - rect.top)}px`);
      }}
      className={cx(
        "group relative overflow-hidden border-b border-r border-white/[0.08] bg-[#09090B] transition-colors duration-200 hover:bg-[#0C0C0F]",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="specular-glow pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      <div className="relative z-[1] h-full">{children}</div>
    </div>
  );
}

export function KineticMaskLine({
  children,
  delay = 0,
  className,
}: {
  readonly children: ReactNode;
  readonly delay?: number;
  readonly className?: string;
}) {
  return (
    <span className={cx("inline-block overflow-hidden align-bottom", className)}>
      <span
        className="kinetic-mask-inner inline-block"
        style={delay > 0 ? { animationDelay: `${delay}s` } : undefined}
      >
        {children}
      </span>
    </span>
  );
}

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

export function CrosshairCorners() {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[5px] -left-[5px] z-10 flex h-[9px] w-[9px] items-center justify-center font-mono text-[11px] leading-none text-zinc-600"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[5px] -right-[5px] z-10 flex h-[9px] w-[9px] items-center justify-center font-mono text-[11px] leading-none text-zinc-600"
      >
        +
      </span>
    </>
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
  }
}
