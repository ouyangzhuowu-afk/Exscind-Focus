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
        overlay: color("overlay"),
        border: color("border"),
        ink: color("text"),
        muted: color("text-secondary"),
        sage: color("sage"),
        ochre: color("ochre"),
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
