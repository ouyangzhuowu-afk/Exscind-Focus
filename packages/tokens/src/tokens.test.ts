import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import preset from "../tailwind.preset";
import {
  colorVars,
  motion,
  motionVars,
  themes,
  typography,
} from "./index";

const css = readFileSync(new URL("../tokens.css", import.meta.url), "utf8");

function themeBlock(id: "light" | "dark"): string {
  const marker = `[data-theme="${id}"] {`;
  const start = css.indexOf(marker);
  const end =
    id === "light" ? css.indexOf('[data-theme="dark"] {') : css.length;
  return css.slice(start, end);
}

describe("Aegis design tokens", () => {
  it("names Limestone Paper and Obsidian Slate", () => {
    expect(themes.light.id).toBe("light");
    expect(themes.light.name).toBe("Limestone Paper");
    expect(themes.dark.id).toBe("dark");
    expect(themes.dark.name).toBe("Obsidian Slate");
  });

  it("keeps Sage Shield and Warm Ochre on both themes", () => {
    expect(themes.light.colors.sage).toBe("#3B6E5C");
    expect(themes.dark.colors.sage).toBe("#5FA387");
    expect(themes.light.colors.ochre).toBe("#B4692D");
    expect(themes.dark.colors.ochre).toBe("#D68A4A");
    expect(themes.light.colors.canvas).toBe("#F7F6F2");
    expect(themes.dark.colors.canvas).toBe("#0E1012");
    expect(themes.dark.colors.surface).toBe("#16191D");
    expect(themes.dark.colors.overlay).toBe("#1F2329");
  });

  it("publishes the detent curve, dissolve, and tabular mono", () => {
    expect(motion.easeDetent).toBe("cubic-bezier(0.22, 1, 0.36, 1)");
    expect(motion.durationDissolve).toBe("280ms");
    expect(typography.sans).toContain("Inter");
    expect(typography.sans).toContain("Noto Sans SC");
    expect(typography.mono).toContain("JetBrains Mono");
    expect(typography.numericVariant).toBe("tabular-nums");
    expect(typography.trackingDisplay).toBe("-0.025em");
    expect(typography.essaySize).toBe("15px");
    expect(typography.essayLeading).toBe(1.75);
    expect(typography.essayMeasure).toBe("64ch");
  });

  it("mirrors colors, type, and motion into tokens.css", () => {
    expect(css).toContain(`${motionVars.easeDetent}: ${motion.easeDetent}`);
    expect(css).toContain(
      `${motionVars.durationDissolve}: ${motion.durationDissolve}`,
    );
    expect(css).toContain(`font-variant-numeric: ${typography.numericVariant}`);
    expect(css).toContain(typography.sans);
    expect(css).toContain(typography.mono);

    for (const theme of [themes.light, themes.dark]) {
      const block = themeBlock(theme.id);
      expect(block.length).toBeGreaterThan(0);
      for (const [key, value] of Object.entries(theme.colors)) {
        const variable = colorVars[key as keyof typeof colorVars];
        expect(block).toContain(`${variable}: ${value}`);
      }
    }
  });

  it("exposes the same motion and families on the Tailwind preset", () => {
    expect(preset.theme?.extend?.transitionTimingFunction).toMatchObject({
      detent: motion.easeDetent,
    });
    expect(preset.theme?.extend?.transitionDuration).toMatchObject({
      dissolve: motion.durationDissolve,
    });
    expect(preset.theme?.extend?.colors).toMatchObject({
      sage: "var(--aegis-sage)",
      ochre: "var(--aegis-ochre)",
    });
    expect(preset.theme?.extend?.fontFamily).toMatchObject({
      sans: expect.arrayContaining(["Inter", "Noto Sans SC"]),
      mono: expect.arrayContaining(["JetBrains Mono"]),
    });
  });
});
