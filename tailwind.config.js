/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary:   'hsl(222, 84%, 5%)',
        surface:   'hsl(222, 47%, 11%)',
        card:      'hsl(222, 47%, 7%)',
        border:    'hsl(222, 47%, 18%)',
        accent:    { DEFAULT: '#7c3aed', light: '#a78bfa', dark: '#4f46e5' },
        indigo:    { DEFAULT: '#4f46e5', glow: 'rgba(79,70,229,0.3)' },
        cyan:      { DEFAULT: '#06b6d4', glow: 'rgba(6,182,212,0.2)' },
      },
    },
  },
  plugins: [],
};
