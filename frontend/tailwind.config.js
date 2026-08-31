/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'sif-dark': '#1C1E22',
        'sif-bg': '#F5F4F1',
        'sif-orange': '#E85D25',
        'sif-border': '#D8D6D0',
      },
      fontFamily: {
        'sans': ['Inter', 'sans-serif'],
        'mono': ['IBM Plex Mono', 'monospace'],
      }
    },
  },
  plugins: [],
}
