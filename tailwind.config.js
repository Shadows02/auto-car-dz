/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          red: '#D52D27',
          'red-dark': '#B5221D',
          black: '#151515',
          green: '#15965A',
          white: '#FFFFFF',
          surface: '#F5F5F5',
          muted: '#777777',
          border: '#E5E5E5',
        },
      },
      fontFamily: {
        arabic: ['Cairo', 'IBM Plex Sans Arabic', 'Tahoma', 'sans-serif'],
        latin: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'Cairo', 'sans-serif'],
      },
      letterSpacing: {
        editorial: '0.14em',
      },
      transitionTimingFunction: {
        showroom: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
