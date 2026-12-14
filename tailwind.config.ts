import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-playfair)", "Georgia", "serif"],
      },
      colors: {
        brand: {
          50: "#fdf8f3",
          100: "#faeee0",
          200: "#f4d9bd",
          300: "#ecbe92",
          400: "#e39a62",
          500: "#db7d41",
          600: "#cc6432",
          700: "#aa4d2b",
          800: "#883f28",
          900: "#6e3524",
        },
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideInRight: {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
      },
      animation: {
        fadeIn: "fadeIn 0.35s ease-out",
        slideInRight: "slideInRight 0.28s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
