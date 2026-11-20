import type { Config } from "tailwindcss";
import preset from "../../packages/tokens/tailwind.preset";

const config = {
  presets: [preset as Config],
  content: ["./src/**/*.{ts,tsx}", "./*.html"],
  corePlugins: {
    preflight: true,
  },
} satisfies Config;

export default config;
