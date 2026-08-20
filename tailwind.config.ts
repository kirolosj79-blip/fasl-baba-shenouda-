import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#060606",
          900: "#0B0B0C",
          850: "#111113",
          800: "#17171A",
          700: "#222226",
          600: "#33333A",
        },
        gold: {
          50: "#FBF4DE",
          100: "#F5E6B8",
          200: "#EBD188",
          300: "#DCB75C",
          400: "#C9A227",
          500: "#B08A1E",
          600: "#8C6D18",
        },
        cyan: {
          50: "#EAFBFB",
          100: "#CDF3F3",
          200: "#A6E7E8",
          300: "#79D6D8",
          400: "#4FC0C4",
          500: "#369BA0",
        },
        bone: "#F3EFE6",
      },
      fontFamily: {
        display: ["var(--font-cairo)", "sans-serif"],
        body: ["var(--font-tajawal)", "sans-serif"],
      },
      boxShadow: {
        gold: "0 0 0 1px rgba(201,162,39,0.25), 0 8px 30px -12px rgba(201,162,39,0.35)",
        card: "0 4px 24px -8px rgba(0,0,0,0.6)",
      },
      backgroundImage: {
        "radial-fade": "radial-gradient(circle at 50% 0%, rgba(201,162,39,0.08), transparent 60%)",
      },
      borderRadius: {
        xl2: "1.1rem",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        fadeUp: "fadeUp 0.5s ease-out both",
        shimmer: "shimmer 2.5s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
