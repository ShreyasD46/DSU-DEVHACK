/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: "#00ffcc",
        neon: "#39ff14",
      },
    },
  },
  plugins: [],
}
