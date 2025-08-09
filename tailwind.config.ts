import type { Config } from "tailwindcss";

// Minimal Tailwind config to satisfy tools that expect a config file present.
// Tailwind v4 works without an explicit config, but some CLIs (e.g., shadcn/ui)
// still validate existence of this file.
const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;


