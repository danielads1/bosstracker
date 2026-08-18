/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'almost-black': '#050505',
        'dark-brown': '#120906',
        'bronze': '#6e4b16',
        'dark-gold': '#9a6b00',
        'bright-gold': '#ffd21c',
        'magic-yellow': '#ffea70',
        'alert-red': '#c52222',
        'vivid-red': '#ff3b30',
        'fire-orange': '#ff8a00',
      },
      fontFamily: {
        'sans': ['"Inter"', 'sans-serif'],
        'fantasy': ['"Cinzel"', 'serif'],
      }
    },
  },
  plugins: [],
}
