import { useState, type ReactNode } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";
import type { SiteId } from "@aegis/core";
import { cx } from "../lib/cx";

export function InteractiveHeroCanvas({
  children,
  className,
}: {
  readonly children: ReactNode;
  readonly className?: string;
}) {
  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);
  const smoothX = useSpring(mouseX, { stiffness: 260, damping: 28 });
  const smoothY = useSpring(mouseY, { stiffness: 260, damping: 28 });
  const spotlight = useMotionTemplate`radial-gradient(520px circle at ${smoothX}px ${smoothY}px, rgba(56, 189, 248, 0.13), rgba(99, 102, 241, 0.06) 45%, transparent 75%)`;

  return (
    <section
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        mouseX.set(e.clientX - rect.left);
        mouseY.set(e.clientY - rect.top);
      }}
      className={cx("relative overflow-hidden border-b border-white/[0.08] bg-[#050608]", className)}
    >
      <div className="arch-grid vercel-prism pointer-events-none absolute inset-0" />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: spotlight }}
      />
      {children}
    </section>
  );
}

export type AccentTone = "cyan" | "indigo" | "amber" | "white";

const TONE_GLOW: Record<AccentTone, string> = {
  cyan: "rgba(34, 211, 238, 0.15)",
  indigo: "rgba(129, 140, 248, 0.16)",
  amber: "rgba(251, 191, 36, 0.14)",
  white: "rgba(255, 255, 255, 0.09)",
};

export function TiltSpotlightCard({
  children,
  className,
  tone = "cyan",
}: {
  readonly children: ReactNode;
  readonly className?: string;
  readonly tone?: AccentTone;
}) {
  const [state, setState] = useState({ x: 0, y: 0, rx: 0, ry: 0, active: false });

  return (
    <div
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const nx = (px / rect.width - 0.5) * 2;
        const ny = (py / rect.height - 0.5) * 2;
        setState({
          x: px,
          y: py,
          rx: -ny * 2.5,
          ry: nx * 2.5,
          active: true,
        });
      }}
      onMouseLeave={() => setState((s) => ({ ...s, rx: 0, ry: 0, active: false }))}
      style={{
        transform: `perspective(900px) rotateX(${state.rx}deg) rotateY(${state.ry}deg)`,
        transition: state.active ? "transform 80ms ease-out" : "transform 360ms cubic-bezier(0.22,1,0.36,1)",
      }}
      className={cx(
        "arch-surface relative overflow-hidden rounded-2xl transition-colors duration-200 hover:border-white/20",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity: state.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${state.x}px ${state.y}px, ${TONE_GLOW[tone]}, transparent 65%)`,
        }}
      />
      <div className="relative z-[1] h-full">{children}</div>
    </div>
  );
}

export function MagneticWrap({ children }: { readonly children: ReactNode }) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  return (
    <div
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setOffset({
          x: (e.clientX - r.left - r.width / 2) * 0.14,
          y: (e.clientY - r.top - r.height / 2) * 0.14,
        });
      }}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        transition: "transform 220ms cubic-bezier(0.22,1,0.36,1)",
      }}
      className="inline-block"
    >
      {children}
    </div>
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
  return (
    <motion.div
      initial={{ opacity: 1, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function BorderBeam() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] overflow-hidden"
    >
      <div className="border-beam-line h-full w-1/3 bg-gradient-to-r from-transparent via-cyan-300/90 to-transparent" />
    </div>
  );
}

export function CrosshairCorners() {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[5px] -left-[5px] z-10 flex h-[9px] w-[9px] items-center justify-center font-mono text-[11px] leading-none text-zinc-500"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[5px] -right-[5px] z-10 flex h-[9px] w-[9px] items-center justify-center font-mono text-[11px] leading-none text-zinc-500"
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
  }
}
