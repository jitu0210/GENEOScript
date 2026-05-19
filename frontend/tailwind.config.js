/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg:       '#08080E',
        surface:  '#0e0e1a',
        surface2: '#161625',
        border:   '#222238',
        'border-soft': '#1a1a2e',
        'fs-text':  '#eaeaf5',
        muted:    '#686890',
        ok:       '#4ade80',
        warn:     '#fbbf24',
        err:      '#f87171',
        info:     '#60a5fa',
      },
      fontFamily: {
        mono: ["'Fira Code'", "'Cascadia Code'", 'Consolas', "'Courier New'", 'monospace'],
      },
    },
  },
  plugins: [],
}
