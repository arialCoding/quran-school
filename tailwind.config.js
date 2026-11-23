/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#f6f4ee',
        line: '#e7e3d8',
        ink: '#1c2b24',
        muted: '#7b837e',
        brand: '#14502f',
        'brand-light': '#1a6b3f',
        'brand-soft': '#e4efe7',
        sidebar: '#0e3d26',
        gold: '#c9973a',
        'gold-soft': '#fbf0d6',
        danger: '#c23a3a',
        'danger-soft': '#fbe3e3',
      },
      fontFamily: {
        sans: ['Tajawal', 'system-ui', 'sans-serif'],
        quran: ['Amiri', 'serif'],
      },
    },
  },
  plugins: [],
};
