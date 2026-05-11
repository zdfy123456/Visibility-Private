/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        risk: {
          sellable: "#22c55e",
          controllable: "#eab308",
          high: "#f97316",
          unsellable: "#ef4444",
        },
      },
    },
  },
  plugins: [],
};
