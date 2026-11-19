export const themeIds = ["light", "dark"] as const;

export type ThemeId = (typeof themeIds)[number];

export interface ThemeColors {
  canvas: string;
  card: string;
  surface: string;
  overlay: string;
  border: string;
  text: string;
  textSecondary: string;
  sage: string;
  ochre: string;
}

export interface ThemeDefinition {
  id: ThemeId;
  name: "Limestone Paper" | "Obsidian Slate";
  colorScheme: "light" | "dark";
  colors: ThemeColors;
}

export const themes = {
  light: {
    id: "light",
    name: "Limestone Paper",
    colorScheme: "light",
    colors: {
      canvas: "#F7F6F2",
      card: "#FFFFFF",
      surface: "#FFFFFF",
      overlay: "#FFFFFF",
      border: "#E6E4DC",
      text: "#18181B",
      textSecondary: "#66655F",
      sage: "#3B6E5C",
      ochre: "#B4692D",
    },
  },
  dark: {
    id: "dark",
    name: "Obsidian Slate",
    colorScheme: "dark",
    colors: {
      canvas: "#0E1012",
      card: "#16191D",
      surface: "#16191D",
      overlay: "#1F2329",
      border: "#2B3038",
      text: "#ECEBE6",
      textSecondary: "#8E939D",
      sage: "#5FA387",
      ochre: "#D68A4A",
    },
  },
} as const satisfies Record<ThemeId, ThemeDefinition>;

export const colorVars = {
  canvas: "--aegis-canvas",
  card: "--aegis-card",
  surface: "--aegis-surface",
  overlay: "--aegis-overlay",
  border: "--aegis-border",
  text: "--aegis-text",
  textSecondary: "--aegis-text-secondary",
  sage: "--aegis-sage",
  ochre: "--aegis-ochre",
} as const satisfies Record<keyof ThemeColors, string>;

export const fontFamily = {
  sans: ["Inter", "Noto Sans SC", "PingFang SC", "sans-serif"],
  mono: ["JetBrains Mono", "ui-monospace", "monospace"],
} as const;

export const typography = {
  sans: 'Inter, "Noto Sans SC", "PingFang SC", sans-serif',
  mono: '"JetBrains Mono", ui-monospace, monospace',
  trackingDisplay: "-0.025em",
  essaySize: "15px",
  essayLeading: 1.75,
  essayMeasure: "64ch",
  numericVariant: "tabular-nums",
} as const;

export const motion = {
  easeDetent: "cubic-bezier(0.22, 1, 0.36, 1)",
  durationDissolve: "280ms",
  ringWidth: "1.5px",
} as const;

export const motionVars = {
  easeDetent: "--aegis-ease-detent",
  durationDissolve: "--aegis-duration-dissolve",
  ringWidth: "--aegis-ring-width",
} as const;
