import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { SiteId } from "@aegis/core";
import { cx } from "../lib/cx";

export function FadeUp({
  children,
  delay = 0,
  className,
}: {
  readonly children: ReactNode;
  readonly delay?: number;
  readonly className?: string;
}) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.55, delay, ease: [0.23, 1, 0.32, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function HairlineRule({ className }: { readonly className?: string }) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div aria-hidden="true" className={cx("h-px w-full bg-[#141413]/12", className)} />;
  }

  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleX: 0.94, opacity: 0.6 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
      className={cx("h-px w-full origin-left bg-[#141413]/12", className)}
    />
  );
}

export function SectionIndex({
  index,
  label,
  className,
}: {
  readonly index: string;
  readonly label: string;
  readonly className?: string;
}) {
  return (
    <p className={cx("font-mono text-[11px] uppercase tracking-[0.16em] text-[#8A877F]", className)}>
      {index} / {label}
    </p>
  );
}

export function SiteLogo({
  site,
  className = "h-3.5 w-3.5",
}: {
  readonly site: SiteId;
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
      return (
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
  }
}
