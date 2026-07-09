/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      animation: {
        "scroll-left":  "scrollLeft 30s linear infinite",
        "scroll-right": "scrollRight 30s linear infinite",
      },
      keyframes: {
        scrollLeft: {
          "0%":   { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        scrollRight: {
          "0%":   { transform: "translateX(-50%)" },
          "100%": { transform: "translateX(0)" },
        },
      },
      colors: {
        navy: {
          950: "#060d1a",
          900: "#0a1628",
          800: "#0f2040",
          700: "#14295a",
        },
        brand: {
          blue: "#2563eb",
          teal: "#0d9488",
          "teal-light": "#14b8a6",
          "blue-light": "#3b82f6",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Poppins", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "hero-gradient":
          "linear-gradient(135deg, rgba(6,13,26,0.92) 0%, rgba(10,22,40,0.85) 50%, rgba(13,148,136,0.15) 100%)",
      },
    },
  },
  plugins: [],
};
