/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{tsx,ts}", "./src/**/*.{tsx,ts}"],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#FF6B3D', light: '#FF8A63', dark: '#E55A2B' },
        accent:  { DEFAULT: '#0FA3B1', 50: '#E6F7F9', 100: '#B3E8ED', 700:'#0C8691', 800:'#0A6E77' },
        ink:     { 900:'#0E1B2A', 800:'#1A2636', 700:'#1F2A37', 500:'#4B5563', 400:'#6B7280', 300:'#9CA3AF', 200:'#D1D5DB' },
        sand:    { 50:'#FFF7EE', 100:'#FFF3E6', 200:'#FFE9D6', 300:'#FFD9BD' },
        success:'#16A34A', warn:'#F59E0B', danger:'#DC2626'
      },
    },
  },
  plugins: [],
};
