/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{tsx,ts}", "./src/**/*.{tsx,ts}"],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#FF6B3D' }, // bridge
        accent:  { DEFAULT: '#0FA3B1', 700:'#0C8691', 800:'#0A6E77' }, // teal
        ink:     { 900:'#0E1B2A', 700:'#1F2A37', 500:'#4B5563', 300:'#9CA3AF' },
        sand:    { 50:'#FFF7EE', 100:'#FFF3E6', 200:'#FFE9D6' },
        success:'#16A34A', warn:'#F59E0B', danger:'#DC2626'
      },
    },
  },
  plugins: [],
};

