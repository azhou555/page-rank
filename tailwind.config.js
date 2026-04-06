/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          50:  '#e4ecf4',
          100: '#c8d4e4',
          200: '#9aaac0',
          300: '#6a8098',
          400: '#4a6080',
          500: '#2e4460',
          600: '#1e3050',
          700: '#162440',
          800: '#101830',
          900: '#0c1220',
          950: '#080c14',
        },
        amber: {
          300: '#e0b060',
          400: '#c8963a',
          500: '#a07828',
          600: '#7a5a18',
        },
        jade: {
          400: '#3cc97a',
          500: '#2da85e',
        },
      },
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        sans:    ['Outfit', 'system-ui', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
