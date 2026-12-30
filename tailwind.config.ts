/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "rgb(var(--canvas) / <alpha-value>)",
        card: "rgb(var(--card) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        hairline: "rgb(var(--hairline) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        navy: {
          50: "rgb(var(--navy-50) / <alpha-value>)",
          100: "rgb(var(--navy-100) / <alpha-value>)",
          200: "rgb(var(--navy-200) / <alpha-value>)",
          300: "rgb(var(--navy-300) / <alpha-value>)",
          400: "rgb(var(--navy-400) / <alpha-value>)",
          500: "rgb(var(--navy-500) / <alpha-value>)",
          600: "rgb(var(--navy-600) / <alpha-value>)",
          700: "rgb(var(--navy-700) / <alpha-value>)",
          800: "rgb(var(--navy-800) / <alpha-value>)",
          900: "rgb(var(--navy-900) / <alpha-value>)",
          950: "rgb(var(--navy-950) / <alpha-value>)",
        },
        // Deep Emerald — net take-home / positive savings
        accent: {
          DEFAULT: "#047857",
          50: "rgb(var(--accent-50) / <alpha-value>)",
          100: "rgb(var(--accent-100) / <alpha-value>)",
        },
        // Crimson — reserved for validation errors only
        coral: {
          DEFAULT: "#DC2626",
          50: "rgb(var(--coral-50) / <alpha-value>)",
          100: "rgb(var(--coral-100) / <alpha-value>)",
        },
        // Trust Blue — primary interactive accent / CTAs / focus
        indigo: {
          DEFAULT: "#1D4ED8",
          50: "rgb(var(--indigo-50) / <alpha-value>)",
          100: "rgb(var(--indigo-100) / <alpha-value>)",
          400: "#60A5FA",
          500: "#2563EB",
          600: "#1E40AF",
        },
        // Amber — warnings / under-withholding / tax burden
        amber: {
          DEFAULT: "#D97706",
          50: "rgb(var(--amber-50) / <alpha-value>)",
          100: "rgb(var(--amber-100) / <alpha-value>)",
          400: "#FBBF24",
          600: "#D97706",
          700: "#B45309",
        },
        // Violet — state/local tax series
        violet: {
          DEFAULT: "#7C3AED",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
