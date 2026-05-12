/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        syne: ['Syne', 'sans-serif'],
        sans: ['DM Sans', 'sans-serif'],
      },
      colors: {
        bg:        '#1E201F',
        surface:   '#193A31',
        card:      '#1F3D34',
        primary:   '#FFFFFF',
        secondary: 'rgba(255,255,255,0.55)',
        accent:    '#3EB9A8',
        'accent2': '#1D6C61',
        nature:    '#5AA371',
        muted:     '#2C4A40',
      },
      borderRadius: { card: '14px', xl2: '20px' },
      boxShadow: {
        card:    '0 2px 12px rgba(0,0,0,0.35)',
        'card-lg': '0 8px 32px rgba(0,0,0,0.5)',
      },
    },
  },
  plugins: [],
}
