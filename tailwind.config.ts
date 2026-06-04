import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#111315",
        paper: "#f7f8fb",
        mint: "#0f766e",
        cobalt: "#2563eb",
        coral: "#e11d48",
        sun: "#ca8a04"
      },
      boxShadow: {
        soft: "0 18px 48px rgba(17, 19, 21, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
