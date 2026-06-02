/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg:       '#1e1e1e',
        surface:  '#252526',
        surface2: '#2d2d2d',
        surface3: '#37373d',
        border:   '#474747',
        'border-soft': '#3c3c3c',
        'fs-text': '#cccccc',
        muted:    '#858585',
        accent:   '#007acc',
        ok:       '#4ec9b0',
        warn:     '#cca700',
        err:      '#f14c4c',
        info:     '#75beff',
      },
      fontFamily: {
        mono: ["'Fira Code'", "'Cascadia Code'", 'Consolas', "'Courier New'", 'monospace'],
      },
    },
  },
  plugins: [],
}
