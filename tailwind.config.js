/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#ecfdf5", 100: "#d1fae5", 500: "#10b981",
          600: "#059669", 700: "#047857", 800: "#065f46",
        },
        accent: { 500: "#3b82f6", 600: "#2563eb" },
      },
      borderRadius: { lg: "10px" },
      boxShadow: { card: "0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.04)" },
    },
  },
  plugins: [],
};
