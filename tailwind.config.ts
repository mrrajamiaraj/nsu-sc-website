import type { Config } from "tailwindcss";

const config: Config = {
  // hover: styles only on devices that really hover (a mouse), so a tap on a phone doesn't
  // leave a button stuck in its hover state.
  future: { hoverOnlyWhenSupported: true },
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-home)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
        display: ["var(--font-display)", "var(--font-home)", "ui-sans-serif", "sans-serif"],
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        // Theme tokens (app/globals.css): they switch with <html data-theme>.
        page: "rgb(var(--c-page) / <alpha-value>)",
        ink: "rgb(var(--c-ink) / <alpha-value>)",
        hi: "rgb(var(--c-hi) / <alpha-value>)",
        accent: { DEFAULT: "rgb(var(--c-accent) / <alpha-value>)", strong: "rgb(var(--c-accent-strong) / <alpha-value>)" },
        deep: "rgb(var(--c-deep) / <alpha-value>)",
        well: "rgb(var(--c-well) / <alpha-value>)",
        shade: "rgb(var(--c-shade) / <alpha-value>)",
        surface: { DEFAULT: "rgb(var(--c-surface) / <alpha-value>)", 2: "rgb(var(--c-surface-2) / <alpha-value>)" },
        raised: "rgb(var(--c-raised) / <alpha-value>)",
        chip: "rgb(var(--c-chip) / <alpha-value>)",
        glow: "rgb(var(--c-glow) / <alpha-value>)",
        table: "rgb(var(--c-table) / <alpha-value>)",
        night: {
          950: "#0a1119",
          900: "#101c26",
          800: "#152331",
          700: "#1c2e3e",
          600: "#25394b",
        },
        // NSU SC brand teal, anchored at #004B49 (shade 900) — replaces the
        // former blue/indigo/cyan accent used site-wide as `blue-*`.
        blue: {
          50: "#effbfa",
          100: "#d9f7f6",
          200: "#a8f0ed",
          300: "#79d8d5",
          400: "#3fcfca",
          500: "#20b6b1",
          600: "#04a49f",
          700: "#008580",
          800: "#006663",
          900: "#004b49",
          950: "#002e2c",
        },
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(90deg, #3fcfca 0%, #04a49f 50%, #004b49 100%)",
        "brand-gradient-vertical": "linear-gradient(180deg, #3fcfca 0%, #04a49f 50%, #004b49 100%)",
      },
      boxShadow: {
        glow: "0 0 40px -10px rgba(63, 207, 202, 0.35)",
        panel: "0 8px 30px -12px rgba(0, 0, 0, 0.5)",
      },
      // The club's corner scale is 6 / 10 / 14 / 20px (md / lg / xl / 2xl).
      // Tailwind's defaults (8 / 12 / 16) sit between those steps.
      borderRadius: {
        lg: "10px",
        xl: "14px",
        "2xl": "20px",
        "4xl": "2rem",
      },
    },
  },
  plugins: [],
};
export default config;
