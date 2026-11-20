// Tailwind loads this config through jiti, which does not match the
// package `import` export condition. The preset file itself is the contract.
import aegisPreset from "../../packages/tokens/tailwind.preset";
import type { Config } from "tailwindcss";

const config = {
  presets: [aegisPreset],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
} satisfies Config;

export default config;
