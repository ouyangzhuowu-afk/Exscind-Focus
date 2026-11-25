import type { Config } from "tailwindcss";
import { fontFamily, motion, typography } from "./src/index";

const color = (name: string): string => `var(--aegis-${name})`;

const preset = {
  darkMode: ["selector", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        canvas: color("canvas"),
        card: color("card"),
        surface: color("surface"),
        "surface-subtle": color("surface-subtle"),
        "surface-hover": color("surface-hover"),
        overlay: color("overlay"),
        border: color("border"),
        ink: color("text"),
        muted: color("text-secondary"),
        sage: color("sage"),
        "sage-soft": color("sage-soft"),
        ochre: color("ochre"),
        "ochre-soft": color("ochre-soft"),
      },
      boxShadow: {
        "aegis-xs": "var(--aegis-shadow-xs)",
        "aegis-sm": "var(--aegis-shadow-sm)",
        "aegis-md": "var(--aegis-shadow-md)",
        "aegis-lg": "var(--aegis-shadow-lg)",
        "aegis-inset": "var(--aegis-inset-highlight)",
      },
      fontFamily: {
        sans: [...fontFamily.sans],
        mono: [...fontFamily.mono],
      },
      letterSpacing: {
        display: typography.trackingDisplay,
      },
      fontSize: {
        essay: [
          typography.essaySize,
          { lineHeight: String(typography.essayLeading) },
        ],
      },
      maxWidth: {
        essay: typography.essayMeasure,
      },
      transitionTimingFunction: {
        detent: motion.easeDetent,
      },
      transitionDuration: {
        dissolve: motion.durationDissolve,
      },
      borderWidth: {
        ring: motion.ringWidth,
      },
    },
  },
} satisfies Partial<Config>;

export default preset;
