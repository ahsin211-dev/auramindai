/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        aura: {
          bg: '#0f1419',
          surface: '#1a2332',
          surfaceLight: '#243044',
          primary: '#5b8a9a',
          primaryLight: '#7eb8da',
          accent: '#9bb99a',
          text: '#e8eaed',
          textMuted: '#9aa0a6',
          danger: '#c97070',
          warning: '#c9a870',
        },
      },
    },
  },
  plugins: [],
};
