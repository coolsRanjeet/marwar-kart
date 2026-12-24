import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fdf4ef",
          100: "#fae4d6",
          200: "#f4c6ab",
          300: "#ec9f76",
          400: "#e3743f",
          500: "#d4561f",
          600: "#b84317",
          700: "#983515",
          800: "#7b2d17",
          900: "#652815",
        },
        sand: {
          50: "#fdfaf5",
          100: "#faf4ea",
          200: "#f2e8d6",
          300: "#e6d6b8",
        },
        ink: {
          400: "#8a7b70",
          500: "#6b5d53",
          600: "#4f433b",
          700: "#3a302a",
          900: "#211a16",
        },
        gold: { 400: "#e0b44c", 500: "#c99a2e" },
      },
      fontFamily: {
        sans: ["system-ui", "-apple-system", "Segoe UI", "Roboto", "Noto Sans", "sans-serif"],
        display: ["Georgia", "Cambria", "Times New Roman", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
