/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      colors: {
        campus: {
          blue: "#2563EB",
          purple: "#7C3AED",
          pink: "#EC4899",
        },
      },
    },
  },
  plugins: [],
};

