/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        wellness: {
          bg: '#f8f6f3',
          primary: '#6b8f71',
          secondary: '#a8c5a0',
          accent: '#d4a574',
          text: '#2d3436',
          muted: '#636e72',
          card: '#ffffff',
          border: '#e8e4df',
        },
      },
    },
  },
  plugins: [],
};
