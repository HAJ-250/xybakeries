/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bakery: {
          50: '#0a3f15',
          100: '#e0fbf2',
          200: '#ecf5b7',
          300: '#cbee8b',
          400: '#94440e',
          500: '#61361d',
          600: '#683d2c',
          700: '#631c0898',
          800: '#7a463c',
          900: '#e02002',
          950: '#9faf12',
        },
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
        'glass-dark': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      }
    },
  },
  plugins: [],
}
