import { useState, type ReactNode } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import type { SiteId } from "@aegis/core";
import { cx } from "../lib/cx";

export function BlueprintHeroCanvas({
  children,
  className,
}: {
  readonly children: ReactNode;
  readonly className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const mouseX = useMotionValue(-600);
  const mouseY = useMotionValue(-600);
  const normX = useMotionValue(0);
  const [coords, setCoords] = useState({ x: 0, y: 0 });

  const smoothX = useSpring(mouseX, { stiffness: 220, damping: 30 });
  const smoothY = useSpring(mouseY, { stiffness: 220, damping: 30 });
  const shiftX = useSpring(useTransform(normX, [-1, 1], [-8, 8]), { stiffness: 160, damping: 24 });

  const spotlight = useMotionTemplate`radial-gradient(480px circle at ${smoothX}px ${smoothY}px, rgba(255, 255, 255, 0.055), transparent 68%)`;

  return (
    <section
      onMouseMove={(e) => {
        if (reduceMotion) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = Math.round(e.clientX - rect.left);
        const y = Math.round(e.clientY - rect.top);
        mouseX.set(x);
        mouseY.set(y);
        normX.set(((x / Math.max(1, rect.width)) - 0.5) * 2);
        setCoords({ x, y });
      }}
      className={cx("relative overflow-hidden border-b border-white/[0.08] bg-[#050506]", className)}
    >
      <div className="geist-grid pointer-events-none absolute inset-0" />
      <motion.svg
        aria-hidden="true"
        style={reduceMotion ? {} : { x: shiftX }}
        className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[1120px] -translate-x-1/2 opacity-40"
        viewBox="0 0 1120 420"
        fill="none"
      >
        <circle cx="560" cy="40" r="320" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
        <circle cx="560" cy="40" r="210" stroke="rgba(255,255,255,0.05)" strokeDasharray="3 6" strokeWidth="1" />
        <line x1="180" y1="0" x2="560" y2="290" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
        <line x1="940" y1="0" x2="560" y2="290" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
      </motion.svg>
      {reduceMotion ? null : (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: spotlight }}
        />
      )}
      <div className="pointer-events-none absolute right-6 top-4 hidden font-mono text-[10px] tracking-[0.14em] text-zinc-600 lg:block">
        X {String(coords.x).padStart(4, "0")} · Y {String(coords.y).padStart(4, "0")} · 0.0MS
      </div>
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
  const [pos, setPos] = useState({ x: 0, y: 0, active: false });

  return (
    <div
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setPos({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          active: true,
        });
      }}
      onMouseLeave={() => setPos((s) => ({ ...s, active: false }))}
      className={cx(
        "relative overflow-hidden border-b border-r border-white/[0.08] bg-[#09090B] transition-colors duration-200 hover:bg-[#0C0C0F]",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(320px circle at ${pos.x}px ${pos.y}px, rgba(255, 255, 255, 0.065), transparent 65%)`,
        }}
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
  const reduceMotion = useReducedMotion();
  if (reduceMotion) {
    return <span className={cx("inline-block", className)}>{children}</span>;
  }

  return (
    <span className={cx("inline-block overflow-hidden align-bottom", className)}>
      <motion.span
        className="inline-block"
        initial={{ y: "100%", opacity: 0 }}
        animate={{ y: "0%", opacity: 1 }}
        transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.span>
    </span>
  );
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
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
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
