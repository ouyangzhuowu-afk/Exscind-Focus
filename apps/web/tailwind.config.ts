// Tailwind loads this config through jiti, which does not match the
// package `import` export condition. The preset file itself is the contract.
import aegisPreset from "../../packages/tokens/tailwind.preset";
import type { Config } from "tailwindcss";

const config = {
  presets: [aegisPreset],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "var(--color-paper)",
        "paper-2": "var(--color-paper-2)",
        "paper-3": "var(--color-paper-3)",
        ink: "var(--color-ink)",
        "ink-2": "var(--color-ink-2)",
        muted: "var(--color-muted)",
        rule: "var(--color-rule)",
        "rule-2": "var(--color-rule-2)",
        accent: "var(--color-accent)",
        "accent-ink": "var(--color-accent-ink)",
        "accent-soft": "var(--color-accent-soft)",
        "accent-soft-ink": "var(--color-accent-soft-ink)",
        danger: "var(--color-error)",
        success: "var(--color-success)",
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
        mono: ["var(--font-outlier)"],
      },
      borderRadius: {
        card: "var(--radius-card)",
        control: "10px",
      },
    },
  },
} satisfies Config;

export default config;
