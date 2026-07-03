/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef4ff',
          100: '#d9e6ff',
          200: '#b3cdff',
          300: '#7fa8ff',
          400: '#4d80f5',
          500: '#2b5fe0',
          600: '#1e47b8',
          700: '#193a94',
          800: '#172f73',
          900: '#141f4a',
        },
        accent: {
          400: '#ffb020',
          500: '#f59300',
        },
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
