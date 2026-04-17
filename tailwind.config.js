/** @type {import('tailwindcss').Config} */
import forms from "@tailwindcss/forms";
import typography from "@tailwindcss/typography";
import aspectRatio from "@tailwindcss/aspect-ratio";

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#FF622A",
          50: "#FFF5F0",
          100: "#FFE5D7",
          200: "#FFCCAE",
          300: "#FFB285",
          400: "#FF995D",
          500: "#FF622A",
          600: "#E54A00",
          700: "#B63900",
          800: "#872900",
          900: "#581A00",
        },
        secondary: {
          DEFAULT: "#356C30",
          50: "#F0F7EF",
          100: "#D9EFE3",
          200: "#B8DFC7",
          300: "#92CFAB",
          400: "#6FBF8F",
          500: "#356C30",
          600: "#2B5627",
          700: "#22401F",
          800: "#1A2B17",
          900: "#121610",
        },
        third: {
          DEFAULT: "#ACBA56",
          50: "#F7FAE9",
          100: "#EFF5D4",
          200: "#E4EBB9",
          300: "#D8E19E",
          400: "#CCD783",
          500: "#ACBA56",
          600: "#8FA047",
          700: "#728639",
          800: "#566B2B",
          900: "#3A501D",
        },
        fourth: {
          DEFAULT: "#339EA5",
          50: "#F0F9FA",
          100: "#DFF4F5",
          200: "#BEE9ED",
          300: "#9DDEE4",
          400: "#7CD3DB",
          500: "#339EA5",
          600: "#2B7F85",
          700: "#236065",
          800: "#1B4145",
          900: "#132226",
        },
        text: {
          primary: "#2a2a2a",
          secondary: "#4a4a4a",
        },
        gray: {
          50: "#F9FAFB",
          100: "#F3F4F6",
          200: "#E5E7EB",
          300: "#D1D5DB",
          400: "#9CA3AF",
          500: "#6B7280",
          600: "#4B5563",
          700: "#374151",
          800: "#1F2937",
          900: "#111827",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)",
        medium:
          "0 4px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-in-out",
        "slide-up": "slideUp 0.3s ease-out",
        "slide-down": "slideDown 0.3s ease-out",
        "scale-in": "scaleIn 0.2s ease-out",
        "pulse-soft": "pulseSoft 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { transform: "translateY(10px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        slideDown: {
          "0%": { transform: "translateY(-10px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        scaleIn: {
          "0%": { transform: "scale(0.95)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: ".7" },
        },
      },
      spacing: {
        18: "4.5rem",
        88: "22rem",
        128: "32rem",
      },
      maxWidth: {
        "8xl": "88rem",
        "9xl": "96rem",
      },
      zIndex: {
        60: "60",
        70: "70",
        80: "80",
        90: "90",
      },
    },
  },
  plugins: [forms, typography, aspectRatio],
};
