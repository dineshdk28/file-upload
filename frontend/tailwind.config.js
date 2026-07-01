/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef4ff',
          100: '#dce8ff',
          200: '#b3cdff',
          500: '#3b6fee',
          600: '#2e5cd1',
          700: '#2347a3',
        },
      },
    },
  },
  plugins: [],
};
